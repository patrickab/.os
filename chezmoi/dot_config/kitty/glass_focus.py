"""Kitty watcher: glass that fades between a focused and an unfocused tint.

Consumes kitty's on_focus_change and on_tab_bar_dirty watcher events, the
background_opacity option (the focused tint) and the env option
KITTY_GLASS_UNFOCUSED_OPACITY (the unfocused tint). Both are read on every
step, so a config reload applies new values to open windows. Provides the fade
of the OS window's background opacity. Needs dynamic_background_opacity yes.

Hyprland cannot do this: its dim darkens the text too, and forcing the window
opaque (force_rgbx) turns its blur off.
"""

# Only importable inside kitty's own Python, which runs this file.
from kitty.fast_data_types import (  # type: ignore
    add_timer,
    background_opacity_of,
    change_background_opacity,
    current_focused_os_window_id,
    get_options,
    mark_os_window_dirty,
    wakeup_main_loop,
)

UNFOCUSED_ENV = "KITTY_GLASS_UNFOCUSED_OPACITY"
FADE_SECONDS = 0.2
STEP_SECONDS = 1 / 60

# OS windows with a fade running, so events during a fade start no second one.
_fading = set()


def _set(os_window_id, opacity):
    change_background_opacity(os_window_id, opacity)
    # Kitty draws nothing for an opacity change alone. Without this an
    # unfocused window shows a fade only when something else makes it redraw.
    mark_os_window_dirty(os_window_id)
    wakeup_main_loop()


def _step(os_window_id):
    current = background_opacity_of(os_window_id)
    if current is None:  # The OS window is gone.
        _fading.discard(os_window_id)
        return
    opts = get_options()
    focused = opts.background_opacity
    unfocused = float(opts.env.get(UNFOCUSED_ENV, focused))
    # Read on every step: focus that moves on mid-fade turns the fade around
    # from where it is.
    target = focused if current_focused_os_window_id() == os_window_id else unfocused
    distance = target - current
    if abs(distance) < 0.001:
        _fading.discard(os_window_id)
        return
    stride = abs(focused - unfocused) * STEP_SECONDS / FADE_SECONDS
    if abs(distance) <= stride or stride == 0:
        _set(os_window_id, target)
        _fading.discard(os_window_id)
        return
    _set(os_window_id, current + (stride if distance > 0 else -stride))
    add_timer(lambda timer_id: _step(os_window_id), STEP_SECONDS, False)


def _fade(os_window_id):
    if os_window_id not in _fading:
        _fading.add(os_window_id)
        _step(os_window_id)


def on_focus_change(boss, window, data):
    _fade(window.os_window_id)


# Also fires after a config reload, which resets the tint to the focused one.
def on_tab_bar_dirty(boss, window, data):
    _fade(window.os_window_id)
