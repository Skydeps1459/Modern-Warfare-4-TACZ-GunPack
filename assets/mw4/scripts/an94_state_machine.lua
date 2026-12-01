-- 脚本的位置是 "{命名空间}:{路径}"，那么 require 的格式为 "{命名空间}_{路径}"
-- 注意！require 取得的内容不应该被修改，应仅调用
local default = require("mw4_default_state_machine")
local STATIC_TRACK_LINE = default.STATIC_TRACK_LINE
local GUN_KICK_TRACK_LINE = default.GUN_KICK_TRACK_LINE
local MAIN_TRACK = default.MAIN_TRACK
local main_track_states = default.main_track_states
local static_track_top = default.static_track_top

local function increment(obj)
    obj.value = obj.value + 1
    return obj.value - 1
end

-- 顺序：快慢机在前，瞄具/护木显隐在最后（index 最高，压住 switch_* 表演片段里烘的 scale=1）
local AN94_FIRE_MODE_TRACK = increment(static_track_top)
local AN94_SWITCH_MODE_TRACK = increment(static_track_top)
local AN94_SIGHT_TRACK = increment(static_track_top)
local AN94_AMMO_TRACK = increment(static_track_top)

local start_state = setmetatable({}, {__index = main_track_states.start})
local inspect_state = setmetatable({}, {__index = main_track_states.inspect})
local idle_state = setmetatable({}, {__index = main_track_states.idle})
local gun_kick_state = setmetatable({}, {__index = default.gun_kick_state})

-- 三段刺刀随机袋：一轮内不重复，且新一轮首个不与上轮末尾重复
local MELEE_ANIMATION_COUNT = 3

local function nextMeleeIndex(this)
    if this.an94_melee_bag == nil or #this.an94_melee_bag == 0 then
        this.an94_melee_bag = {}
        for index = 1, MELEE_ANIMATION_COUNT do
            table.insert(this.an94_melee_bag, index)
        end
        for index = #this.an94_melee_bag, 2, -1 do
            local swap = math.random(index)
            this.an94_melee_bag[index], this.an94_melee_bag[swap] =
                this.an94_melee_bag[swap], this.an94_melee_bag[index]
        end
        local bag = this.an94_melee_bag
        if #bag >= 2 and this.an94_last_melee == bag[#bag] then
            bag[#bag], bag[1] = bag[1], bag[#bag]
        end
    end
    local index = table.remove(this.an94_melee_bag)
    this.an94_last_melee = index
    return index
end

-- 检查当前是否还有弹药
local function isNoAmmo(context)
    return (not context:hasBulletInBarrel()) and (context:getAmmoCount() <= 0)
end

local function hasScope(context)
    if context.getAttachment == nil then
        return false
    end
    local id = context:getAttachment("SCOPE")
    return id ~= nil and id ~= "tacz:empty" and id ~= ""
end

local function applySightVisual(this, context, force)
    local has_scope = hasScope(context)
    if (not force) and this.an94_last_scope == has_scope then
        return
    end
    this.an94_last_scope = has_scope
    context:runAnimation(
        has_scope and "an94_sight_on" or "an94_sight_off",
        context:getTrack(STATIC_TRACK_LINE, AN94_SIGHT_TRACK),
        false,
        PLAY_ONCE_HOLD,
        0
    )
end

local function applyAmmoVisual(this, context, force)
    local has_ammo = context:getAmmoCount() > 0
    if (not force) and this.an94_last_has_ammo == has_ammo then
        return
    end
    this.an94_last_has_ammo = has_ammo
    context:runAnimation(
        has_ammo and "an94_ammo_full" or "an94_ammo_empty",
        context:getTrack(STATIC_TRACK_LINE, AN94_AMMO_TRACK),
        false,
        PLAY_ONCE_HOLD,
        0
    )
end

local base_track_state = setmetatable({}, {__index = default.base_track_state})

function base_track_state.entry(this, context)
    default.base_track_state.entry(this, context)
    applySightVisual(this, context, true)
    applyAmmoVisual(this, context, true)
end

function base_track_state.update(this, context)
    applySightVisual(this, context, false)
    applyAmmoVisual(this, context, false)
end

local function runReloadAnimation(context)
    local track = context:getTrack(STATIC_TRACK_LINE, MAIN_TRACK)
    local ext = context:getMagExtentLevel()
    if (isNoAmmo(context)) then
        if (ext == 0) then
            context:runAnimation("reload_empty", track, false, PLAY_ONCE_STOP, 0.2)
        elseif (ext == 1) then
            context:runAnimation("reload_empty_xmag1", track, false, PLAY_ONCE_STOP, 0.2)
        elseif (ext == 2) then
            context:runAnimation("reload_empty_xmag2", track, false, PLAY_ONCE_STOP, 0.2)
        elseif (ext == 3) then
            context:runAnimation("reload_empty_xmag2", track, false, PLAY_ONCE_STOP, 0.2)
        else
            context:runAnimation("reload_empty", track, false, PLAY_ONCE_STOP, 0.2)
        end
    else
        if (ext == 0) then
            context:runAnimation("reload_tactical", track, false, PLAY_ONCE_STOP, 0.2)
        elseif (ext == 1) then
            context:runAnimation("reload_tactical_xmag1", track, false, PLAY_ONCE_STOP, 0.2)
        elseif (ext == 2) then
            context:runAnimation("reload_tactical_xmag2", track, false, PLAY_ONCE_STOP, 0.2)
        elseif (ext == 3) then
            context:runAnimation("reload_tactical_xmag2", track, false, PLAY_ONCE_STOP, 0.2)
        else
            context:runAnimation("reload_tactical", track, false, PLAY_ONCE_STOP, 0.2)
        end
    end
end

local function runInspectAnimation(context)
    local track = context:getTrack(STATIC_TRACK_LINE, MAIN_TRACK)
    local ext = context:getMagExtentLevel()
    if (isNoAmmo(context)) then
        if (ext == 0) then
            context:runAnimation("inspect_empty", track, false, PLAY_ONCE_STOP, 0.2)
        elseif (ext == 1) then
            context:runAnimation("inspect_empty_xmag1", track, false, PLAY_ONCE_STOP, 0.2)
        elseif (ext == 2) then
            context:runAnimation("inspect_empty_xmag23", track, false, PLAY_ONCE_STOP, 0.2)
        elseif (ext == 3) then
            context:runAnimation("inspect_empty_xmag23", track, false, PLAY_ONCE_STOP, 0.2)
        else
            context:runAnimation("inspect_empty", track, false, PLAY_ONCE_STOP, 0.2)
        end
    else
        if (ext == 0) then
            context:runAnimation("inspect", track, false, PLAY_ONCE_STOP, 0.2)
        elseif (ext == 1) then
            context:runAnimation("inspect", track, false, PLAY_ONCE_STOP, 0.2)
        elseif (ext == 2) then
            context:runAnimation("inspect", track, false, PLAY_ONCE_STOP, 0.2)
        elseif (ext == 3) then
            context:runAnimation("inspect", track, false, PLAY_ONCE_STOP, 0.2)
        else
            context:runAnimation("inspect", track, false, PLAY_ONCE_STOP, 0.2)
        end
    end
end

function start_state.transition(this, context, input)
    local nextState = main_track_states.start.transition(this, context, input)
    if (input == INPUT_DRAW and isNoAmmo(context)) then
        context:runAnimation("draw", context:getTrack(STATIC_TRACK_LINE, MAIN_TRACK), false, PLAY_ONCE_STOP, 0)
    end
    return nextState
end

function idle_state.transition(this, context, input)
    if (input == INPUT_BAYONET_STOCK or input == INPUT_BAYONET_MUZZLE) then
        local index = nextMeleeIndex(this)
        context:runAnimation(
            "melee_bayonet_" .. tostring(index),
            context:getTrack(STATIC_TRACK_LINE, MAIN_TRACK),
            false,
            PLAY_ONCE_STOP,
            0.2
        )
        return this.main_track_states.idle
    end
    if (input == INPUT_RELOAD) then
        runReloadAnimation(context)
        return this.main_track_states.idle
    end
    if (input == INPUT_PUT_AWAY) then
        context:stopAnimation(context:getTrack(STATIC_TRACK_LINE, AN94_SWITCH_MODE_TRACK))
        if (isNoAmmo(context)) then
            local put_away_time = context:getPutAwayTime()
            local track = context:getTrack(STATIC_TRACK_LINE, MAIN_TRACK)
            context:runAnimation("put_away", track, false, PLAY_ONCE_HOLD, put_away_time * 0.75)
            context:setAnimationProgress(track, 1, true)
            context:adjustAnimationProgress(track, -put_away_time, false)
            this.main_track_states.final.isfinal = 1
            return this.main_track_states.final
        end
    end
    if (input == INPUT_INSPECT) then
        runInspectAnimation(context)
        return inspect_state
    end
    if (input == INPUT_BOLT) then
        return this.main_track_states.idle
    end
    return main_track_states.idle.transition(this, context, input)
end

function inspect_state.transition(this, context, input)
    if (input == INPUT_FIRE_SELECT) then
        context:stopAnimation(context:getTrack(STATIC_TRACK_LINE, MAIN_TRACK))
        return this.main_track_states.idle
    end
    return main_track_states.inspect.transition(this, context, input)
end

-- 双发高速点射：全自动与点射模式均按「第 1 发双次拉栓 → 第 2 发不动 bolt → 第 3 发+普通 shoot」
function gun_kick_state.transition(this, context, input)
    if (input == INPUT_SHOOT) then
        local track = context:findIdleTrack(GUN_KICK_TRACK_LINE, false)
        local fm = context:getFireMode()
        local now = context:getCurrentTimestamp()
        local last = context:getLastShootTimestamp()
        if (fm == AUTO) then
            local interval = context:getShootInterval()
            if interval <= 0 then
                interval = 92
            end
            if last < 0 or (now - last) >= interval + 100 then
                this.an94_auto_burst_count = 1
                if interval > 33 then
                    context:adjustClientShootInterval(33 - interval)
                end
            else
                this.an94_auto_burst_count = this.an94_auto_burst_count + 1
            end

            if this.an94_auto_burst_count == 1 then
                context:runAnimation("shoot_hyperburst_1", track, true, PLAY_ONCE_STOP, 0)
            elseif this.an94_auto_burst_count == 2 then
                context:runAnimation("shoot_hyperburst_2", track, true, PLAY_ONCE_STOP, 0)
            else
                context:runAnimation("shoot", track, true, PLAY_ONCE_STOP, 0)
            end
        elseif (fm == BURST) then
            -- 点射两发间隔约 33 ms，组间间隔 120 ms；<80 ms 视为同组第 2 发（不动 bolt）
            if last < 0 or (now - last) >= 80 then
                this.an94_auto_burst_count = 1
                context:runAnimation("shoot_hyperburst_1", track, true, PLAY_ONCE_STOP, 0)
            else
                this.an94_auto_burst_count = 2
                context:runAnimation("shoot_hyperburst_2", track, true, PLAY_ONCE_STOP, 0)
            end
        else
            this.an94_auto_burst_count = 0
            context:runAnimation("shoot", track, true, PLAY_ONCE_STOP, 0)
        end
    end
    return nil
end

-- 快慢机三态（auto / burst / semi）
local fire_mode_states = {
    auto = {},
    burst = {},
    semi = {},
    draw = {}
}

local function runFireModeStatic(modeName, context)
    context:runAnimation(
        modeName,
        context:getTrack(STATIC_TRACK_LINE, AN94_FIRE_MODE_TRACK),
        true,
        PLAY_ONCE_HOLD,
        0
    )
end

local function handleSwitchCancel(context, input)
    if input == INPUT_SHOOT or input == INPUT_RELOAD or input == INPUT_INSPECT then
        context:stopAnimation(context:getTrack(STATIC_TRACK_LINE, AN94_SWITCH_MODE_TRACK))
    end
end

function fire_mode_states.draw.update(this, context)
    context:trigger(this.INPUT_MODE_DRAW)
end

function fire_mode_states.draw.transition(this, context, input)
    if input ~= this.INPUT_MODE_DRAW then
        return nil
    end
    local fm = context:getFireMode()
    if fm == AUTO then
        runFireModeStatic("static_auto", context)
        return fire_mode_states.auto
    elseif fm == BURST then
        runFireModeStatic("static_burst", context)
        return fire_mode_states.burst
    elseif fm == SEMI then
        runFireModeStatic("static_semi", context)
        return fire_mode_states.semi
    end
end

function fire_mode_states.auto.update(this, context)
    local track = context:getTrack(STATIC_TRACK_LINE, AN94_FIRE_MODE_TRACK)
    if context:isHolding(track) then
        runFireModeStatic("static_auto", context)
    end
    local fm = context:getFireMode()
    if fm == BURST then
        runFireModeStatic("static_burst", context)
        if context:isStopped(context:getTrack(STATIC_TRACK_LINE, MAIN_TRACK)) then
            context:trigger(this.INPUT_MODE_BURST)
        end
    elseif fm == SEMI then
        runFireModeStatic("static_semi", context)
        if context:isStopped(context:getTrack(STATIC_TRACK_LINE, MAIN_TRACK)) then
            context:trigger(this.INPUT_MODE_SEMI)
        end
    end
end

function fire_mode_states.auto.transition(this, context, input)
    if input == this.INPUT_MODE_BURST then
        local switchTrack = context:getTrack(STATIC_TRACK_LINE, AN94_SWITCH_MODE_TRACK)
        if context:isStopped(switchTrack) then
            context:runAnimation("switch_burst", switchTrack, false, PLAY_ONCE_STOP, 0)
            return fire_mode_states.burst
        end
        return nil
    elseif input == this.INPUT_MODE_SEMI then
        local switchTrack = context:getTrack(STATIC_TRACK_LINE, AN94_SWITCH_MODE_TRACK)
        if context:isStopped(switchTrack) then
            context:runAnimation("switch_semi", switchTrack, false, PLAY_ONCE_STOP, 0)
            return fire_mode_states.semi
        end
        return nil
    end
    handleSwitchCancel(context, input)
end

function fire_mode_states.burst.update(this, context)
    local track = context:getTrack(STATIC_TRACK_LINE, AN94_FIRE_MODE_TRACK)
    if context:isHolding(track) then
        runFireModeStatic("static_burst", context)
    end
    local fm = context:getFireMode()
    if fm == SEMI then
        runFireModeStatic("static_semi", context)
        if context:isStopped(context:getTrack(STATIC_TRACK_LINE, MAIN_TRACK)) then
            context:trigger(this.INPUT_MODE_SEMI)
        end
    elseif fm == AUTO then
        runFireModeStatic("static_auto", context)
        if context:isStopped(context:getTrack(STATIC_TRACK_LINE, MAIN_TRACK)) then
            context:trigger(this.INPUT_MODE_AUTO)
        end
    end
end

function fire_mode_states.burst.transition(this, context, input)
    if input == this.INPUT_MODE_SEMI then
        local switchTrack = context:getTrack(STATIC_TRACK_LINE, AN94_SWITCH_MODE_TRACK)
        if context:isStopped(switchTrack) then
            context:runAnimation("switch_semi", switchTrack, false, PLAY_ONCE_STOP, 0)
            return fire_mode_states.semi
        end
        return nil
    elseif input == this.INPUT_MODE_AUTO then
        local switchTrack = context:getTrack(STATIC_TRACK_LINE, AN94_SWITCH_MODE_TRACK)
        if context:isStopped(switchTrack) then
            context:runAnimation("switch_auto", switchTrack, false, PLAY_ONCE_STOP, 0)
            return fire_mode_states.auto
        end
        return nil
    end
    handleSwitchCancel(context, input)
end

function fire_mode_states.semi.update(this, context)
    local track = context:getTrack(STATIC_TRACK_LINE, AN94_FIRE_MODE_TRACK)
    if context:isHolding(track) then
        runFireModeStatic("static_semi", context)
    end
    local fm = context:getFireMode()
    if fm == AUTO then
        runFireModeStatic("static_auto", context)
        if context:isStopped(context:getTrack(STATIC_TRACK_LINE, MAIN_TRACK)) then
            context:trigger(this.INPUT_MODE_AUTO)
        end
    elseif fm == BURST then
        runFireModeStatic("static_burst", context)
        if context:isStopped(context:getTrack(STATIC_TRACK_LINE, MAIN_TRACK)) then
            context:trigger(this.INPUT_MODE_BURST)
        end
    end
end

function fire_mode_states.semi.transition(this, context, input)
    if input == this.INPUT_MODE_AUTO then
        local switchTrack = context:getTrack(STATIC_TRACK_LINE, AN94_SWITCH_MODE_TRACK)
        if context:isStopped(switchTrack) then
            context:runAnimation("switch_auto", switchTrack, false, PLAY_ONCE_STOP, 0)
            return fire_mode_states.auto
        end
        return nil
    elseif input == this.INPUT_MODE_BURST then
        local switchTrack = context:getTrack(STATIC_TRACK_LINE, AN94_SWITCH_MODE_TRACK)
        if context:isStopped(switchTrack) then
            context:runAnimation("switch_burst", switchTrack, false, PLAY_ONCE_STOP, 0)
            return fire_mode_states.burst
        end
        return nil
    end
    handleSwitchCancel(context, input)
end

local M = setmetatable({
    base_track_state = base_track_state,
    gun_kick_state = gun_kick_state,
    main_track_states = setmetatable({
        start = start_state,
        idle = idle_state,
        inspect = inspect_state
    }, {__index = main_track_states}),
    AN94_FIRE_MODE_TRACK = AN94_FIRE_MODE_TRACK,
    AN94_SWITCH_MODE_TRACK = AN94_SWITCH_MODE_TRACK,
    AN94_SIGHT_TRACK = AN94_SIGHT_TRACK,
    AN94_AMMO_TRACK = AN94_AMMO_TRACK,
    INPUT_MODE_AUTO = "an94_input_mode_auto",
    INPUT_MODE_BURST = "an94_input_mode_burst",
    INPUT_MODE_SEMI = "an94_input_mode_semi",
    INPUT_MODE_DRAW = "an94_input_mode_draw",
    an94_fire_mode_states = fire_mode_states
}, {__index = default})

function M:initialize(context)
    default.initialize(self, context)
    self.an94_melee_bag = {}
    self.an94_last_melee = -1
    self.an94_last_scope = nil
    self.an94_last_has_ammo = nil
    self.an94_auto_burst_count = 0
end

function M:states()
    return {
        self.base_track_state,
        self.bolt_caught_states.normal,
        self.over_heat_states.normal,
        self.main_track_states.start,
        self.gun_kick_state,
        self.movement_track_states.idle,
        self.ADS_states.normal,
        self.slide_states.normal,
        self.an94_fire_mode_states.draw
    }
end

return M
