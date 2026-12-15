-- Keep only your personal keybinding overrides here. Add new bindings or
-- unbind defaults before replacing them.

-- See current bindings and descriptions:
--   omarchy menu keybindings --print

-- To disable every Omarchy default binding, set this in
-- ~/.config/hypr/hyprland.lua before require("default.hypr.omarchy"), then add
-- only the bindings you want below:
--   omarchy_default_bindings = false

-- To disable all preinstalled app/webapp bindings, set:
--   omarchy_preinstalled_bindings = false

-- Add a new binding.
-- o.bind("SUPER + SHIFT + R", "SSH", "alacritty -e ssh your-server")

-- Change an existing binding by unbinding it first, then binding the key again.
-- This example changes SUPER+SPACE from the launcher to the Omarchy root menu.
-- hl.unbind("SUPER + SPACE")
-- o.bind("SUPER + SPACE", "Omarchy menu", "omarchy-menu toggle root")

-- Disable a default binding without replacing it.
-- hl.unbind("SUPER + SHIFT + B")

-- Logitech MX Keys examples:
-- o.bind("SUPER + SHIFT + S", nil, "omarchy-capture-screenshot")
-- o.bind("SUPER + H", nil, "voxtype record toggle")
-- o.bind("SUPER + PERIOD", nil, "omarchy-shell shell toggle omarchy.emojis")

-- Group toggle on SUPER+S instead of the default SUPER+G (replaces the
-- default scratchpad toggle).
hl.unbind("SUPER + G")
hl.unbind("SUPER + S")
o.bind("SUPER + S", "Toggle window grouping", hl.dsp.group.toggle())

-- SUPER+ALT+arrow joins the neighbor's group, or ejects if already grouped.
hl.unbind("SUPER + ALT + LEFT")
hl.unbind("SUPER + ALT + RIGHT")
hl.unbind("SUPER + ALT + UP")
hl.unbind("SUPER + ALT + DOWN")
o.bind("SUPER + ALT + LEFT", "Join group left / eject", "hypr-smart-group.sh l")
o.bind("SUPER + ALT + RIGHT", "Join group right / eject", "hypr-smart-group.sh r")
o.bind("SUPER + ALT + UP", "Join group up / eject", "hypr-smart-group.sh u")
o.bind("SUPER + ALT + DOWN", "Join group down / eject", "hypr-smart-group.sh d")

-- Surface Pen button sends these keys at random. Swallow them so apps (nvim, shells) never see them.
o.bind("SUPER + F19", "Pen button (ignored)", "true")
o.bind("CTRL + SUPER + F19", "Pen button (ignored)", "true")
o.bind("SUPER + F20", "Pen button (ignored)", "true")
o.bind("CTRL + SUPER + F20", "Pen button (ignored)", "true")

-- Dictation keys from before Alt + Space and Right Alt became the defaults.
-- Remove these lines to give the keys back to applications.
if o.dictation_installed and o.dictation_installed() then
  o.rebind("SUPER + CTRL + X", "Toggle dictation", "omarchy-dictation toggle")
  o.bind_hold("F9", "Start dictation (push-to-talk)", "omarchy-dictation start", "Stop dictation (push-to-talk)", "omarchy-dictation stop")
  -- Right Alt (AltGr) is used for typing, not as Omarchy's push-to-talk key.
  hl.unbind("ALT + Alt_R")
  hl.unbind("ISO_Level3_Shift")
end

-- ALT+F: toggle the focused column between full screen width and the layout's
-- default column width (scrolling:column_width, half the screen here). Unlike
-- "maximized" fullscreen the column stays tiled: neighbours scroll off-tape.
-- Stateless: "expanded" is read from the column's actual width, so it survives
-- config reloads and swapcol moves (the width lives in the column).
o.bind("ALT + F", "Toggle full-width column", function()
  local win = hl.get_active_window()
  local monitor = hl.get_active_monitor()
  if not win or not monitor then return end
  local expanded = win.size.x >= (monitor.width / monitor.scale) * 0.9
  local ok, default = pcall(hl.get_config, "scrolling:column_width")
  default = (ok and tonumber(default)) or 0.5
  hl.dispatch(hl.dsp.layout("colresize " .. (expanded and default or 1.0)))
end)

-- Swaps go through layoutmsg swapcol, not the generic "swapwindow" dispatcher:
-- swapcol swaps whole columns, so a window's width travels with it; swapwindow
-- would trade the columns' contents around and leave widths behind.
-- Focus/swap wrap around the ends of the strip. Windows are laid out on one
-- line (at.x is consistent across the strip, also off-screen), so "at the end"
-- means no tiled window lies further in that direction. Native focus/swap
-- can't be used to detect it: at the edge Hyprland moves focus back to a
-- neighbour instead of staying put.
local function strip_windows(active)
  local list = {}
  for _, w in ipairs(hl.get_windows()) do
    if w.workspace == active.workspace and not w.floating and w.mapped ~= false then
      list[#list + 1] = w
    end
  end
  return list
end

local function extreme(list, dir)
  local best
  for _, w in ipairs(list) do
    if not best
      or (dir == "r" and (w.at.x > best.at.x or (w.at.x == best.at.x and w.at.y < best.at.y)))
      or (dir == "l" and (w.at.x < best.at.x or (w.at.x == best.at.x and w.at.y < best.at.y))) then
      best = w
    end
  end
  return best
end

local function at_edge(active, list, dir)
  local e = extreme(list, dir)
  return e and ((dir == "r" and active.at.x >= e.at.x) or (dir == "l" and active.at.x <= e.at.x))
end

local function wrap_focus(dir)
  local active = hl.get_active_window()
  if not active then return end
  local list = strip_windows(active)
  if at_edge(active, list, dir) then
    local target = extreme(list, dir == "r" and "l" or "r")
    if target and target.address ~= active.address then
      hl.dispatch(hl.dsp.focus({ window = target }))
    end
    return
  end
  hl.dispatch(hl.dsp.focus({ direction = dir }))
end

local function wrap_swap(dir)
  hl.dispatch(hl.dsp.layout("swapcol " .. dir))
end

hl.unbind("SUPER + LEFT")
hl.unbind("SUPER + RIGHT")
hl.unbind("SUPER + SHIFT + LEFT")
hl.unbind("SUPER + SHIFT + RIGHT")
o.bind("SUPER + LEFT", "Focus left (wraps)", function() wrap_focus("l") end)
o.bind("SUPER + RIGHT", "Focus right (wraps)", function() wrap_focus("r") end)
o.bind("SUPER + SHIFT + LEFT", "Swap left (wraps)", function() wrap_swap("l") end)
o.bind("SUPER + SHIFT + RIGHT", "Swap right (wraps)", function() wrap_swap("r") end)

o.wrap_focus, o.wrap_swap = wrap_focus, wrap_swap

-- Omarchy's hl.get_monitor("u"/"d"/...) returns nil on this Hyprland, so
-- SUPER+SHIFT+CTRL+arrows did nothing. Pick the neighbour by monitor geometry.
local function move_window_to_monitor(dir)
  return function()
    local cur
    for _, m in ipairs(hl.get_monitors()) do
      if m.focused then cur = m end
    end
    if not cur then return end
    local function c(m) return m.x + m.width / m.scale / 2, m.y + m.height / m.scale / 2 end
    local cx, cy = c(cur)
    local best, best_d
    for _, m in ipairs(hl.get_monitors()) do
      if m ~= cur and m.name ~= cur.name then
        local mx, my = c(m)
        local d = ({ l = cx - mx, r = mx - cx, u = cy - my, d = my - cy })[dir]
        if d > 0 and (not best_d or d < best_d) then best, best_d = m, d end
      end
    end
    if best then hl.dispatch(hl.dsp.window.move({ monitor = best.name })) end
  end
end
for key, dir in pairs({ LEFT = "l", RIGHT = "r", UP = "u", DOWN = "d" }) do
  hl.unbind("SUPER + SHIFT + CTRL + " .. key)
  o.bind("SUPER + SHIFT + CTRL + " .. key, "Move window to " .. dir .. " monitor", move_window_to_monitor(dir))
end
