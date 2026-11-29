-- M15 MOD 0 状态机（2026-11-29 第2版）
-- 覆写点：换弹/检视按扩容等级分流、近战三段洗牌、快慢机、瞄具显隐、空仓不开火动画。
-- 扩容等级一律用官方口径 `context:getMagExtentLevel()` 精确对号
--   （官方 mcx_spear_lt_state_machine.lua 写法；范围比较会误命中非官方壳的脏值）。
local default = require("mw4_default_state_machine")
local STATIC_TRACK_LINE = default.STATIC_TRACK_LINE
local MAIN_TRACK = default.MAIN_TRACK
local BOLT_CAUGHT_TRACK = default.BOLT_CAUGHT_TRACK
local main_track_states = default.main_track_states
local static_track_top = default.static_track_top

local function increment(obj)
    obj.value = obj.value + 1
    return obj.value - 1
end

-- 放在默认静态轨道之后，避免覆盖 static_idle / bolt_caught。
-- ⚠️ 顺序有意义：静态轨道按 index 低→高写入，**后者覆盖前者**。
--    switch_auto/switch_semi 这类整枪表演片段里烘了 tag_sight_* 的 scale=1，
--    如果瞄具轨道排在它们之前，快慢机动画一播就把显隐规则顶掉（用户报过）。
--    所以瞄具轨道必须最后分配 = index 最高 = 始终赢。
local M15_FIRE_MODE_TRACK = increment(static_track_top)
local M15_SWITCH_MODE_TRACK = increment(static_track_top)
local M15_SIGHT_TRACK = increment(static_track_top)
-- 弹体显隐轨道必须排在最后：所有片段都把 bullet_in_mag* 烘成 scale=1，
-- 只有 index 最高的轨道才能把这些值压住（按 getAmmoCount() 切空仓/有弹两态）
local M15_AMMO_TRACK = increment(static_track_top)

local idle_state = setmetatable({}, {__index = main_track_states.idle})
local inspect_state = setmetatable({}, {__index = main_track_states.inspect})

-- 三段刺刀随机袋：一轮内不重复，且新一轮首个不与上轮末尾重复（同 HK437 / HKG28）
local MELEE_ANIMATION_COUNT = 3

local function nextMeleeIndex(this)
    if this.m15_melee_bag == nil or #this.m15_melee_bag == 0 then
        this.m15_melee_bag = {}
        for index = 1, MELEE_ANIMATION_COUNT do
            table.insert(this.m15_melee_bag, index)
        end
        for index = #this.m15_melee_bag, 2, -1 do
            local swap = math.random(index)
            this.m15_melee_bag[index], this.m15_melee_bag[swap] =
                this.m15_melee_bag[swap], this.m15_melee_bag[index]
        end
        local bag = this.m15_melee_bag
        if #bag >= 2 and this.m15_last_melee == bag[#bag] then
            bag[#bag], bag[1] = bag[1], bag[#bag]
        end
    end
    local index = table.remove(this.m15_melee_bag)
    this.m15_last_melee = index
    return index
end

local function isNoAmmo(context)
    return (not context:hasBulletInBarrel()) and (context:getAmmoCount() <= 0)
end

-- 扩容后缀：ext == 3 → xmag3；ext == 1/2 → xmag12；其它 → 标准（官方 else 兜底）
local function extSuffix(ext)
    if ext == 3 then
        return "_xmag3"
    elseif ext == 1 or ext == 2 then
        return "_xmag12"
    end
    return ""
end

local function runReloadAnimation(context)
    local track = context:getTrack(STATIC_TRACK_LINE, MAIN_TRACK)
    local ext = context:getMagExtentLevel()
    local suffix = extSuffix(ext)
    local prefix = isNoAmmo(context) and "reload_empty" or "reload_tactical"
    context:runAnimation(prefix .. suffix, track, false, PLAY_ONCE_STOP, 0.2)
end

local function runInspectAnimation(context)
    local track = context:getTrack(STATIC_TRACK_LINE, MAIN_TRACK)
    local ext = context:getMagExtentLevel()
    local suffix = extSuffix(ext)
    local prefix = isNoAmmo(context) and "inspect_empty" or "inspect"
    context:runAnimation(prefix .. suffix, track, false, PLAY_ONCE_STOP, 0.2)
end

-- 瞄具显隐：装了 scope 就显示折叠状态机瞄（tag_sight_off*），没装就显示立起的机瞄。
-- 两套网格在 geo 里都是 scale=1，不切换就会两套同时可见。
--
-- ⚠️ 两个坑，缺一个都会让判据失效：
--   1) `AttachmentType` 是 java 枚举，常量名**全大写**（SCOPE/MUZZLE/...）。传 "scope" 会抛
--      IllegalArgumentException，被 getAttachment 兜成空 id ⇒ 永远判成"没装"。
--   2) 空槽时 getAttachment 返回字符串 **"tacz:empty"**（DefaultAssets.EMPTY_ATTACHMENT_ID），
--      不是 "" 也不是 nil。
local EMPTY_ATTACHMENT_IDS = {
    ["tacz:empty"] = true,
    ["empty"] = true,
    [""] = true
}

local function getAttachmentId(context, attachmentType)
    if context.getAttachment == nil then
        return nil
    end
    local ok, id = pcall(function()
        return context:getAttachment(attachmentType)
    end)
    if not ok or id == nil then
        return nil
    end
    return tostring(id)
end

local function hasScope(context)
    -- 大写为主；兼容以后某个版本改成小写
    local types = {"SCOPE", "scope"}
    for index = 1, #types do
        local id = getAttachmentId(context, types[index])
        if id ~= nil and not EMPTY_ATTACHMENT_IDS[id] then
            return true
        end
    end
    return false
end

local function applySightVisual(this, context, force)
    local visible = hasScope(context)
    if (not force) and this.m15_last_scope == visible then
        return
    end
    this.m15_last_scope = visible
    context:runAnimation(
        visible and "m15_sight_off" or "m15_sight_on",
        context:getTrack(STATIC_TRACK_LINE, M15_SIGHT_TRACK),
        false,
        PLAY_ONCE_HOLD,
        0
    )
end

-- 弹匣内弹体：引擎只按 ammo>0 控 `bullet_in_mag`，扩容 1/2/3 级的弹体没人管 ⇒ 这里统一接管
local function applyAmmoVisual(this, context, force)
    local hasAmmo = context:getAmmoCount() > 0
    if (not force) and this.m15_last_has_ammo == hasAmmo then
        return
    end
    this.m15_last_has_ammo = hasAmmo
    context:runAnimation(
        hasAmmo and "m15_ammo_full" or "m15_ammo_empty",
        context:getTrack(STATIC_TRACK_LINE, M15_AMMO_TRACK),
        false,
        PLAY_ONCE_HOLD,
        0
    )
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
    if (input == INPUT_INSPECT) then
        runInspectAnimation(context)
        return inspect_state
    end
    -- 本枪没有 `bolt` 片段。而 AnimationController.runAnimation 对缺失原型是
    -- **先清空该轨道再 return**（animationQueue.set(track, null) → run() 里 prototype==null 直接返回），
    -- 所以 TACZ 在空仓时每 tick 自动发的 INPUT_BOLT 会把正在播的换弹/检视动画从主轨道上抹掉，
    -- 表现就是「空仓换弹到一半，栓一动，换弹动作被顶掉/枪身跳一下」。
    -- 直接吞掉这个输入；栓的复位由换弹片段自身的 bolt_carrier 轨道负责。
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

-- 基础轨道：默认播 static_idle，这里再挂一条瞄具显隐轨道（每帧比对，状态没变就跳过）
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

-- 空仓且已进空挂姿态时，屏蔽射击动画：否则枪机明明挂在后面，还会再播一遍开火动作
local gun_kick_state = setmetatable({}, {__index = default.gun_kick_state})

function gun_kick_state.transition(this, context, input)
    if (input == INPUT_SHOOT)
        and isNoAmmo(context)
        and context:isHolding(context:getTrack(STATIC_TRACK_LINE, BOLT_CAUGHT_TRACK)) then
        return nil
    end
    return default.gun_kick_state.transition(this, context, input)
end

-- 快慢机：静态姿态独立占一条轨道（所有普通动画都不能写这根骨，否则起止会覆盖回零位）
local fire_mode_states = {
    semi = {},
    auto = {},
    draw = {}
}

function fire_mode_states.draw.update(this, context)
    context:trigger(this.INPUT_MODE_DRAW)
end

function fire_mode_states.draw.transition(this, context, input)
    if input ~= this.INPUT_MODE_DRAW then
        return nil
    end
    if context:getFireMode() == SEMI then
        context:runAnimation(
            "static_semi",
            context:getTrack(STATIC_TRACK_LINE, M15_FIRE_MODE_TRACK),
            true,
            PLAY_ONCE_HOLD,
            0
        )
        return fire_mode_states.semi
    elseif context:getFireMode() == AUTO then
        context:runAnimation(
            "static_auto",
            context:getTrack(STATIC_TRACK_LINE, M15_FIRE_MODE_TRACK),
            true,
            PLAY_ONCE_HOLD,
            0
        )
        return fire_mode_states.auto
    end
end

function fire_mode_states.semi.update(this, context)
    local track = context:getTrack(STATIC_TRACK_LINE, M15_FIRE_MODE_TRACK)
    if context:isHolding(track) then
        context:runAnimation("static_semi", track, true, PLAY_ONCE_HOLD, 0)
    end
    if context:getFireMode() == AUTO then
        context:runAnimation("static_auto", track, true, PLAY_ONCE_HOLD, 0)
        if context:isStopped(context:getTrack(STATIC_TRACK_LINE, MAIN_TRACK)) then
            context:trigger(this.INPUT_MODE_AUTO)
        end
    end
end

function fire_mode_states.semi.transition(this, context, input)
    if input == this.INPUT_MODE_AUTO then
        local switchTrack = context:getTrack(STATIC_TRACK_LINE, M15_SWITCH_MODE_TRACK)
        if not context:isStopped(switchTrack) then
            return nil
        end
        context:runAnimation("switch_auto", switchTrack, false, PLAY_ONCE_STOP, 0)
        return fire_mode_states.auto
    end
    if input == INPUT_SHOOT or input == INPUT_RELOAD or input == INPUT_INSPECT then
        context:stopAnimation(context:getTrack(STATIC_TRACK_LINE, M15_SWITCH_MODE_TRACK))
    end
end

function fire_mode_states.auto.update(this, context)
    local track = context:getTrack(STATIC_TRACK_LINE, M15_FIRE_MODE_TRACK)
    if context:isHolding(track) then
        context:runAnimation("static_auto", track, true, PLAY_ONCE_HOLD, 0)
    end
    if context:getFireMode() == SEMI then
        context:runAnimation("static_semi", track, true, PLAY_ONCE_HOLD, 0)
        if context:isStopped(context:getTrack(STATIC_TRACK_LINE, MAIN_TRACK)) then
            context:trigger(this.INPUT_MODE_SEMI)
        end
    end
end

function fire_mode_states.auto.transition(this, context, input)
    if input == this.INPUT_MODE_SEMI then
        local switchTrack = context:getTrack(STATIC_TRACK_LINE, M15_SWITCH_MODE_TRACK)
        if not context:isStopped(switchTrack) then
            return nil
        end
        context:runAnimation("switch_semi", switchTrack, false, PLAY_ONCE_STOP, 0)
        return fire_mode_states.semi
    end
    if input == INPUT_SHOOT or input == INPUT_RELOAD or input == INPUT_INSPECT then
        context:stopAnimation(context:getTrack(STATIC_TRACK_LINE, M15_SWITCH_MODE_TRACK))
    end
end

local M = setmetatable({
    main_track_states = setmetatable({
        idle = idle_state,
        inspect = inspect_state
    }, {__index = main_track_states}),
    ADS_states = setmetatable({}, {__index = default.ADS_states}),
    base_track_state = base_track_state,
    gun_kick_state = gun_kick_state,
    M15_SIGHT_TRACK = M15_SIGHT_TRACK,
    M15_AMMO_TRACK = M15_AMMO_TRACK,
    M15_FIRE_MODE_TRACK = M15_FIRE_MODE_TRACK,
    M15_SWITCH_MODE_TRACK = M15_SWITCH_MODE_TRACK,
    INPUT_MODE_SEMI = "m15_input_mode_semi",
    INPUT_MODE_AUTO = "m15_input_mode_auto",
    INPUT_MODE_DRAW = "m15_input_mode_draw",
    m15_fire_mode_states = fire_mode_states,
    MAIN_TRACK = default.MAIN_TRACK
}, {__index = default})

function M:initialize(context)
    default.initialize(self, context)
    self.m15_melee_bag = {}
    self.m15_last_melee = -1
    self.m15_last_scope = nil
    self.m15_last_has_ammo = nil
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
        self.m15_fire_mode_states.draw
    }
end

return M
