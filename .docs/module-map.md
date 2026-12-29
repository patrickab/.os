# Module map

?

## Tree

```text
.
├── .agentsync/                                   ?
│   └── config.toml                               agentsync configuration for ~/.os dotfiles Canonical source: chezmoi/dot_agents/ (AGENTS.md, skills/, commands/) Run:…
├── .gitconfig                                    ?
├── .gitignore                                    ?
├── .pi/                                          ?
│   └── settings.json                             ?
├── README.md                                     ?
├── ansible/                                      ?
│   ├── common.yaml                               ?
│   ├── debian.yaml                               ?
│   ├── fedora.yaml                               ?
│   ├── omarchy.yaml                              ?
│   ├── omarchy/                                  ?
│   │   └── 50-captive-portal                     NetworkManager dispatcher script: notify + open a sign-in page when NetworkManager's built-in connectivity check…
│   └── requirements.yml                          ?
├── assets/                                       ?
│   └── theme/                                    ?
│       └── palette.json                          ?
├── chezmoi/                                      ?
│   ├── .chezmoi.toml.tmpl                        ?
│   ├── .chezmoidata/                             ?
│   │   └── glass.yaml                            Shared glass settings. The blur itself is set in dot_config/hypr/looknfeel.lua.tmpl.
│   ├── .chezmoiignore                            Files Omarchy owns and patches in place on update. chezmoi must not deploy these, or `chezmoi apply` silently reverts…
│   ├── .chezmoiremove                            ?
│   ├── dot_agents/                               ?
│   │   ├── implement-spec/                       ?
│   │   │   ├── SKILL.md                          ?
│   │   │   └── agents/                           ?
│   │   │       └── openai.yaml                   ?
│   │   ├── prompts/                              ?
│   │   │   ├── agent-communication.md            ?
│   │   │   ├── code-quality.md                   ?
│   │   │   ├── core.md                           ?
│   │   │   ├── documentation.md                  ?
│   │   │   ├── harness-generic.md                ?
│   │   │   ├── harness-pi.md                     ?
│   │   │   ├── story-format.md                   ?
│   │   │   └── user-communication.md             ?
│   │   ├── research/                             ?
│   │   │   ├── SKILL.md                          ?
│   │   │   └── agents/                           ?
│   │   │       └── openai.yaml                   ?
│   │   ├── retro/                                ?
│   │   │   ├── SKILL.md                          ?
│   │   │   └── agents/                           ?
│   │   │       └── openai.yaml                   ?
│   │   └── skills/                               ?
│   │       ├── brainstorm/                       ?
│   │       │   └── SKILL.md                      ?
│   │       ├── codebase-design/                  ?
│   │       │   ├── DEEPENING.md                  ?
│   │       │   ├── DESIGN-IT-TWICE.md            ?
│   │       │   ├── SKILL.md                      ?
│   │       │   └── agents/                       ?
│   │       │       └── openai.yaml               ?
│   │       ├── create-skill/                     ?
│   │       │   └── SKILL.md                      ?
│   │       ├── design-taste-frontend-v1/         ?
│   │       │   └── SKILL.md                      ?
│   │       ├── domain-modeling/                  ?
│   │       │   ├── ADR-FORMAT.md                 ?
│   │       │   ├── CONTEXT-FORMAT.md             ?
│   │       │   ├── SKILL.md                      ?
│   │       │   └── agents/                       ?
│   │       │       └── openai.yaml               ?
│   │       ├── explore/                          ?
│   │       │   └── SKILL.md                      ?
│   │       ├── factory/                          ?
│   │       │   └── SKILL.md                      ?
│   │       ├── find-skills/                      ?
│   │       │   └── SKILL.md                      ?
│   │       ├── gitlab/                           ?
│   │       │   └── SKILL.md                      ?
│   │       ├── grill-with-docs/                  ?
│   │       │   ├── SKILL.md                      ?
│   │       │   └── agents/                       ?
│   │       │       └── openai.yaml               ?
│   │       ├── grilling/                         ?
│   │       │   ├── SKILL.md                      ?
│   │       │   └── agents/                       ?
│   │       │       └── openai.yaml               ?
│   │       ├── handoff/                          ?
│   │       │   ├── SKILL.md                      ?
│   │       │   └── agents/                       ?
│   │       │       └── openai.yaml               ?
│   │       ├── improve-codebase-architecture/    ?
│   │       │   ├── HTML-REPORT.md                ?
│   │       │   ├── SKILL.md                      ?
│   │       │   └── agents/                       ?
│   │       │       └── openai.yaml               ?
│   │       ├── interactive-learning/             ?
│   │       │   ├── AGENTS.md                     ?
│   │       │   ├── README.md                     ?
│   │       │   ├── SKILL.md                      ?
│   │       │   ├── example/                      ?
│   │       │   │   ├── README.md                 ?
│   │       │   │   ├── backend/                  ?
│   │       │   │   │   ├── __init__.py           Backend package for the interactive learning template.
│   │       │   │   │   └── main.py               Local FastAPI app serving an exact analytic field decomposition toy.
│   │       │   │   ├── dot_gitignore             Installed by run.sh from the lockfiles, never committed or copied.
│   │       │   │   ├── executable_run.sh         Install locked dependencies and run the lesson preview. Consumes: frontend/package-lock.json, uv.lock, free loopback…
│   │       │   │   ├── frontend/                 ?
│   │       │   │   │   ├── index.html            ?
│   │       │   │   │   ├── package.json          ?
│   │       │   │   │   ├── src/                  ?
│   │       │   │   │   │   ├── App.tsx           ?
│   │       │   │   │   │   ├── api.ts            ?
│   │       │   │   │   │   ├── chapters.tsx      ?
│   │       │   │   │   │   ├── components/       ?
│   │       │   │   │   │   │   ├── PlotControls.tsx  ?
│   │       │   │   │   │   │   ├── Scene.tsx     3D voxel scene with orbit, outlines, links and formula callouts, adapted from Cool Frog's `TensorScenes.tsx`. Lazy-load…
│   │       │   │   │   │   │   ├── Sidebar.tsx   ?
│   │       │   │   │   │   │   ├── ThemeToggle.tsx  ?
│   │       │   │   │   │   │   └── ui.tsx        ?
│   │       │   │   │   │   ├── content/          ?
│   │       │   │   │   │   │   ├── Assumptions.tsx  ?
│   │       │   │   │   │   │   ├── HelmholtzExplorer.tsx  ?
│   │       │   │   │   │   │   ├── HelmholtzIdea.tsx  ?
│   │       │   │   │   │   │   ├── HelmholtzLimits.tsx  ?
│   │       │   │   │   │   │   ├── ReportGuide.tsx  ?
│   │       │   │   │   │   │   ├── VectorFieldPlot.tsx  ?
│   │       │   │   │   │   │   ├── guide/        ?
│   │       │   │   │   │   │   │   ├── Architecture.tsx  ?
│   │       │   │   │   │   │   │   ├── Learning.tsx  ?
│   │       │   │   │   │   │   │   └── Overview.tsx  ?
│   │       │   │   │   │   │   └── plots/        ?
│   │       │   │   │   │   │       ├── Examples.tsx  ?
│   │       │   │   │   │   │       ├── MixingExamples.tsx  ?
│   │       │   │   │   │   │       └── TensorExample.tsx  ?
│   │       │   │   │   │   ├── lessons.tsx       ?
│   │       │   │   │   │   ├── lib/              ?
│   │       │   │   │   │   │   ├── colors.ts     Theme palette, series colors and colormaps for plots, adapted from Cool Frog's `colormap.ts`.
│   │       │   │   │   │   │   ├── format.ts     Fixed decimals with a true minus sign, for readable tabular numbers.
│   │       │   │   │   │   │   ├── http.ts       Turn a FastAPI error body into one readable line. `detail` is a string or a list of validation errors.
│   │       │   │   │   │   │   ├── theme.tsx     ?
│   │       │   │   │   │   │   ├── useDebounced.ts  ?
│   │       │   │   │   │   │   ├── useElementWidth.ts  ?
│   │       │   │   │   │   │   └── useRequest.ts  ?
│   │       │   │   │   │   ├── main.tsx          ?
│   │       │   │   │   │   ├── navigation.ts     ?
│   │       │   │   │   │   └── style.css         ?
│   │       │   │   │   ├── tsconfig.json         ?
│   │       │   │   │   └── vite.config.ts        ?
│   │       │   │   └── pyproject.toml            ?
│   │       │   └── template/                     ?
│   │       │       ├── README.md                 ?
│   │       │       ├── backend/                  ?
│   │       │       │   ├── __init__.py           Backend package for the interactive learning template.
│   │       │       │   └── main.py               Local FastAPI app. Add validated scientific endpoints under `/api/`.
│   │       │       ├── dot_gitignore             Installed by run.sh from the lockfiles, never committed or copied.
│   │       │       ├── executable_run.sh         Install locked dependencies and run the lesson preview. Consumes: frontend/package-lock.json, uv.lock, free loopback…
│   │       │       ├── frontend/                 ?
│   │       │       │   ├── index.html            ?
│   │       │       │   ├── package.json          ?
│   │       │       │   ├── src/                  ?
│   │       │       │   │   ├── App.tsx           ?
│   │       │       │   │   ├── api.ts            ?
│   │       │       │   │   ├── components/       ?
│   │       │       │   │   │   ├── PlotControls.tsx  ?
│   │       │       │   │   │   ├── Scene.tsx     3D voxel scene with orbit, outlines, links and formula callouts, adapted from Cool Frog's `TensorScenes.tsx`. Lazy-load…
│   │       │       │   │   │   ├── Sidebar.tsx   ?
│   │       │       │   │   │   ├── ThemeToggle.tsx  ?
│   │       │       │   │   │   └── ui.tsx        ?
│   │       │       │   │   ├── content/          ?
│   │       │       │   │   │   └── Introduction.tsx  ?
│   │       │       │   │   ├── lessons.tsx       ?
│   │       │       │   │   ├── lib/              ?
│   │       │       │   │   │   ├── colors.ts     Theme palette, series colors and colormaps for plots, adapted from Cool Frog's `colormap.ts`.
│   │       │       │   │   │   ├── format.ts     Fixed decimals with a true minus sign, for readable tabular numbers.
│   │       │       │   │   │   ├── http.ts       Turn a FastAPI error body into one readable line. `detail` is a string or a list of validation errors.
│   │       │       │   │   │   ├── theme.tsx     ?
│   │       │       │   │   │   ├── useDebounced.ts  ?
│   │       │       │   │   │   ├── useElementWidth.ts  ?
│   │       │       │   │   │   └── useRequest.ts  ?
│   │       │       │   │   ├── main.tsx          ?
│   │       │       │   │   ├── navigation.ts     ?
│   │       │       │   │   └── style.css         ?
│   │       │       │   ├── tsconfig.json         ?
│   │       │       │   └── vite.config.ts        ?
│   │       │       └── pyproject.toml            ?
│   │       ├── minimalist-ui/                    ?
│   │       │   └── SKILL.md                      ?
│   │       ├── optimize/                         ?
│   │       │   └── SKILL.md                      ?
│   │       ├── ponytail/                         ?
│   │       │   └── SKILL.md                      ?
│   │       ├── redesign-existing-projects/       ?
│   │       │   └── SKILL.md                      ?
│   │       ├── repomix/                          ?
│   │       │   └── SKILL.md                      ?
│   │       ├── solve-issue/                      ?
│   │       │   └── SKILL.md                      ?
│   │       ├── ssh/                              ?
│   │       │   └── SKILL.md                      ?
│   │       ├── teach/                            ?
│   │       │   ├── GLOSSARY-FORMAT.md            ?
│   │       │   ├── LEARNING-RECORD-FORMAT.md     ?
│   │       │   ├── MISSION-FORMAT.md             ?
│   │       │   ├── RESOURCES-FORMAT.md           ?
│   │       │   ├── SKILL.md                      ?
│   │       │   └── agents/                       ?
│   │       │       └── openai.yaml               ?
│   │       ├── thermo-nuclear-code-quality-review/  ?
│   │       │   └── SKILL.md                      ?
│   │       ├── to-issues/                        ?
│   │       │   └── SKILL.md                      ?
│   │       ├── to-prd/                           ?
│   │       │   └── SKILL.md                      ?
│   │       ├── wait-what/                        ?
│   │       │   ├── SKILL.md                      ?
│   │       │   └── agents/                       ?
│   │       │       └── openai.yaml               ?
│   │       ├── wayfinder/                        ?
│   │       │   ├── SKILL.md                      ?
│   │       │   └── agents/                       ?
│   │       │       └── openai.yaml               ?
│   │       ├── wizard/                           ?
│   │       │   ├── SKILL.md                      ?
│   │       │   ├── agents/                       ?
│   │       │   │   └── openai.yaml               ?
│   │       │   └── template.sh                   template.sh — a runbook starting point: gum for polished prompts, fzf for fast fuzzy search. Adapt freely — add/drop…
│   │       └── worktree/                         ?
│   │           └── SKILL.md                      ?
│   ├── dot_bashrc_appendix                       ?
│   ├── dot_bashrc_appendix_omarchy               ?
│   ├── dot_bashrc_wsl_appendix                   Sourced by ~/.bashrc_appendix on WSL only
│   ├── dot_claude/                               ?
│   │   └── settings.local.json                   ?
│   ├── dot_config/                               ?
│   │   ├── Code/                                 ?
│   │   │   └── User/                             ?
│   │   │       ├── code-extensions.txt           ?
│   │   │       ├── keybindings.json              ?
│   │   │       └── modify_settings.json          ?
│   │   ├── agents/                               ?
│   │   │   └── place.md                          ?
│   │   ├── atuin/                                ?
│   │   │   ├── config.toml                       Base directory for Atuin data files (databases, keys, session, etc.) All data file paths default to being relative to…
│   │   │   └── themes/                           ?
│   │   │       └── personal.toml                 ?
│   │   ├── environment.d/                        ?
│   │   │   └── agent-browser.conf                ?
│   │   ├── hypr/                                 ?
│   │   │   ├── autostart.lua                     Extra autostart processes.
│   │   │   ├── bindings.lua                      Keep only your personal keybinding overrides here. Add new bindings or unbind defaults before replacing them.
│   │   │   ├── hyprland.lua.tmpl                 ?
│   │   │   ├── input.lua                         Keep only your personal input overrides here. Uncommented settings below replace Omarchy's defaults.
│   │   │   └── looknfeel.lua.tmpl                ?
│   │   ├── kitty/                                ?
│   │   │   ├── glass_focus.py                    Kitty watcher: glass that fades between a focused and an unfocused tint.
│   │   │   └── personal.conf.tmpl                ?
│   │   ├── mise/                                 ?
│   │   │   └── conf.d/                           ?
│   │   │       ├── agents.toml                   Same declarations as Omarchy's /etc/mise/conf.d/omarchy-tools.toml: identical tool names reuse Omarchy's install there,…
│   │   │       └── dev.toml                      Language toolchains for development. Rust: Tauri 2 apps (gigachad-bot desktop) build with cargo.
│   │   ├── nvim/                                 ?
│   │   │   ├── README.md                         ?
│   │   │   ├── after/                            ?
│   │   │   │   ├── plugin/                       ?
│   │   │   │   │   ├── semantic-tokens.lua       ?
│   │   │   │   │   └── transparency.lua          Transparency toggle (<leader>ut / :TransparencyToggle).
│   │   │   │   └── queries/                      ?
│   │   │   │       ├── markdown/                 ?
│   │   │   │       │   └── highlights.scm        ?
│   │   │   │       └── python/                   ?
│   │   │   │           └── highlights.scm        ?
│   │   │   ├── colors/                           ?
│   │   │   │   └── oh-lucy-evening-custom.lua    oh-lucy-evening-custom
│   │   │   ├── init.lua                          ?
│   │   │   ├── lazyvim.json                      ?
│   │   │   ├── lua/                              ?
│   │   │   │   ├── config/                       ?
│   │   │   │   │   ├── agent-config.lua          ?
│   │   │   │   │   ├── autocmds.lua              Autocmds are automatically loaded on the VeryLazy event Default autocmds that are always set:…
│   │   │   │   │   ├── keymaps.lua               Keymaps are automatically loaded on the VeryLazy event Default keymaps that are always set:…
│   │   │   │   │   ├── lazy.lua                  ?
│   │   │   │   │   └── options.lua               Options are automatically loaded before lazy.nvim startup Default options that are always set:…
│   │   │   │   ├── lualine/                      ?
│   │   │   │   │   └── themes/                   ?
│   │   │   │   │       └── oh-lucy-evening-custom.lua  Lets lualine's auto theme follow this colorscheme and transparency.
│   │   │   │   └── plugins/                      ?
│   │   │   │       ├── agent-config.lua          ?
│   │   │   │       ├── code_completion.lua       ?
│   │   │   │       ├── codecompanion.lua         ?
│   │   │   │       ├── config-hotreload.lua      Reload this config when Chezmoi or an editor changes a file below ~/.config/nvim.
│   │   │   │       ├── disable-news-alert.lua    ?
│   │   │   │       ├── example.lua               since this is just an example spec, don't actually load anything here and return an empty spec stylua: ignore
│   │   │   │       ├── fold.lua                  - Presents closed Python functions as one highlighted signature plus a virtual return-type line.
│   │   │   │       ├── markdown.lua              ?
│   │   │   │       ├── noice.lua                 ?
│   │   │   │       ├── python.lua                Apply ruff's source actions in order, synchronously.
│   │   │   │       ├── shell-no-format.lua       Work machines (NVIM_NO_SHELL_FORMAT=1, set in ~/.bashrc_wsl_appendix): don't format shell files. shfmt (LazyVim…
│   │   │   │       ├── snacks-picker-hidden.lua  <leader><leader> ("Find Files (Root Dir)") is served by snacks.picker, not telescope. Show dotfiles, but keep…
│   │   │   │       ├── surround.lua              ?
│   │   │   │       ├── telescope-fzf-native.lua  ?
│   │   │   │       ├── theme.lua                 ?
│   │   │   │       ├── treesitter.lua            nvim-treesitter is pinned to the `main` branch (see lazy-lock.json), whose setup() reads only `install_dir`.…
│   │   │   │       └── yazi.lua                  ?
│   │   │   └── stylua.toml                       ?
│   │   ├── omarchy/                              ?
│   │   │   ├── branding/                         ?
│   │   │   │   └── screensaver.txt               ?
│   │   │   ├── hooks/                            ?
│   │   │   │   ├── post-boot.d/                  ?
│   │   │   │   │   └── executable_hypr-groupbar-theme-sync.sh  Applies the active theme's colors to the Hyprland groupbar on cold start (looknfeel.lua's static values are just a…
│   │   │   │   ├── post-update.d/                ?
│   │   │   │   │   └── reapply-chezmoi-overlays.sh  Re-apply personal customizations after an Omarchy update. Omarchy migrations force-overwrite some files (kitty.conf,…
│   │   │   │   └── theme-set.d/                  ?
│   │   │   │       ├── executable_hypr-groupbar-theme-sync.sh  Re-syncs the Hyprland groupbar's colors to the newly active theme. See…
│   │   │   │       └── executable_sync-asset-backgrounds.sh  Make every image and video in ~/.os/assets available as a background choice for whichever theme is active. Omarchy's…
│   │   │   ├── plugins/                          ?
│   │   │   │   ├── noob.audio/                   ?
│   │   │   │   │   ├── Model.js                  ?
│   │   │   │   │   ├── Panel.qml                 ?
│   │   │   │   │   └── manifest.json             ?
│   │   │   │   ├── noob.bar/                     ?
│   │   │   │   │   ├── Bar.qml                   ?
│   │   │   │   │   ├── BarModel.js               The bar's sections in the order they run along it, and tray, drawn inside the tray's drawer, as Util.barSections has…
│   │   │   │   │   ├── README.md                 ?
│   │   │   │   │   ├── indicators/               ?
│   │   │   │   │   │   ├── Dnd.qml               ?
│   │   │   │   │   │   ├── NightLight.qml        ?
│   │   │   │   │   │   ├── PasswordlessSudo.qml  ?
│   │   │   │   │   │   ├── Reminder.qml          ?
│   │   │   │   │   │   ├── RemoteSession.qml     ?
│   │   │   │   │   │   ├── ScreenRecording.qml   ?
│   │   │   │   │   │   └── StayAwake.qml         ?
│   │   │   │   │   ├── manifest.json             ?
│   │   │   │   │   └── widgets/                  ?
│   │   │   │   │       ├── ActiveWindow.manifest.json  ?
│   │   │   │   │       ├── ActiveWindow.qml      ?
│   │   │   │   │       ├── Indicators.manifest.json  ?
│   │   │   │   │       ├── Indicators.qml        ?
│   │   │   │   │       ├── KeyboardLayout.manifest.json  ?
│   │   │   │   │       ├── KeyboardLayout.qml    ?
│   │   │   │   │       ├── KeyboardLayoutModel.js  Label math for the keyboard layout widget, kept Qt-free so it can be unit tested under node…
│   │   │   │   │       ├── Microphone.manifest.json  ?
│   │   │   │   │       ├── Microphone.qml        ?
│   │   │   │   │       ├── Spacer.manifest.json  ?
│   │   │   │   │       ├── Spacer.qml            ?
│   │   │   │   │       ├── SystemUpdate.manifest.json  ?
│   │   │   │   │       ├── SystemUpdate.qml      ?
│   │   │   │   │       ├── Tray.manifest.json    ?
│   │   │   │   │       ├── Tray.qml              ?
│   │   │   │   │       ├── TrayModel.js          ?
│   │   │   │   │       ├── Workspaces.manifest.json  ?
│   │   │   │   │       └── Workspaces.qml        ?
│   │   │   │   ├── noob.clipboard/               ?
│   │   │   │   │   ├── CardLayout.js             Popup card sizing for the menu and clipboard pickers. Plugins cannot import across plugin directories, so this module…
│   │   │   │   │   ├── Clipboard.qml             ?
│   │   │   │   │   ├── ClipboardHistory.js       Pure clipboard-history normalization, deduplication, search, and display data. Search inspects at most 8 KiB per entry…
│   │   │   │   │   ├── executable_capture.sh     Emit normalized clipboard JSON from stdin in watch mode or the current selection otherwise. Sensitive selections are…
│   │   │   │   │   └── manifest.json             ?
│   │   │   │   ├── noob.clock/                   ?
│   │   │   │   │   ├── BarWidget.qml             ?
│   │   │   │   │   ├── Model.js                  Pure date and format math for the clock widget and its calendar panel. Everything here is locale- and Qt-free so it can…
│   │   │   │   │   ├── Panel.qml                 ?
│   │   │   │   │   ├── WallClock.qml             ?
│   │   │   │   │   └── manifest.json             ?
│   │   │   │   ├── noob.menu/                    ?
│   │   │   │   │   ├── BarWidget.qml             ?
│   │   │   │   │   ├── CardLayout.js             Popup card sizing for the menu and clipboard pickers. Plugins cannot import across plugin directories, so this module…
│   │   │   │   │   ├── Menu.qml                  ?
│   │   │   │   │   ├── MenuModel.js              Pure parsing, merging, routing, search, and guard-script logic for Menu.qml. Merges return fresh item maps because QML…
│   │   │   │   │   └── manifest.json             ?
│   │   │   │   └── noob.notifications/           ?
│   │   │   │       ├── DeedButton.qml            ?
│   │   │   │       ├── Delivery.js               Whether a notification reaches the screen, and where the deck sits. Pure functions over a snapshot row (Store.snapshot).
│   │   │   │       ├── Detect.js                 What a notification offers: verification codes and links. Every detector guesses at someone else's prose, so a false…
│   │   │   │       ├── Icons.js                  The names a card's icon may go by, best first. Toast.qml looks them up in the icon theme and the desktop entries, in…
│   │   │   │       ├── Layout.js                 Where every card sits: rows in, placements out. Cards are placed absolutely, so a card keeps its identity (and its…
│   │   │   │       ├── Markup.js                 Reading what senders put in a notification: where it really came from, and rendering only the safe subset of the body…
│   │   │   │       ├── Security.js               The sole external-navigation policy. QML JS has no WHATWG URL constructor; accept a deliberately narrow ASCII grammar,…
│   │   │   │       ├── Service.qml               ?
│   │   │   │       ├── Store.js                  Pure functions over notifications: what to keep from one, how to write it out, how to read it back.
│   │   │   │       ├── Toast.qml                 ?
│   │   │   │       └── manifest.json             ?
│   │   │   └── private_shell.toml                ?
│   │   ├── systemd/                              ?
│   │   │   └── user/                             ?
│   │   │       ├── basic.target.wants/           ?
│   │   │       │   └── symlink_systemd-tmpfiles-setup.service  ?
│   │   │       ├── bws-secrets-sync.service      ?
│   │   │       ├── chezmoi-watch.path            ?
│   │   │       ├── chezmoi-watch.service         ?
│   │   │       ├── gigachad-bot-dev.service      ?
│   │   │       └── pen-mouse-bridge.service      ?
│   │   ├── theme/                                ?
│   │   │   └── palette.json.tmpl                 ?
│   │   ├── tmux/                                 ?
│   │   │   ├── personal.conf                     ?
│   │   │   └── tmux.conf                         ?
│   │   ├── user-tmpfiles.d/                      ?
│   │   │   └── pi-jiti-cache.conf                ?
│   │   ├── voxtype/                              ?
│   │   │   └── config.toml                       Voxtype Configuration
│   │   ├── xdg-desktop-portal/                   ?
│   │   │   └── hyprland-portals.conf             ?
│   │   └── xdg-terminals.list                    ?
│   ├── dot_gitignore                             ?
│   ├── dot_local/                                ?
│   │   ├── bin/                                  ?
│   │   │   ├── executable_agent-browser-scoped   agent-browser-scoped: agent-browser in its own systemd scope (Pi's plugin calls it via PI_AGENT_BROWSER_BIN)
│   │   │   ├── executable_agent-proc             agent-proc: observable tmux processes for agents, with output kept on disk The API behind pi's agent_terminal tool…
│   │   │   ├── executable_agent-scope            agent-scope <cmd...>: run an agent so that when it exits, every process it left behind is killed.
│   │   │   ├── executable_agent-subvol           Package folders (`node_modules`) as btrfs subvolumes, so a worktree's copy is a snapshot and its removal is one call.
│   │   │   ├── executable_agent-venv             Gives a linked git worktree its own `.venv` layered on the primary checkout's venv (idempotent, under a second).
│   │   │   ├── executable_agent-worktree         Creates, lists and removes git worktrees that are ready to work in: branch, Python overlay venv, JS packages.
│   │   │   ├── executable_chrome-flatpak-launcher  Thin single-token Exec target for com.google.Chrome.desktop below. /usr/share/omarchy/bin/omarchy-launch-browser…
│   │   │   ├── executable_hypr-groupbar-flash.sh  Flash the hidden groupbar after cycling or joining a group. A token file debounces delayed hides during rapid presses.
│   │   │   ├── executable_hypr-groupbar-theme-sync.sh  Keeps the Hyprland groupbar's colors matching the active Omarchy theme, so a grouped window's tab strip reads as a…
│   │   │   ├── executable_hypr-smart-group.sh    SUPER+ALT+arrow: unify group join/eject on one key (Pop!_OS style). If the active window is grouped, eject it in the…
│   │   │   └── executable_pen-mouse-bridge.py    ?
│   │   └── share/                                ?
│   │       └── applications/                     ?
│   │           ├── com.google.Chrome.desktop.tmpl  ?
│   │           └── vivaldi-stable.desktop.tmpl   ?
│   ├── dot_ohmyposhtheme.omp.json                ?
│   ├── dot_omp/                                  ?
│   │   └── private_agent/                        ?
│   │       ├── extensions/                       ?
│   │       │   ├── context-usage.ts              ?
│   │       │   ├── files.ts                      ?
│   │       │   └── rmodel.ts                     ?
│   │       ├── modify_config.yml                 ?
│   │       └── themes/                           ?
│   │           └── oh-lucy-evening-custom.json   ?
│   ├── dot_pi-lens/                              ?
│   │   └── config.json                           ?
│   ├── dot_pi/                                   ?
│   │   ├── README.md                             ?
│   │   └── agent/                                ?
│   │       ├── SUBAGENT_PROTOCOL.md              ?
│   │       ├── context-prune/                    ?
│   │       │   └── modify_settings.json          ?
│   │       ├── extensions/                       ?
│   │       │   ├── agent-proc.ts                 agent_terminal tool: long-running and interactive processes in tmux, through the `agent-proc` CLI.
│   │       │   ├── btw/                          ?
│   │       │   │   ├── README.md                 ?
│   │       │   │   ├── core.ts                   The btw core: side questions about the current conversation as actions over plain JSON. Clients (the TUI widget in…
│   │       │   │   ├── index.ts                  btw: side questions about the current conversation that never touch the main run or session.
│   │       │   │   ├── package.json              ?
│   │       │   │   ├── tsconfig.json             ?
│   │       │   │   └── widget.ts                 The TUI widget: renders the newest btw thread of a `BtwState` above the editor. It holds no state of its own and…
│   │       │   ├── chips.ts                      Paste chips in the prompt and sent messages ("image #1", "video #2", "text N chars") from pix-pretty, plus video chips.
│   │       │   ├── context-usage/                ?
│   │       │   │   ├── README.md                 ?
│   │       │   │   ├── core.ts                   The context-usage core: what the model's context is made of, counted in characters. Every client (the TUI in…
│   │       │   │   ├── index.ts                  context-usage: what the model's context is made of, in exact characters and in tokens.
│   │       │   │   ├── package.json              ?
│   │       │   │   ├── tsconfig.json             ?
│   │       │   │   └── view.ts                   The `/context` screen: the context window as a bar (categories, free space, compaction buffer) and a legend with each…
│   │       │   ├── intercom-gate.ts              Gate the `intercom` tool behind the `pi-intercom` skill (same behavior as the factory tool's skill gate in…
│   │       │   ├── markdown-copy.ts              Copying a selection of the transcript (fullscreen mode) puts the messages' markdown on the clipboard, not the rendered…
│   │       │   ├── minimal-ui.ts                 omp-style minimal input bar: a `❯` prompt without borders and one status line below it.
│   │       │   ├── mistral-vibe.ts               Gives the built-in `mistral` provider a /login that signs in through the browser (the Mistral Vibe flow, same as OMP…
│   │       │   ├── models-picker.ts              `/models`: pix-models' enhanced picker with a provider pane, under a new name.
│   │       │   ├── omp-ui/                       ?
│   │       │   │   ├── bash-card.ts              The bash tool row: what the call is for, the command in one line, the end of its output.
│   │       │   │   ├── index.ts                  omp's look inside Pi: answers through omp's Markdown, built-in tool rows as omp tool cards.
│   │       │   │   └── package.json              ?
│   │       │   ├── pi-rtk-optimizer/             ?
│   │       │   │   └── modify_config.json        ?
│   │       │   ├── session-holder.ts             Announces the session this Pi process holds, so gigachad-bot opens it read-only instead of starting a second process on…
│   │       │   ├── session-titles.ts             Names new interactive sessions: after one of the first user messages, the tiny model writes a 3-6 word title and…
│   │       │   ├── sessions-picker.ts            `pi --sessions` and `/sessions`: full-screen session picker with a rendered, scrollable transcript preview.
│   │       │   ├── subagent/                     ?
│   │       │   │   └── config.json               ?
│   │       │   ├── video-paste.ts                Video paste: a video in a prompt reaches the model as up to 8 readable frames picked at scene changes, plus a metadata…
│   │       │   └── worktree.ts                   `/worktree`: the `agent-worktree` CLI from inside Pi, no model involved.
│   │       ├── keybindings.json                  ?
│   │       ├── modify_models-picker.json         ?
│   │       ├── modify_settings.json              ?
│   │       ├── modify_web-search.json            ?
│   │       └── themes/                           ?
│   │           └── oh-lucy-evening-custom.json.tmpl  ?
│   ├── dot_ssh/                                  ?
│   │   └── config                                Device-local hosts (work etc.), never committed. Must come first: ssh uses the first match.
│   ├── run_onchange_after_disable-omarchy-agents.sh  Disable Omarchy's agents bar plugin: its usage collectors grep every agent session file and stall the machine.…
│   ├── run_onchange_after_enable-gigachad-bot-dev.sh.tmpl  ?
│   ├── run_onchange_after_install-agent-factory.sh  The agent factory (packages/agent-factory of github.com/patrickab/gigachad-bot): published as a release under…
│   ├── run_onchange_after_install-omp-plugins.sh  Re-runs whenever this file changes: add or remove plugins here.
│   ├── run_onchange_after_install-omp-ui.sh.tmpl  ?
│   ├── run_onchange_after_reconcile-pi-packages.sh.tmpl  ?
│   └── run_onchange_after_sync-agent-configs.sh.tmpl  ?
├── factory.yaml                                  What the agent factory needs to know about this repo: dotfiles, skills and agent prompts (chezmoi sources). No gates:…
├── scripts/                                      ?
│   ├── chezmoi-watch-apply.sh                    Applies chezmoi when the source tree changes, and keeps the watch list covering the whole tree.
│   ├── gate-omarchy-skills.sh                    Makes Omarchy's bundled agent skills load on demand only (/skill:<name>) instead of being listed in every pi session's…
│   ├── git-worktree.sh                           Prints the selected worktree. The worktree shell function performs the cd.
│   ├── manage-agent-configs.sh                   Interactive TUI for managing agent configs. Canonical source: chezmoi/dot_agents/ — edit here, then sync to all tools.
│   ├── meeting-transcribe.py                     Transcribe a meeting recording with speaker turns, runs on the GPU box.
│   ├── nextcloud-sync.exclude                    ?
│   ├── nextcloud-sync.sh                         Set up and run a bidirectional Nextcloud sync with nextcloudcmd.
│   ├── pix-models-newest-first.patch             ?
│   ├── record.sh                                 Record a meeting (mic + system audio), transcript with speaker turns from WhisperX on the GPU box Usage: record.sh…
│   ├── setup-cc-clip.sh                          cc-clip setup: paste images from the local clipboard into remote AI coding agents (Claude Code, opencode, Codex) over…
│   ├── setup-eduroam.sh                          ?
│   ├── setup-obsidian-opacity-hyprland.sh        setup-obsidian-opacity-hyprland.sh Sets up the Obsidian-side CSS snippet for glassy transparency on Hyprland (Omarchy).…
│   ├── setup-pi.sh                               ?
│   ├── setup-repomix.sh                          One-shot bootstrap of the Repomix-driven context pipeline for a repo.
│   ├── setup-ssh-key.sh                          Installs one embedded SSH key and configures a persistent user ssh-agent. Intended for systemd-based Arch, Debian,…
│   ├── setup-ssh-permissions.sh                  ?
│   ├── setup-ssh.sh                              One entry point for the full remote-SSH dev stack across two machines. Role is chosen explicitly by flag — no hostname…
│   ├── setup-surface-linux.sh                    Linux Surface setup for Omarchy (Arch) and Debian/Ubuntu Run as normal user (sudo will be prompted as needed)
│   ├── setup-tailscale.sh                        Tailscale setup for any Linux distro (uses official universal installer). Run as normal user; sudo will be prompted as…
│   ├── setup-voxtype.sh                          Set up voxtype on this machine, transcribing either locally or on a GPU box.
│   ├── setup-whisperx.sh                         Meeting transcription with speaker turns on the GPU box, used by scripts/record.sh
│   ├── setup-wsl-fonts.sh                        WSL only: make the JetBrainsMono Nerd Font (installed on the Linux side via Homebrew) available to Windows Terminal,…
│   ├── setup-wsl-kitty.sh                        WSL only: launch WSL straight into kitty (via WSLg) instead of Windows Terminal.
│   ├── setup-wsl-tailscale.sh                    WSL: install Tailscale and enable tailscaled via systemd (wsl.conf has systemd=true), so the daemon starts on every WSL…
│   ├── setup-zen.sh                              Opt-in Zen browser setup: install Zen, make it the default browser, and disable Local Network Access blocking (lets…
│   ├── sync-agent-configs.sh                     Sync ~/.agents canonical config to cursor, codex, opencode, and claude.
│   ├── sync-bitwarden-secrets.sh                 Regenerates ~/.secrets from Bitwarden Secrets Manager. Run at login via bws-secrets-sync.service, or manually (alias:…
│   └── sync-vibe-models.mjs                      Sync the Mistral Vibe plan's model catalog into Pi. Consumes: ~/.pi/agent/auth.json (`mistral` api_key), GET…
├── setup-bitwarden.sh                            One-shot setup for Bitwarden across this machine: installs bw (vault CLI), bws (Secrets Manager CLI), and Bitwarden…
├── setup-lite.sh                                 ?
├── setup.sh                                      ?
└── windows/                                      ?
    ├── komorebi-monitors.ahk                     ?
    ├── komorebi.json                             ?
    ├── setup-wsl-windows.sh                      WSL only: set up the Windows desktop around WSL from ~/.os/windows/.
    ├── wezterm.lua                               Managed by ~/.os/windows/setup-wsl-windows.sh (source: ~/.os/windows/wezterm.lua) WezTerm on Windows: native window…
    └── whkdrc                                    whkd hotkeys for komorebi. Bindings call komorebic directly, no helper script files. cmd starts in ~10 ms; powershell…
```

## Pages

- [`.agentsync/`](map/.agentsync.md)
- [`.gitconfig`](map/.gitconfig.md)
- [`.gitignore`](map/.gitignore.md)
- [`.pi/`](map/.pi.md)
- [`README.md`](map/README.md.md)
- [`ansible/`](map/ansible.md)
- [`assets/`](map/assets.md)
- [`chezmoi/`](map/chezmoi.md)
- [`factory.yaml`](map/factory.yaml.md)
- [`scripts/`](map/scripts.md)
- [`setup-bitwarden.sh`](map/setup-bitwarden.sh.md)
- [`setup-lite.sh`](map/setup-lite.sh.md)
- [`setup.sh`](map/setup.sh.md)
- [`windows/`](map/windows.md)
