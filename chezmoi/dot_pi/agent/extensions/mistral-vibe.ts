/**
 * Adds Mistral's Vibe browser sign-in to /login for the built-in `mistral`
 * provider (same flow as OMP and the Mistral Vibe CLI):
 *
 *   1. POST console.mistral.ai/api/vibe/sign-in { code_challenge (S256) }
 *   2. user approves at the returned sign_in_url; poll_url answers pending/completed
 *   3. POST /api/vibe/sign-in/{process_id}/exchange -> { api_key }
 *
 * The minted key is a regular Mistral API key billed against the plan's Vibe
 * Code quota; Pi stores it in ~/.pi/agent/auth.json. MISTRAL_API_KEY from the
 * environment keeps working when no stored credential exists.
 */
import { createHash, randomBytes } from "node:crypto";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import type { OAuthCredentials, OAuthLoginCallbacks } from "@earendil-works/pi-ai";

const CONSOLE_ORIGIN = "https://console.mistral.ai";
const API_PATH = "/api";
const REQUEST_TIMEOUT_MS = 30_000;
const POLL_INTERVAL_MS = 3_000;
/** Consecutive unreadable poll answers tolerated before the login fails. */
const MAX_POLL_FAILURES = 3;
/** The minted key has no expiry; far-future `expires` keeps Pi from "refreshing" it. */
const CREDENTIAL_EXPIRES_AT = Date.now() + 10 * 365 * 24 * 3600 * 1000;

interface SignIn {
	processId: string;
	signInUrl: string;
	pollUrl: string;
	expiresAtMs: number;
}

/** Abort the request after REQUEST_TIMEOUT_MS, or earlier when the login is cancelled. */
function requestSignal(signal: AbortSignal | undefined): AbortSignal {
	const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
	return signal ? AbortSignal.any([signal, timeout]) : timeout;
}

/** POST to the Mistral console API; an unreadable body resolves to undefined. */
async function postConsole(
	path: string,
	body: Record<string, string>,
	signal: AbortSignal | undefined,
): Promise<{ response: Response; payload: unknown }> {
	const response = await fetch(`${CONSOLE_ORIGIN}${API_PATH}${path}`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(body),
		signal: requestSignal(signal),
	});
	try {
		return { response, payload: await response.json() };
	} catch {
		return { response, payload: undefined };
	}
}

/** Accept only URLs on the console origin, at or below basePath (segment-aware). */
function consoleUrl(value: unknown, basePath: string, message: string): string {
	if (typeof value !== "string") throw new Error(`${message}: missing URL`);
	const url = URL.parse(value);
	if (url?.origin === CONSOLE_ORIGIN && (url.pathname === basePath || url.pathname.startsWith(`${basePath}/`))) {
		return url.href;
	}
	throw new Error(`${message}: unexpected URL ${value}`);
}

async function startSignIn(challenge: string, signal: AbortSignal | undefined): Promise<SignIn> {
	const message = "Failed to start Mistral browser sign-in";
	const { response, payload } = await postConsole("/vibe/sign-in", {
		code_challenge: challenge,
		code_challenge_method: "S256",
	}, signal);
	if (!response.ok) throw new Error(`${message}: HTTP ${response.status}`);
	const started = payload as Record<string, unknown> | undefined;
	if (!started || typeof started.process_id !== "string" || !started.process_id
		|| typeof started.sign_in_url !== "string" || typeof started.poll_url !== "string"
		|| typeof started.expires_at !== "string" || Number.isNaN(Date.parse(started.expires_at))) {
		throw new Error(`${message}: malformed response`);
	}
	return {
		processId: started.process_id,
		signInUrl: consoleUrl(started.sign_in_url, "", message),
		pollUrl: consoleUrl(started.poll_url, API_PATH, message),
		expiresAtMs: Date.parse(started.expires_at),
	};
}

/**
 * Poll until completed and return the exchange token. Terminal states throw;
 * network errors and unreadable answers count toward MAX_POLL_FAILURES.
 */
async function pollForExchangeToken(signIn: SignIn, signal: AbortSignal | undefined): Promise<string> {
	let failures = 0;
	while (Date.now() < signIn.expiresAtMs) {
		const { promise, resolve } = Promise.withResolvers<void>();
		setTimeout(resolve, POLL_INTERVAL_MS);
		await promise;
		if (signal?.aborted) throw new Error("login cancelled");
		let response: Response | undefined;
		let payload: unknown;
		try {
			response = await fetch(signIn.pollUrl, { signal: requestSignal(signal) });
			payload = await response.json();
		} catch (error) {
			if (signal?.aborted) throw new Error("login cancelled");
			if (++failures >= MAX_POLL_FAILURES) throw new Error(`Mistral sign-in status unavailable: ${error}`);
			continue;
		}
		failures = 0;
		if (response.status === 410) throw new Error("Mistral sign-in expired; run /login again");
		if (response.status === 429) continue;
		const answer = response.ok ? payload as Record<string, unknown> | undefined : undefined;
		if (!answer || typeof answer.status !== "string") continue;
		switch (answer.status) {
			case "pending":
				continue;
			case "completed":
				if (typeof answer.exchange_token === "string" && answer.exchange_token) return answer.exchange_token;
				throw new Error("Mistral sign-in completed without an exchange token");
			case "expired":
				throw new Error("Mistral sign-in expired; run /login again");
			case "denied":
				throw new Error("Mistral sign-in was denied");
			case "error":
				throw new Error(typeof answer.message === "string" && answer.message
					? answer.message
					: "Mistral sign-in failed");
			default:
				throw new Error(`Mistral sign-in returned unknown state "${answer.status}"`);
		}
	}
	throw new Error("Mistral sign-in expired; run /login again");
}

async function exchangeForApiKey(
	signIn: SignIn,
	exchangeToken: string,
	verifier: string,
	signal: AbortSignal | undefined,
): Promise<string> {
	const message = "Failed to exchange Mistral sign-in for an API key";
	const { response, payload } = await postConsole(
		`/vibe/sign-in/${encodeURIComponent(signIn.processId)}/exchange`,
		{ exchange_token: exchangeToken, code_verifier: verifier },
		signal,
	);
	if (response.status === 403 && (payload as Record<string, unknown> | undefined)?.error_code === 9004) {
		throw new Error("Your Mistral workspace can't be used for Mistral Vibe; run /login again and pick another workspace");
	}
	if (!response.ok) throw new Error(`${message}: HTTP ${response.status}`);
	const exchanged = payload as Record<string, unknown> | undefined;
	if (!exchanged || typeof exchanged.api_key !== "string" || !exchanged.api_key) {
		throw new Error(`${message}: malformed response`);
	}
	return exchanged.api_key;
}

export default function (pi: ExtensionAPI): void {
	pi.registerProvider("mistral", {
		oauth: {
			name: "Mistral (Vibe plan)",
			loginLabel: "Sign in with Mistral Vibe (browser)",
			async login(callbacks: OAuthLoginCallbacks): Promise<OAuthCredentials> {
				const verifier = randomBytes(48).toString("base64url");
				const challenge = createHash("sha256").update(verifier).digest().toString("base64url");
				const signIn = await startSignIn(challenge, callbacks.signal);
				callbacks.onAuth({
					url: signIn.signInUrl,
					instructions: "Sign in with your Mistral account and approve Mistral Vibe access, then return here.",
				});
				callbacks.onProgress?.("Waiting for Mistral sign-in to complete...");
				const exchangeToken = await pollForExchangeToken(signIn, callbacks.signal);
				callbacks.onProgress?.("Exchanging sign-in for a Mistral API key...");
				const apiKey = await exchangeForApiKey(signIn, exchangeToken, verifier, callbacks.signal);
				return { refresh: apiKey, access: apiKey, expires: CREDENTIAL_EXPIRES_AT };
			},
			// The minted key does not expire or rotate, so "refresh" keeps the stored credential.
			async refreshToken(credentials: OAuthCredentials): Promise<OAuthCredentials> {
				return credentials;
			},
			getApiKey(credentials: OAuthCredentials): string {
				return credentials.access;
			},
		},
	});
}
