#Requires AutoHotkey v2.0
#SingleInstance Force
#NoTrayIcon
Persistent

; Starts komorebi + whkd at login (see StartKomorebi).
;
; komorebi forgets the windows of a screen that gets disconnected: they stay where they were,
; outside the remaining screens, and nothing manages them. This fills that one gap and does
; nothing else (no timers; it only wakes up when the screens change):
;
;   screen disconnected  its windows are handed to komorebi on the remaining screen
;   screen reconnected   those windows go back to their screen and workspace
;
; komorebi waits 3 s before it drops a disconnected screen, so the state read right at the
; screen change still shows which window was where.
; Log: %LOCALAPPDATA%\komorebi\monitors.log

DllCall("SetThreadDpiAwarenessContext", "ptr", -4, "ptr")

global LOG_FILE := EnvGet("LOCALAPPDATA") "\komorebi\monitors.log"
global before := ""        ; screen -> windows, read when the screens start changing
global away   := Map()     ; hwnd -> {key, ws} of windows whose screen is disconnected

OnMessage(0x007E, OnDisplayChange)   ; WM_DISPLAYCHANGE
Log("started")
StartKomorebi()

; Autostart. komorebi exits at start ("failed call to AllowSetForegroundWindow") while the
; foreground lock timeout is set, and something on this machine sets it to the maximum at runtime.
; 0 = no lock, for this login only (no SPIF_UPDATEINIFILE, the registry value stays as it is).
; Then touch komorebi.json: komorebi re-reads it and turns on the scrolling layouts, which it
; skips while starting with more than one monitor.
StartKomorebi() {
    if ProcessExist("komorebi.exe")
        return
    loop 3 {
        DllCall("SystemParametersInfo", "uint", 0x2001, "uint", 0, "ptr", 0, "uint", 2)   ; SPI_SETFOREGROUNDLOCKTIMEOUT
        RunWait("komorebic start --whkd", , "Hide")
        Sleep(3000)
        if ProcessExist("komorebi.exe") {
            try FileSetTime(, EnvGet("USERPROFILE") "\komorebi.json")
            return Log("komorebi started")
        }
        Sleep(5000)
    }
    Log("komorebi did not start, see %TEMP%\komorebi_plaintext.log.<date>; Win+R: komorebic start --whkd")
}

OnDisplayChange(*) {
    global before
    if !IsObject(before) && ProcessExist("komorebi.exe") {
        try before := Screens(State())
        catch as e
            Log("could not read komorebi state at the screen change: " e.Message)
    }
    SetTimer(Reconcile, -8000)   ; after komorebi's own 3 s check and its workspace restore
}

Reconcile() {
    global before, away
    if !ProcessExist("komorebi.exe")
        return (before := "")
    try now := Screens(State())
    catch as e {
        Log("could not read komorebi state: " e.Message)
        return (before := "")
    }
    focus := WinExist("A")

    if IsObject(before) {
        for key, scr in before {
            if now.Has(key)
                continue
            moved := 0, skipped := 0
            for w in scr.wins {
                if !WinExist("ahk_id " w.hwnd) || Where(now, w.hwnd) != ""
                    continue
                away[w.hwnd] := {key: key, ws: w.ws}
                Adopt(w.hwnd) ? moved++ : skipped++
            }
            Log(key " disconnected: " moved " window(s) moved to the remaining screen"
                (skipped ? ", " skipped " could not be focused" : ""))
        }
    }

    back := Map()
    for hwnd, o in away.Clone() {
        if !now.Has(o.key)
            continue
        away.Delete(hwnd)
        if !WinExist("ahk_id " hwnd) || Where(now, hwnd) = o.key
            continue
        if Focus(hwnd) {
            Komorebic("move-to-monitor-workspace " now[o.key].idx " " o.ws)
            back[o.key] := (back.Has(o.key) ? back[o.key] : 0) + 1
        }
    }
    for key, n in back
        Log(key " reconnected: " n " window(s) moved back")

    if focus && WinExist("ahk_id " focus)
        try WinActivate("ahk_id " focus)
    before := ""
}

; Focus a window komorebi does not manage and let komorebi tile it where it now is.
Adopt(hwnd) {
    if !Focus(hwnd)
        return false
    Komorebic("manage")     ; harmless if komorebi already picked it up on focus
    return true
}

Focus(hwnd) {
    try {
        if (WinGetMinMax("ahk_id " hwnd) = -1)
            WinRestore("ahk_id " hwnd)
        WinActivate("ahk_id " hwnd)
        WinWaitActive("ahk_id " hwnd, , 1)
        return WinExist("A") = hwnd
    }
    return false
}

; screen key (serial number, or device id for screens without one) -> {idx, wins: [{hwnd, ws}]}
Screens(state) {
    out := Map()
    for i, mon in state["monitors"]["elements"] {
        key := (mon["serial_number_id"] != "" && mon["serial_number_id"] != "0")
            ? mon["serial_number_id"] : mon["device_id"]
        wins := []
        for j, ws in mon["workspaces"]["elements"] {
            conts := ws["containers"]["elements"].Clone()
            if IsObject(ws["monocle_container"])
                conts.Push(ws["monocle_container"])
            for c in conts
                for w in c["windows"]["elements"]
                    wins.Push({hwnd: w["hwnd"], ws: j - 1})
        }
        out[key] := {idx: i - 1, wins: wins}
    }
    return out
}

Where(screens, hwnd) {
    for key, scr in screens
        for w in scr.wins
            if (w.hwnd = hwnd)
                return key
    return ""
}

State() {
    f := A_Temp "\komorebi-monitors-state.json"
    try FileDelete(f)
    RunWait(A_ComSpec ' /c komorebic state > "' f '" 2>nul', , "Hide")
    return Json.Parse(FileRead(f, "UTF-8"))
}

Komorebic(args) {
    RunWait("komorebic " args, , "Hide")
    Sleep(150)
}

Log(msg) {
    try {
        if (FileGetSize(LOG_FILE) > 262144)
            FileDelete(LOG_FILE)
    }
    try FileAppend(FormatTime(, "yyyy-MM-dd HH:mm:ss") "  " msg "`n", LOG_FILE, "UTF-8")
}

; Just enough JSON for komorebic state: objects -> Map, arrays -> Array, null -> "".
class Json {
    static Parse(text) {
        this.s := text, this.p := 1, this.len := StrLen(text)
        return this.Value()
    }
    static Skip() {
        while (this.p <= this.len && InStr(" `t`r`n", SubStr(this.s, this.p, 1), true))
            this.p++
    }
    static Next() {
        this.Skip()
        return SubStr(this.s, this.p, 1)
    }
    static Value() {
        ch := this.Next()
        if (ch = "{") {
            obj := Map(), this.p++
            if (this.Next() = "}")
                return (this.p++, obj)
            loop {
                this.Skip(), key := this.String()
                this.Next(), this.p++                 ; ':'
                obj[key] := this.Value()
                ch := this.Next(), this.p++           ; ',' or '}'
                if (ch = "}")
                    return obj
            }
        }
        if (ch = "[") {
            arr := [], this.p++
            if (this.Next() = "]")
                return (this.p++, arr)
            loop {
                arr.Push(this.Value())
                ch := this.Next(), this.p++           ; ',' or ']'
                if (ch = "]")
                    return arr
            }
        }
        if (ch = '"')
            return this.String()
        if !RegExMatch(this.s, "A)(true|false|null|-?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?)", &m, this.p)
            throw Error("bad JSON at " this.p)
        this.p += m.Len
        return m[1] = "true" ? 1 : m[1] = "false" ? 0 : m[1] = "null" ? "" : m[1] + 0
    }
    static String() {
        if !RegExMatch(this.s, 'A)"((?:[^"\\]++|\\.)*+)"', &m, this.p)
            throw Error("bad JSON string at " this.p)
        this.p += m.Len
        return m[1]
    }
}
