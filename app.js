const presetMessages = [
    "好好爱自己",
    "顺顺利利",
    "别熬夜",
    "多喝水哦~",
    "好好吃饭",
    "我想你了",
    "天冷了多穿衣服",
    "保持好心情"
];

const basePalette = [
    "#ff7aa2",
    "#7cbcff",
    "#8ee0a1",
    "#ffcf70",
    "#c799ff",
    "#ff9d76",
    "#93d6ff",
    "#ffd4e4"
];

const shapeOptions = [
    { id: "heart", label: "爱心", desc: "经典心形" },
    { id: "star", label: "五角星", desc: "星芒轮廓" },
    { id: "flower", label: "花朵", desc: "花瓣轮廓" },
    { id: "tree", label: "圣诞树", desc: "层叠树形" },
    { id: "doubleOrbit", label: "双环", desc: "反向同心轨道" }
];

const motionOptions = [
    { id: "trace", label: "沿线流动", desc: "顺着图形循环" },
    { id: "pulse", label: "脉冲呼吸", desc: "整体轻微起伏" },
    { id: "ribbon", label: "丝带摆动", desc: "沿边缘偏移" },
    { id: "drift", label: "漂浮漫游", desc: "更自由的漂移" }
];

const colorModeOptions = [
    { id: "fixed", label: "固定颜色", desc: "保留标签原色" },
    { id: "syncRandom", label: "同步随机", desc: "所有标签同色波动" },
    { id: "perTagRandom", label: "独立随机", desc: "每个标签独立变色" }
];

const tagShapeOptions = [
    { id: "roundedRect", label: "圆角矩形" },
    { id: "circle", label: "圆形" },
    { id: "triangle", label: "三角形" },
    { id: "heart", label: "心形" },
    { id: "star", label: "五角星" }
];

let nextTagId = 1;

function createTag(text = "", color = basePalette[0], opacity = 0.86, shape = "roundedRect", radius = 0.5, labelScale = 1) {
    const tag = { id: nextTagId, text, color, opacity, shape, radius, labelScale };
    nextTagId += 1;
    return tag;
}

const presetTemplates = presetMessages.map((message, index) => ({
    id: `preset-${index + 1}`,
    text: message,
    color: basePalette[index % basePalette.length],
    opacity: 0.84,
    shape: "roundedRect",
    radius: 0.5,
    labelScale: 1
}));

const state = {
    screen: "landing",
    shape: "heart",
    motion: "trace",
    colorMode: "fixed",
    density: 72,
    patternScale: 2.8,
    tagScale: 0.42,
    speed: 0.72,
    previewZoom: 1.45,
    builderVisible: false,
    editorTarget: { type: "draft", id: null },
    libraryTags: [],
    activeTagIds: []
};

const solarState = {
    baseAxisRotation: 0,
    dragAxisRotation: 0,
    dragging: false,
    lastX: 0
};

const starfield = Array.from({ length: 340 }, (_, index) => ({
    x: (Math.sin(index * 91.371) * 0.5) + 0.5,
    y: (Math.cos(index * 57.173) * 0.5) + 0.5,
    size: 0.46 + (index % 5) * 0.38,
    alpha: 0.12 + (index % 7) * 0.07,
    phase: index * 0.61
}));

const solarCanvas = document.getElementById("solarCanvas");
const solarContext = solarCanvas.getContext("2d");
const artCanvas = document.getElementById("artCanvas");
const artContext = artCanvas.getContext("2d");
const startButton = document.getElementById("startButton");
const backToLanding = document.getElementById("backToLanding");
const openLoveLab = document.getElementById("openLoveLab");
const backToDashboard = document.getElementById("backToDashboard");
const saveArtwork = document.getElementById("saveArtwork");
const downloadHtml = document.getElementById("downloadHtml");
const undoTag = document.getElementById("undoTag");
const clearTags = document.getElementById("clearTags");
const openTagBuilder = document.getElementById("openTagBuilder");
const tagBuilderPanel = document.getElementById("tagBuilderPanel");
const previewFrame = document.getElementById("previewFrame");
const shapeOptionsHost = document.getElementById("shapeOptions");
const motionOptionsHost = document.getElementById("motionOptions");
const colorModeOptionsHost = document.getElementById("colorModeOptions");
const presetTextList = document.getElementById("presetTextList");
const tagEditorList = document.getElementById("tagEditorList");
const densityRange = document.getElementById("densityRange");
const patternScaleRange = document.getElementById("patternScaleRange");
const tagScaleRange = document.getElementById("tagScaleRange");
const speedRange = document.getElementById("speedRange");
const densityValue = document.getElementById("densityValue");
const patternScaleValue = document.getElementById("patternScaleValue");
const tagScaleValue = document.getElementById("tagScaleValue");
const speedValue = document.getElementById("speedValue");
const zoomValue = document.getElementById("zoomValue");
const customTextInput = document.getElementById("customTextInput");
const customColorInput = document.getElementById("customColorInput");
const customOpacityRange = document.getElementById("customOpacityRange");
const customOpacityValue = document.getElementById("customOpacityValue");
const tagSizeRange = document.getElementById("tagSizeRange");
const tagSizeValue = document.getElementById("tagSizeValue");
const addCustomTag = document.getElementById("addCustomTag");
const tagPreviewCanvas = document.getElementById("tagPreviewCanvas");
const tagPreviewContext = tagPreviewCanvas.getContext("2d");
const tagShapeOptionsHost = document.getElementById("tagShapeOptions");
const tagRadiusRange = document.getElementById("tagRadiusRange");
const tagRadiusValue = document.getElementById("tagRadiusValue");
const tagRadiusGroup = document.getElementById("tagRadiusGroup");

let animationStart = performance.now();
let draftTag = createTag("", "#ff6f91", 0.85, "roundedRect", 0.5, 1);
const screenNames = ["landing", "dashboard", "editor"];

function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}

function normalizeScreen(screen) {
    return screenNames.includes(screen) ? screen : "landing";
}

function refreshEditorCollections() {
    createPresetPills();
    renderTagEditor();
    renderControls();
}

function refreshEditorLive() {
    const tag = getEditorTag();
    refreshEditorCollections();
    syncRangeLabels();
    if (tag) {
        renderEditorPreview(tag);
    }
}

function getDefaultDraftTag() {
    return createTag("", "#ff6f91", 0.85, "roundedRect", 0.5, 1);
}

function resetDraftTag() {
    draftTag = getDefaultDraftTag();
}

function shapeSupportsRadius(shape) {
    return shape === "roundedRect";
}

function setScreen(nextScreen, pushHistory = true) {
    const screen = normalizeScreen(nextScreen);
    const previousScreen = state.screen;
    state.screen = screen;
    document.body.dataset.screen = screen;

    if (!pushHistory) {
        return;
    }

    const currentHistoryScreen = normalizeScreen(window.history.state?.screen);
    if (previousScreen === screen) {
        if (currentHistoryScreen !== screen) {
            window.history.replaceState({ screen }, "", window.location.href);
        }
        return;
    }

    window.history.pushState({ screen }, "", window.location.href);
}

function setBuilderVisible(visible) {
    state.builderVisible = visible;
    tagBuilderPanel.classList.toggle("is-hidden", !visible);
    openTagBuilder.classList.toggle("is-selected", visible && state.editorTarget.type === "draft");
}

function getPresetById(presetId) {
    return presetTemplates.find((tag) => tag.id === presetId) || null;
}

function getEditorTag() {
    if (state.editorTarget.type === "preset") {
        return getPresetById(state.editorTarget.id);
    }
    if (state.editorTarget.type === "library") {
        return getTagById(state.editorTarget.id);
    }
    return draftTag;
}

function setEditorTarget(type, id = null) {
    if (type === "preset" && !getPresetById(id)) {
        state.editorTarget = { type: "draft", id: null };
    } else if (type === "library" && !getTagById(id)) {
        state.editorTarget = { type: "draft", id: null };
    } else {
        state.editorTarget = { type, id };
    }
    setBuilderVisible(true);
    syncBuilderFields();
}

function syncBuilderFields() {
    const tag = getEditorTag();
    if (!tag) {
        return;
    }
    customTextInput.value = tag.text;
    customColorInput.value = tag.color;
    customOpacityRange.value = String(tag.opacity);
    tagRadiusRange.value = String(tag.radius ?? 0.5);
    tagSizeRange.value = String(tag.labelScale ?? 1);
    addCustomTag.textContent = state.editorTarget.type === "library" ? "更新标签" : "加入标签库";
    refreshEditorLive();
}

function renderEditorPreview(tag) {
    resizeCanvas(tagPreviewCanvas);
    const width = tagPreviewCanvas.width;
    const height = tagPreviewCanvas.height;
    tagPreviewContext.clearRect(0, 0, width, height);
    const labelTag = {
        ...tag,
        text: tag.text.trim() || "预览标签"
    };
    drawLabelToContext(tagPreviewContext, width / 2, height / 2, labelTag, Math.min(26, Math.max(18, width * 0.055)), 0, 0, 1, true);
}

function getTagById(tagId) {
    return state.libraryTags.find((tag) => tag.id === tagId) || null;
}

function findLibraryTagByText(text, excludeId = null) {
    const normalized = text.trim();
    if (!normalized) {
        return null;
    }
    return state.libraryTags.find((tag) => tag.id !== excludeId && tag.text.trim() === normalized) || null;
}

function flashDuplicateTag(tagId) {
    const node = tagEditorList.querySelector(`[data-tag-id="${tagId}"]`);
    if (!node) {
        return;
    }
    node.classList.remove("duplicate-flash");
    void node.offsetWidth;
    node.classList.add("duplicate-flash");
}

function getActiveTags() {
    return state.activeTagIds.map((tagId) => getTagById(tagId)).filter(Boolean);
}

function getTagLabel(tag) {
    return tag.text.trim() || "空白";
}

function addTagToLibrary(sourceTag, options = {}) {
    const {
        returnDuplicate = false,
        selectDuplicate = true
    } = options;
    const duplicate = findLibraryTagByText(sourceTag.text);
    if (duplicate) {
        if (selectDuplicate) {
            setEditorTarget("library", duplicate.id);
        } else {
            renderTagEditor();
        }
        requestAnimationFrame(() => flashDuplicateTag(duplicate.id));
        return returnDuplicate ? duplicate : null;
    }

    const tag = createTag(
        sourceTag.text,
        sourceTag.color,
        sourceTag.opacity,
        sourceTag.shape ?? "roundedRect",
        sourceTag.radius ?? 0.5,
        sourceTag.labelScale ?? 1
    );
    state.libraryTags.push(tag);
    refreshEditorCollections();
    return tag;
}

function addTagToPreview(tagId) {
    const tag = getTagById(tagId);
    if (tag) {
        state.activeTagIds.push(tagId);
        return tag;
    }
    return null;
}

function undoLastTagPlacement() {
    state.activeTagIds.pop();
}

function clearPreviewTags() {
    state.activeTagIds = [];
}

function hslToHex(hue, saturation, lightness) {
    const s = saturation / 100;
    const l = lightness / 100;
    const chroma = (1 - Math.abs((2 * l) - 1)) * s;
    const huePrime = hue / 60;
    const x = chroma * (1 - Math.abs((huePrime % 2) - 1));
    let red = 0;
    let green = 0;
    let blue = 0;

    if (huePrime >= 0 && huePrime < 1) {
        red = chroma;
        green = x;
    } else if (huePrime < 2) {
        red = x;
        green = chroma;
    } else if (huePrime < 3) {
        green = chroma;
        blue = x;
    } else if (huePrime < 4) {
        green = x;
        blue = chroma;
    } else if (huePrime < 5) {
        red = x;
        blue = chroma;
    } else {
        red = chroma;
        blue = x;
    }

    const match = l - (chroma / 2);
    const toHex = (value) => Math.round((value + match) * 255).toString(16).padStart(2, "0");
    return `#${toHex(red)}${toHex(green)}${toHex(blue)}`;
}

function getAnimatedColor(index, time) {
    const hueBase = (time * 62) % 360;
    if (state.colorMode === "syncRandom") {
        return hslToHex(hueBase, 82, 68);
    }
    return hslToHex((hueBase + (index * 37)) % 360, 82, 68);
}

function getRenderedTag(tag, index, time, forceFixed = false) {
    if (forceFixed || state.colorMode === "fixed") {
        return { color: tag.color, opacity: tag.opacity, text: tag.text };
    }
    return {
        color: getAnimatedColor(index, time),
        opacity: tag.opacity,
        text: tag.text
    };
}

function renderChoiceGroup(host, options, activeId, onSelect) {
    host.innerHTML = "";
    options.forEach((option) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `choice-chip${activeId === option.id ? " active" : ""}`;
        button.innerHTML = `${option.label}<span>${option.desc}</span>`;
        button.addEventListener("click", () => onSelect(option.id));
        host.appendChild(button);
    });
}

function renderControls() {
    renderChoiceGroup(shapeOptionsHost, shapeOptions, state.shape, (shapeId) => {
        state.shape = shapeId;
        renderControls();
    });

    renderChoiceGroup(motionOptionsHost, motionOptions, state.motion, (motionId) => {
        state.motion = motionId;
        renderControls();
    });

    renderChoiceGroup(colorModeOptionsHost, colorModeOptions, state.colorMode, (modeId) => {
        state.colorMode = modeId;
        renderControls();
    });

    const editorTag = getEditorTag();
    tagRadiusGroup.classList.toggle("is-hidden", !shapeSupportsRadius(editorTag ? editorTag.shape : "roundedRect"));
    renderChoiceGroup(tagShapeOptionsHost, tagShapeOptions, editorTag ? editorTag.shape : "roundedRect", (shapeId) => {
        const tag = getEditorTag();
        if (!tag) {
            return;
        }
        tag.shape = shapeId;
        refreshEditorLive();
    });
}

function createPresetPills() {
    presetTextList.innerHTML = "";

    presetTemplates.forEach((tag) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `preset-pill${state.editorTarget.type === "preset" && state.editorTarget.id === tag.id ? " is-selected" : ""}`;
        button.textContent = getTagLabel(tag);
        button.draggable = true;
        button.addEventListener("click", () => {
            setEditorTarget("preset", tag.id);
        });
        button.addEventListener("dragstart", (event) => {
            event.dataTransfer.effectAllowed = "copy";
            event.dataTransfer.setData("text/plain", JSON.stringify({
                source: "preset",
                presetId: tag.id
            }));
        });
        presetTextList.appendChild(button);
    });
}

function renderTagEditor() {
    tagEditorList.innerHTML = "";

    state.libraryTags.forEach((tag) => {
        const row = document.createElement("div");
        row.className = `tag-row${state.editorTarget.type === "library" && state.editorTarget.id === tag.id ? " is-selected" : ""}`;
        row.dataset.tagId = String(tag.id);
        row.draggable = true;
        row.addEventListener("click", () => {
            setEditorTarget("library", tag.id);
        });
        row.addEventListener("dragstart", (event) => {
            event.dataTransfer.effectAllowed = "copy";
            event.dataTransfer.setData("text/plain", JSON.stringify({
                source: "library",
                tagId: tag.id
            }));
        });

        const swatch = document.createElement("span");
        swatch.className = "tag-swatch";
        swatch.style.background = tag.color;

        const header = document.createElement("div");
        header.className = "tag-row-header";

        const title = document.createElement("div");
        title.className = "tag-row-title";
        title.textContent = getTagLabel(tag);

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "tag-remove";
        removeButton.textContent = "删除";
        removeButton.addEventListener("click", (event) => {
            event.stopPropagation();
            state.libraryTags = state.libraryTags.filter((item) => item.id !== tag.id);
            state.activeTagIds = state.activeTagIds.filter((item) => item !== tag.id);
            if (state.editorTarget.type === "library" && state.editorTarget.id === tag.id) {
                setEditorTarget("draft");
            } else {
                renderTagEditor();
            }
        });

        header.append(title, removeButton);
        row.append(swatch, header);
        tagEditorList.appendChild(row);
    });
}

function syncRangeLabels() {
    densityValue.textContent = String(state.density);
    patternScaleValue.textContent = `${Math.round(state.patternScale * 100)}%`;
    tagScaleValue.textContent = `${Math.round(state.tagScale * 100)}%`;
    speedValue.textContent = `${state.speed.toFixed(2)}x`;
    zoomValue.textContent = `ZOOM ${Math.round(state.previewZoom * 100)}%`;
    customOpacityValue.textContent = `${Math.round(Number(customOpacityRange.value) * 100)}%`;
    tagRadiusValue.textContent = `${Math.round(Number(tagRadiusRange.value) * 100)}%`;
    tagSizeValue.textContent = `${Math.round(Number(tagSizeRange.value) * 100)}%`;
}

function bindRanges() {
    densityRange.value = String(state.density);
    patternScaleRange.value = String(state.patternScale);
    tagScaleRange.value = String(state.tagScale);
    speedRange.value = String(state.speed);

    densityRange.addEventListener("input", (event) => {
        state.density = Number(event.target.value);
        syncRangeLabels();
    });

    patternScaleRange.addEventListener("input", (event) => {
        state.patternScale = Number(event.target.value);
        syncRangeLabels();
    });

    tagScaleRange.addEventListener("input", (event) => {
        state.tagScale = Number(event.target.value);
        syncRangeLabels();
    });

    speedRange.addEventListener("input", (event) => {
        state.speed = Number(event.target.value);
        syncRangeLabels();
    });

    customOpacityRange.addEventListener("input", syncRangeLabels);
    tagRadiusRange.addEventListener("input", syncRangeLabels);
    tagSizeRange.addEventListener("input", syncRangeLabels);
    syncRangeLabels();
}

function safeJson(value) {
    return JSON.stringify(value).replace(/</g, "\\u003c");
}

function buildArtworkHtml() {
    const snapshot = {
        shape: state.shape,
        motion: state.motion,
        colorMode: state.colorMode,
        density: state.density,
        patternScale: state.patternScale,
        tagScale: state.tagScale,
        speed: state.speed,
        previewZoom: state.previewZoom,
        tags: getActiveTags().map((tag) => ({
            text: tag.text,
            color: tag.color,
            opacity: tag.opacity,
            shape: tag.shape,
            radius: tag.radius,
            labelScale: tag.labelScale
        }))
    };

    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>DIY Artwork</title>
<style>
html,body{margin:0;height:100%;background:#04070b;overflow:hidden}
body{font-family:"Microsoft YaHei UI","Microsoft YaHei","PingFang SC","SimHei",sans-serif}
canvas{width:100vw;height:100vh;display:block}
</style>
</head>
<body>
<canvas id="artCanvas"></canvas>
<script>
const state=${safeJson(snapshot)};
const canvas=document.getElementById("artCanvas");
const ctx=canvas.getContext("2d");
function resize(){const r=window.devicePixelRatio||1;canvas.width=Math.floor(innerWidth*r);canvas.height=Math.floor(innerHeight*r)}
function heart(n){const p=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;const x=16*Math.pow(Math.sin(a),3);const y=13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a);p.push({x:x/18,y:-y/18})}return p}
function poly(v,n){const p=[];const e=v.length;const s=Math.max(8,Math.ceil(n/e));for(let i=0;i<e;i++){const a=v[i],b=v[(i+1)%e];for(let j=0;j<s;j++){const t=j/s;p.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t})}}return p}
function star(n){const v=[];for(let i=0;i<10;i++){const r=i%2===0?0.94:0.4;const a=-Math.PI/2+i*(Math.PI/5);v.push({x:Math.cos(a)*r,y:Math.sin(a)*r})}return poly(v,n)}
function flower(n){const p=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;const r=0.3+0.4*Math.pow(Math.abs(Math.sin(a*4)),0.9);p.push({x:Math.cos(a)*r,y:Math.sin(a)*r})}return p}
function tree(n){return poly([{x:0,y:-1.05},{x:0.34,y:-0.62},{x:0.18,y:-0.62},{x:0.5,y:-0.28},{x:0.24,y:-0.28},{x:0.72,y:0.22},{x:0.2,y:0.22},{x:0.2,y:0.92},{x:-0.2,y:0.92},{x:-0.2,y:0.22},{x:-0.72,y:0.22},{x:-0.24,y:-0.28},{x:-0.5,y:-0.28},{x:-0.18,y:-0.62},{x:-0.34,y:-0.62}],n)}
function circle(n,r){const p=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;p.push({x:Math.cos(a)*r,y:Math.sin(a)*r})}return p}
function loops(shape,n){switch(shape){case"star":return[star(n)];case"flower":return[flower(n)];case"tree":return[tree(n)];case"doubleOrbit":return[circle(n,1),circle(n,0.56).reverse()];default:return[heart(n)]}}
function sample(list,p){const w=((p%1)+1)%1;const i=w*list.length;const a=Math.floor(i)%list.length;const b=(a+1)%list.length;const t=i-a;const c=list[a],d=list[b];return{x:c.x+(d.x-c.x)*t,y:c.y+(d.y-c.y)*t,tangentX:d.x-c.x,tangentY:d.y-c.y}}
function norm(x,y){const l=Math.hypot(x,y)||1;return{x:x/l,y:y/l}}
function rgba(hex,a){const v=hex.replace("#","");const r=parseInt(v.slice(0,2),16);const g=parseInt(v.slice(2,4),16);const b=parseInt(v.slice(4,6),16);return"rgba("+r+","+g+","+b+","+a+")"}
function contrast(hex){const v=hex.replace("#","");const r=parseInt(v.slice(0,2),16),g=parseInt(v.slice(2,4),16),b=parseInt(v.slice(4,6),16);return((0.299*r+0.587*g+0.114*b)/255)>0.66?"#111318":"#fff"}
function hslToHex(h,s,l){s/=100;l/=100;const c=(1-Math.abs(2*l-1))*s;const hp=h/60;const x=c*(1-Math.abs(hp%2-1));let r=0,g=0,b=0;if(hp<1){r=c;g=x}else if(hp<2){r=x;g=c}else if(hp<3){g=c;b=x}else if(hp<4){g=x;b=c}else if(hp<5){r=x;b=c}else{r=c;b=x}const m=l-c/2;const hex=v=>Math.round((v+m)*255).toString(16).padStart(2,"0");return"#"+hex(r)+hex(g)+hex(b)}
function fillColor(tag,index,t){if(state.colorMode==="fixed"){return tag.color}const base=(t*62)%360;return state.colorMode==="syncRandom"?hslToHex(base,82,68):hslToHex((base+index*37)%360,82,68)}
function roundedRect(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function heartPath(size){const s=size/34;ctx.beginPath();for(let i=0;i<=100;i++){const a=i/100*Math.PI*2;const x=16*Math.pow(Math.sin(a),3)*s;const y=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*s;if(i===0){ctx.moveTo(x,y)}else{ctx.lineTo(x,y)}}ctx.closePath()}
function starPath(size){const outer=size/2,inner=outer*0.42;ctx.beginPath();for(let i=0;i<10;i++){const r=i%2===0?outer:inner;const a=-Math.PI/2+i*(Math.PI/5);const x=Math.cos(a)*r;const y=Math.sin(a)*r;if(i===0){ctx.moveTo(x,y)}else{ctx.lineTo(x,y)}}ctx.closePath()}
function trianglePath(size){const h=size/2;ctx.beginPath();ctx.moveTo(0,h);ctx.lineTo(h,-h);ctx.lineTo(-h,-h);ctx.closePath()}
function tagPath(tag,w,h){const shape=tag.shape||"roundedRect";const rf=Math.max(0,Math.min(1,tag.radius==null?0.5:tag.radius));if(shape==="roundedRect"){roundedRect(-w/2,-h/2,w,h,Math.min(w,h)/2*rf);return}const size=Math.max(w,h)*1.08;if(shape==="circle"){ctx.beginPath();ctx.arc(0,0,size/2,0,Math.PI*2);ctx.closePath();return}if(shape==="triangle"){trianglePath(size);return}if(shape==="heart"){heartPath(size);return}if(shape==="star"){starPath(size);return}roundedRect(-w/2,-h/2,w,h,Math.min(w,h)*0.25)}
function drawLabel(x,y,tag,fontSize,index,t){const color=fillColor(tag,index,t);const text=tag.text||"";const scale=(tag.labelScale==null?1:tag.labelScale);const scaledFont=fontSize*scale;ctx.font='600 '+scaledFont+'px "Microsoft YaHei UI","Microsoft YaHei","PingFang SC","SimHei",sans-serif';const tw=ctx.measureText(text).width;const px=16*state.tagScale*scale,py=11*state.tagScale*scale,w=tw+px*2,h=scaledFont+py*2;ctx.save();ctx.translate(x,y);ctx.fillStyle=rgba(color,tag.opacity);ctx.strokeStyle=rgba("#ffffff",Math.min(0.2+tag.opacity*0.14,0.34));ctx.lineWidth=1.2;ctx.shadowColor=rgba("#000000",0.16);ctx.shadowBlur=24;ctx.shadowOffsetY=10;tagPath(tag,w,h);ctx.fill();ctx.shadowColor="transparent";ctx.stroke();ctx.fillStyle=contrast(color);ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(text,0,1);ctx.restore()}
function backdrop(w,h,t){const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,"#10141b");g.addColorStop(1,"#07090d");ctx.fillStyle=g;ctx.fillRect(0,0,w,h);const a=ctx.createRadialGradient(w*0.18,h*0.16,10,w*0.18,h*0.16,w*0.42);a.addColorStop(0,"rgba(112,183,255,0.22)");a.addColorStop(1,"rgba(112,183,255,0)");ctx.fillStyle=a;ctx.fillRect(0,0,w,h);const b=ctx.createRadialGradient(w*0.85,h*0.18,10,w*0.85,h*0.18,w*0.36);b.addColorStop(0,"rgba(255,210,125,0.18)");b.addColorStop(1,"rgba(255,210,125,0)");ctx.fillStyle=b;ctx.fillRect(0,0,w,h);ctx.strokeStyle="rgba(255,255,255,0.04)";ctx.lineWidth=1;for(let i=0;i<8;i++){ctx.beginPath();const o=((t*14)+i*90)%w;ctx.moveTo(o,0);ctx.lineTo(o-w*0.28,h);ctx.stroke()}}
function guide(loop,scale,cx,cy){ctx.beginPath();loop.forEach((p,i)=>{const x=cx+p.x*scale;const y=cy+p.y*scale;if(i===0){ctx.moveTo(x,y)}else{ctx.lineTo(x,y)}});ctx.closePath();ctx.strokeStyle="rgba(255,255,255,0.15)";ctx.lineWidth=Math.max(1.2,canvas.width*0.0012);ctx.stroke()}
function drawLoop(loop,count,dir,t,scale,cx,cy,fontSize,tags,offset){for(let i=0;i<count;i++){const progress=i/Math.max(count,1)+t*0.1*dir+offset;const s=sample(loop,progress);const tan=norm(s.tangentX,s.tangentY);const n={x:-tan.y,y:tan.x};let ox=0,oy=0;if(state.motion==="pulse"){const pulse=Math.sin(t*2.4+i*0.22)*scale*0.08;ox+=s.x*pulse;oy+=s.y*pulse}if(state.motion==="ribbon"){const wave=Math.sin(t*3.1+i*0.4)*scale*0.08;ox+=n.x*wave;oy+=n.y*wave}if(state.motion==="drift"){ox+=Math.cos(t*2+i*0.18)*scale*0.05;oy+=Math.sin(t*2.8+i*0.16)*scale*0.09}drawLabel(cx+s.x*scale+ox,cy+s.y*scale+oy,tags[i%tags.length],fontSize,i,t)}}
let start=performance.now();
function frame(ts){resize();const w=canvas.width,h=canvas.height,t=((ts-start)/1000)*state.speed;backdrop(w,h,t);const cx=w/2,cy=h/2;const shapeSet=loops(state.shape,1200);const shapeScale=Math.min(w,h)*0.26*state.patternScale*state.previewZoom;const fontSize=Math.max(6,Math.min(18,Math.min(w,h)*0.017*state.tagScale));shapeSet.forEach(loop=>guide(loop,shapeScale,cx,cy));if(state.tags.length){if(state.shape==="doubleOrbit"){const outer=Math.ceil(state.density/2);const inner=Math.floor(state.density/2);drawLoop(shapeSet[0],outer,1,t,shapeScale,cx,cy,fontSize,state.tags,0);drawLoop(shapeSet[1],inner,-1,t,shapeScale,cx,cy,fontSize,state.tags,0.13)}else{drawLoop(shapeSet[0],state.density,1,t,shapeScale,cx,cy,fontSize,state.tags,0)}}requestAnimationFrame(frame)}
window.addEventListener("resize",resize);
requestAnimationFrame(frame);
</script>
</body>
</html>`;
}

function downloadArtworkHtmlFile() {
    const content = buildArtworkHtml();
    const blob = new Blob([content], { type: "text/html;charset=utf-8" });
    const link = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
    link.href = URL.createObjectURL(blob);
    link.download = `diy-artwork-${stamp}.html`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function applyEditorText(value) {
    const tag = getEditorTag();
    if (!tag) {
        return false;
    }

    if (state.editorTarget.type === "library") {
        const duplicate = findLibraryTagByText(value, tag.id);
        if (duplicate) {
            customTextInput.value = tag.text;
            refreshEditorCollections();
            syncRangeLabels();
            renderEditorPreview(tag);
            requestAnimationFrame(() => flashDuplicateTag(duplicate.id));
            return false;
        }
    }

    tag.text = value;
    refreshEditorLive();
    return true;
}

function applyEditorStyle(field, value) {
    const tag = getEditorTag();
    if (!tag) {
        return;
    }
    tag[field] = value;
    refreshEditorLive();
}

function bindNavigation() {
    startButton.addEventListener("click", () => setScreen("dashboard"));
    backToLanding.addEventListener("click", () => setScreen("landing"));
    openLoveLab.addEventListener("click", () => setScreen("editor"));
    backToDashboard.addEventListener("click", () => setScreen("dashboard"));

    window.addEventListener("popstate", (event) => {
        const screen = normalizeScreen(event.state?.screen || "landing");
        setScreen(screen, false);
    });

    openTagBuilder.addEventListener("click", () => {
        if (state.builderVisible && state.editorTarget.type === "draft") {
            setBuilderVisible(false);
            return;
        }
        setEditorTarget("draft");
    });

    addCustomTag.addEventListener("click", () => {
        const currentTag = getEditorTag();
        if (!currentTag) {
            return;
        }

        if (state.editorTarget.type === "library") {
            return;
        }

        const createdTag = addTagToLibrary(currentTag);
        if (!createdTag) {
            return;
        }
        resetDraftTag();
        setEditorTarget("library", createdTag.id);
    });

    undoTag.addEventListener("click", undoLastTagPlacement);
    clearTags.addEventListener("click", clearPreviewTags);

    saveArtwork.addEventListener("click", () => {
        const link = document.createElement("a");
        const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
        link.href = artCanvas.toDataURL("image/png");
        link.download = `diy-shape-art-${stamp}.png`;
        link.click();
    });

    downloadHtml.addEventListener("click", downloadArtworkHtmlFile);

    customTextInput.addEventListener("input", (event) => {
        applyEditorText(event.target.value);
    });

    customColorInput.addEventListener("input", (event) => {
        applyEditorStyle("color", event.target.value);
    });

    customOpacityRange.addEventListener("input", (event) => {
        applyEditorStyle("opacity", Number(event.target.value));
    });

    tagRadiusRange.addEventListener("input", (event) => {
        applyEditorStyle("radius", Number(event.target.value));
    });

    tagSizeRange.addEventListener("input", (event) => {
        applyEditorStyle("labelScale", Number(event.target.value));
    });
}

function resizeCanvas(canvas) {
    const ratio = window.devicePixelRatio || 1;
    const bounds = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.floor(bounds.width * ratio));
    const height = Math.max(1, Math.floor(bounds.height * ratio));

    if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
    }
}

function resizeAllCanvases() {
    resizeCanvas(solarCanvas);
    resizeCanvas(artCanvas);
}

function buildHeartOutline(samples) {
    const points = [];
    for (let index = 0; index < samples; index += 1) {
        const angle = (index / samples) * Math.PI * 2;
        const x = 16 * Math.pow(Math.sin(angle), 3);
        const y = 13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle);
        points.push({ x: x / 18, y: -y / 18 });
    }
    return points;
}

function buildPolygonOutline(vertices, samples) {
    const points = [];
    const edges = vertices.length;
    const perEdge = Math.max(8, Math.ceil(samples / edges));

    for (let index = 0; index < edges; index += 1) {
        const start = vertices[index];
        const end = vertices[(index + 1) % edges];
        for (let step = 0; step < perEdge; step += 1) {
            const t = step / perEdge;
            points.push({
                x: start.x + (end.x - start.x) * t,
                y: start.y + (end.y - start.y) * t
            });
        }
    }

    return points;
}

function buildStarOutline(samples) {
    const vertices = [];
    for (let index = 0; index < 10; index += 1) {
        const radius = index % 2 === 0 ? 0.94 : 0.4;
        const angle = -Math.PI / 2 + index * (Math.PI / 5);
        vertices.push({
            x: Math.cos(angle) * radius,
            y: Math.sin(angle) * radius
        });
    }
    return buildPolygonOutline(vertices, samples);
}

function buildFlowerOutline(samples) {
    const points = [];
    for (let index = 0; index < samples; index += 1) {
        const angle = (index / samples) * Math.PI * 2;
        const radius = 0.3 + 0.4 * Math.pow(Math.abs(Math.sin(angle * 4)), 0.9);
        points.push({
            x: Math.cos(angle) * radius,
            y: Math.sin(angle) * radius
        });
    }
    return points;
}

function buildTreeOutline(samples) {
    return buildPolygonOutline([
        { x: 0, y: -1.05 },
        { x: 0.34, y: -0.62 },
        { x: 0.18, y: -0.62 },
        { x: 0.5, y: -0.28 },
        { x: 0.24, y: -0.28 },
        { x: 0.72, y: 0.22 },
        { x: 0.2, y: 0.22 },
        { x: 0.2, y: 0.92 },
        { x: -0.2, y: 0.92 },
        { x: -0.2, y: 0.22 },
        { x: -0.72, y: 0.22 },
        { x: -0.24, y: -0.28 },
        { x: -0.5, y: -0.28 },
        { x: -0.18, y: -0.62 },
        { x: -0.34, y: -0.62 }
    ], samples);
}

function buildCircleOutline(samples, radius) {
    const points = [];
    for (let index = 0; index < samples; index += 1) {
        const angle = (index / samples) * Math.PI * 2;
        points.push({
            x: Math.cos(angle) * radius,
            y: Math.sin(angle) * radius
        });
    }
    return points;
}

function getShapeLoops(shape, samples = 900) {
    switch (shape) {
        case "star":
            return [buildStarOutline(samples)];
        case "flower":
            return [buildFlowerOutline(samples)];
        case "tree":
            return [buildTreeOutline(samples)];
        case "doubleOrbit":
            return [
                buildCircleOutline(samples, 1),
                buildCircleOutline(samples, 0.56).reverse()
            ];
        case "heart":
        default:
            return [buildHeartOutline(samples)];
    }
}

function sampleOutline(outline, progress) {
    const wrapped = ((progress % 1) + 1) % 1;
    const index = wrapped * outline.length;
    const lower = Math.floor(index) % outline.length;
    const upper = (lower + 1) % outline.length;
    const blend = index - lower;
    const current = outline[lower];
    const next = outline[upper];

    return {
        x: current.x + (next.x - current.x) * blend,
        y: current.y + (next.y - current.y) * blend,
        tangentX: next.x - current.x,
        tangentY: next.y - current.y
    };
}

function normalizeVector(x, y) {
    const length = Math.hypot(x, y) || 1;
    return { x: x / length, y: y / length };
}

function hexToRgba(hex, alpha) {
    const value = hex.replace("#", "");
    const red = Number.parseInt(value.slice(0, 2), 16);
    const green = Number.parseInt(value.slice(2, 4), 16);
    const blue = Number.parseInt(value.slice(4, 6), 16);
    return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

function getContrastColor(hex) {
    const value = hex.replace("#", "");
    const red = Number.parseInt(value.slice(0, 2), 16);
    const green = Number.parseInt(value.slice(2, 4), 16);
    const blue = Number.parseInt(value.slice(4, 6), 16);
    const luminance = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
    return luminance > 0.66 ? "#111318" : "#ffffff";
}

function drawRoundedRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + width, y, x + width, y + height, radius);
    ctx.arcTo(x + width, y + height, x, y + height, radius);
    ctx.arcTo(x, y + height, x, y, radius);
    ctx.arcTo(x, y, x + width, y, radius);
    ctx.closePath();
}

function drawHeartPath(ctx, size) {
    const scale = size / 34;
    ctx.beginPath();
    for (let step = 0; step <= 100; step += 1) {
        const angle = (step / 100) * Math.PI * 2;
        const x = 16 * Math.pow(Math.sin(angle), 3) * scale;
        const y = -(13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle)) * scale;
        if (step === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    }
    ctx.closePath();
}

function drawStarPath(ctx, size) {
    const outer = size / 2;
    const inner = outer * 0.42;
    ctx.beginPath();
    for (let index = 0; index < 10; index += 1) {
        const radius = index % 2 === 0 ? outer : inner;
        const angle = -Math.PI / 2 + index * (Math.PI / 5);
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    }
    ctx.closePath();
}

function drawTrianglePath(ctx, size) {
    const half = size / 2;
    ctx.beginPath();
    ctx.moveTo(0, half);
    ctx.lineTo(half, -half);
    ctx.lineTo(-half, -half);
    ctx.closePath();
}

function drawTagShapePath(ctx, tag, width, height) {
    const shape = tag.shape || "roundedRect";
    const radiusFactor = clamp(tag.radius ?? 0.5, 0, 1);
    if (shape === "roundedRect") {
        const maxRadius = Math.min(width, height) / 2;
        drawRoundedRect(ctx, -width / 2, -height / 2, width, height, maxRadius * radiusFactor);
        return;
    }

    const size = Math.max(width, height) * 1.08;
    if (shape === "circle") {
        ctx.beginPath();
        ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
        ctx.closePath();
        return;
    }
    if (shape === "triangle") {
        drawTrianglePath(ctx, size);
        return;
    }
    if (shape === "heart") {
        drawHeartPath(ctx, size);
        return;
    }
    if (shape === "star") {
        drawStarPath(ctx, size);
        return;
    }

    drawRoundedRect(ctx, -width / 2, -height / 2, width, height, Math.min(width, height) * 0.25);
}

function drawLabelToContext(ctx, x, y, tag, fontSize, index, time, sizeMultiplier = 1, forceFixed = false) {
    const rendered = getRenderedTag(tag, index, time, forceFixed);
    const labelScale = tag.labelScale ?? 1;
    const scaledFontSize = fontSize * labelScale;
    ctx.font = `600 ${scaledFontSize}px "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "SimHei", sans-serif`;
    const text = rendered.text || "";
    const textWidth = ctx.measureText(text).width;
    const paddingX = 16 * state.tagScale * sizeMultiplier * labelScale;
    const paddingY = 11 * state.tagScale * sizeMultiplier * labelScale;
    const width = textWidth + paddingX * 2;
    const height = scaledFontSize + paddingY * 2;

    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = hexToRgba(rendered.color, rendered.opacity);
    ctx.strokeStyle = hexToRgba("#ffffff", Math.min(0.2 + rendered.opacity * 0.14, 0.34));
    ctx.lineWidth = 1.2;
    ctx.shadowColor = hexToRgba("#000000", 0.16);
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    drawTagShapePath(ctx, tag, width, height);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.stroke();
    ctx.fillStyle = getContrastColor(rendered.color);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 0, 1);
    ctx.restore();
}

function drawLabel(x, y, tag, fontSize, index, time) {
    drawLabelToContext(artContext, x, y, tag, fontSize, index, time, 1);
}

function drawArtBackdrop(width, height, time) {
    const gradient = artContext.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#10141b");
    gradient.addColorStop(1, "#07090d");
    artContext.fillStyle = gradient;
    artContext.fillRect(0, 0, width, height);

    const glowA = artContext.createRadialGradient(width * 0.18, height * 0.16, 10, width * 0.18, height * 0.16, width * 0.42);
    glowA.addColorStop(0, "rgba(112, 183, 255, 0.22)");
    glowA.addColorStop(1, "rgba(112, 183, 255, 0)");
    artContext.fillStyle = glowA;
    artContext.fillRect(0, 0, width, height);

    const glowB = artContext.createRadialGradient(width * 0.85, height * 0.18, 10, width * 0.85, height * 0.18, width * 0.36);
    glowB.addColorStop(0, "rgba(255, 210, 125, 0.18)");
    glowB.addColorStop(1, "rgba(255, 210, 125, 0)");
    artContext.fillStyle = glowB;
    artContext.fillRect(0, 0, width, height);

    artContext.strokeStyle = "rgba(255,255,255,0.04)";
    artContext.lineWidth = 1;
    for (let index = 0; index < 8; index += 1) {
        artContext.beginPath();
        const offset = ((time * 14) + index * 90) % width;
        artContext.moveTo(offset, 0);
        artContext.lineTo(offset - width * 0.28, height);
        artContext.stroke();
    }
}

function drawOutlineGuide(loop, shapeScale, centerX, centerY) {
    artContext.beginPath();
    loop.forEach((point, index) => {
        const x = centerX + point.x * shapeScale;
        const y = centerY + point.y * shapeScale;
        if (index === 0) {
            artContext.moveTo(x, y);
        } else {
            artContext.lineTo(x, y);
        }
    });
    artContext.closePath();
    artContext.strokeStyle = "rgba(255,255,255,0.15)";
    artContext.lineWidth = Math.max(1.2, artCanvas.width * 0.0012);
    artContext.stroke();
}

function drawTagsOnLoop(loop, count, direction, time, shapeScale, centerX, centerY, fontSize, tags, startOffset = 0) {
    for (let index = 0; index < count; index += 1) {
        const progress = index / Math.max(count, 1) + (time * 0.1 * direction) + startOffset;
        const sample = sampleOutline(loop, progress);
        const tangent = normalizeVector(sample.tangentX, sample.tangentY);
        const normal = { x: -tangent.y, y: tangent.x };

        let offsetX = 0;
        let offsetY = 0;

        if (state.motion === "pulse") {
            const pulse = Math.sin(time * 2.4 + index * 0.22) * shapeScale * 0.08;
            offsetX += sample.x * pulse;
            offsetY += sample.y * pulse;
        }

        if (state.motion === "ribbon") {
            const wave = Math.sin(time * 3.1 + index * 0.4) * shapeScale * 0.08;
            offsetX += normal.x * wave;
            offsetY += normal.y * wave;
        }

        if (state.motion === "drift") {
            offsetX += Math.cos(time * 2 + index * 0.18) * shapeScale * 0.05;
            offsetY += Math.sin(time * 2.8 + index * 0.16) * shapeScale * 0.09;
        }

        const x = centerX + sample.x * shapeScale + offsetX;
        const y = centerY + sample.y * shapeScale + offsetY;
        drawLabel(x, y, tags[index % tags.length], fontSize, index, time);
    }
}

function rotateX(point, angle) {
    const cosine = Math.cos(angle);
    const sine = Math.sin(angle);
    return {
        x: point.x,
        y: point.y * cosine - point.z * sine,
        z: point.y * sine + point.z * cosine
    };
}

function rotateY(point, angle) {
    const cosine = Math.cos(angle);
    const sine = Math.sin(angle);
    return {
        x: point.x * cosine + point.z * sine,
        y: point.y,
        z: -point.x * sine + point.z * cosine
    };
}

function rotateZ(point, angle) {
    const cosine = Math.cos(angle);
    const sine = Math.sin(angle);
    return {
        x: point.x * cosine - point.y * sine,
        y: point.x * sine + point.y * cosine,
        z: point.z
    };
}

function transformWorldPoint(point) {
    const tilted = rotateX(point, -0.34);
    return rotateZ(tilted, -0.42);
}

function projectWorldPoint(point, centerX, centerY, scale, axisRotation) {
    const rotated = rotateY(point, axisRotation);
    const perspective = scale * 3.5;
    const depth = perspective / (perspective - rotated.z);
    return {
        x: centerX + rotated.x * depth,
        y: centerY + rotated.y * depth,
        depth,
        z: rotated.z
    };
}

function drawProjectedPath(points, lineWidth, alpha) {
    if (!points.length) {
        return;
    }

    solarContext.beginPath();
    solarContext.moveTo(points[0].x, points[0].y);
    for (let index = 1; index < points.length; index += 1) {
        solarContext.lineTo(points[index].x, points[index].y);
    }
    solarContext.strokeStyle = `rgba(255,255,255,${alpha})`;
    solarContext.lineWidth = lineWidth;
    solarContext.shadowColor = `rgba(255,255,255,${Math.min(alpha * 0.7, 0.22)})`;
    solarContext.shadowBlur = 12;
    solarContext.stroke();
    solarContext.shadowBlur = 0;
}

function drawOrbitRing(orbitRadius, centerX, centerY, scale, axisRotation) {
    const points = [];
    for (let step = 0; step <= 180; step += 1) {
        const angle = (step / 180) * Math.PI * 2;
        const world = transformWorldPoint({
            x: Math.cos(angle) * orbitRadius,
            y: 0,
            z: Math.sin(angle) * orbitRadius
        });
        points.push(projectWorldPoint(world, centerX, centerY, scale, axisRotation));
    }
    drawProjectedPath(points, 1, 0.12);
}

function drawWireSphere(centerWorld, radius, spin, centerX, centerY, scale, axisRotation, lineAlpha = 0.34) {
    const meridians = 10;
    const parallels = 7;
    const lines = [];

    for (let meridian = 0; meridian < meridians; meridian += 1) {
        const phi = (meridian / meridians) * Math.PI * 2;
        const projected = [];
        let depthSum = 0;

        for (let step = 0; step <= 20; step += 1) {
            const theta = -Math.PI / 2 + (step / 20) * Math.PI;
            let point = {
                x: radius * Math.cos(theta) * Math.cos(phi),
                y: radius * Math.sin(theta),
                z: radius * Math.cos(theta) * Math.sin(phi)
            };
            point = rotateY(point, spin);
            point = rotateX(point, spin * 0.38);
            const world = transformWorldPoint({
                x: centerWorld.x + point.x,
                y: centerWorld.y + point.y,
                z: centerWorld.z + point.z
            });
            const projection = projectWorldPoint(world, centerX, centerY, scale, axisRotation);
            depthSum += projection.z;
            projected.push(projection);
        }

        lines.push({
            points: projected,
            alpha: lineAlpha + (depthSum / projected.length) * 0.00012
        });
    }

    for (let parallel = 1; parallel < parallels; parallel += 1) {
        const theta = -Math.PI / 2 + (parallel / parallels) * Math.PI;
        const projected = [];
        let depthSum = 0;

        for (let step = 0; step <= 30; step += 1) {
            const phi = (step / 30) * Math.PI * 2;
            let point = {
                x: radius * Math.cos(theta) * Math.cos(phi),
                y: radius * Math.sin(theta),
                z: radius * Math.cos(theta) * Math.sin(phi)
            };
            point = rotateY(point, spin);
            point = rotateX(point, spin * 0.38);
            const world = transformWorldPoint({
                x: centerWorld.x + point.x,
                y: centerWorld.y + point.y,
                z: centerWorld.z + point.z
            });
            const projection = projectWorldPoint(world, centerX, centerY, scale, axisRotation);
            depthSum += projection.z;
            projected.push(projection);
        }

        lines.push({
            points: projected,
            alpha: lineAlpha + (depthSum / projected.length) * 0.0001
        });
    }

    lines.sort((left, right) => left.alpha - right.alpha).forEach((line) => {
        drawProjectedPath(line.points, 1.05, clamp(line.alpha, 0.12, 0.44));
    });
}

function drawSolarSystem(timestamp) {
    resizeCanvas(solarCanvas);

    const width = solarCanvas.width;
    const height = solarCanvas.height;
    const time = timestamp / 1000;
    const ratio = window.devicePixelRatio || 1;
    const centerX = width * 0.5;
    const centerY = height * 0.42;
    const scale = Math.min(width, height) * 0.48;
    const axisRotation = solarState.baseAxisRotation + solarState.dragAxisRotation;

    solarContext.clearRect(0, 0, width, height);
    solarContext.fillStyle = "#020406";
    solarContext.fillRect(0, 0, width, height);

    const haze = solarContext.createRadialGradient(centerX, centerY, scale * 0.06, centerX, centerY, scale * 1.45);
    haze.addColorStop(0, "rgba(255,255,255,0.085)");
    haze.addColorStop(0.3, "rgba(255,255,255,0.025)");
    haze.addColorStop(1, "rgba(255,255,255,0)");
    solarContext.fillStyle = haze;
    solarContext.fillRect(0, 0, width, height);

    starfield.forEach((star) => {
        const alpha = star.alpha * (0.74 + 0.26 * Math.sin(time * 0.55 + star.phase));
        solarContext.beginPath();
        solarContext.fillStyle = `rgba(255,255,255,${alpha})`;
        solarContext.arc(star.x * width, star.y * height, star.size * ratio * 0.5, 0, Math.PI * 2);
        solarContext.fill();
    });

    const orbits = [0.18, 0.28, 0.38, 0.5, 0.64, 0.82, 1.02, 1.24];
    orbits.forEach((orbit) => {
        drawOrbitRing(orbit * scale, centerX, centerY, scale, axisRotation);
    });

    drawWireSphere({ x: 0, y: 0, z: 0 }, scale * 0.15, time * 0.12, centerX, centerY, scale, axisRotation, 0.46);

    const sunGlow = solarContext.createRadialGradient(centerX, centerY, scale * 0.02, centerX, centerY, scale * 0.22);
    sunGlow.addColorStop(0, "rgba(255,255,255,0.12)");
    sunGlow.addColorStop(1, "rgba(255,255,255,0)");
    solarContext.fillStyle = sunGlow;
    solarContext.beginPath();
    solarContext.arc(centerX, centerY, scale * 0.22, 0, Math.PI * 2);
    solarContext.fill();

    const planets = [
        { orbit: orbits[0], radius: 0.026, speed: 1.45, phase: 0.1 },
        { orbit: orbits[1], radius: 0.034, speed: 1.12, phase: 1.3 },
        { orbit: orbits[2], radius: 0.038, speed: 0.91, phase: 2.4 },
        { orbit: orbits[3], radius: 0.048, speed: 0.75, phase: 0.7 },
        { orbit: orbits[4], radius: 0.072, speed: 0.52, phase: 3.1 },
        { orbit: orbits[5], radius: 0.058, speed: 0.41, phase: 1.9 },
        { orbit: orbits[6], radius: 0.054, speed: 0.32, phase: 4.2 },
        { orbit: orbits[7], radius: 0.05, speed: 0.24, phase: 5.1 }
    ];

    const projectedPlanets = planets.map((planet, index) => {
        const angle = (time * planet.speed) + planet.phase;
        const world = {
            x: Math.cos(angle) * planet.orbit * scale,
            y: 0,
            z: Math.sin(angle) * planet.orbit * scale
        };
        const transformed = transformWorldPoint(world);
        const rotated = rotateY(transformed, axisRotation);
        return {
            ...planet,
            spin: time * (0.2 + index * 0.06),
            depth: rotated.z,
            world
        };
    });

    projectedPlanets.sort((left, right) => left.depth - right.depth).forEach((planet) => {
        drawWireSphere(planet.world, scale * planet.radius, planet.spin, centerX, centerY, scale, axisRotation, 0.34);
    });
}

function renderArt(timestamp) {
    resizeCanvas(artCanvas);

    const width = artCanvas.width;
    const height = artCanvas.height;
    const time = ((timestamp - animationStart) / 1000) * state.speed;
    const centerX = width / 2;
    const centerY = height / 2;
    const shapeScale = Math.min(width, height) * 0.26 * state.patternScale * state.previewZoom;
    const fontSize = Math.max(6, Math.min(18, Math.min(width, height) * 0.017 * state.tagScale));
    const loops = getShapeLoops(state.shape, 1200);
    const activeTags = getActiveTags();

    drawArtBackdrop(width, height, time);
    loops.forEach((loop) => drawOutlineGuide(loop, shapeScale, centerX, centerY));

    if (activeTags.length > 0) {
        if (state.shape === "doubleOrbit") {
            const outerCount = Math.ceil(state.density / 2);
            const innerCount = Math.floor(state.density / 2);
            drawTagsOnLoop(loops[0], outerCount, 1, time, shapeScale, centerX, centerY, fontSize, activeTags, 0);
            drawTagsOnLoop(loops[1], innerCount, -1, time, shapeScale, centerX, centerY, fontSize, activeTags, 0.13);
        } else {
            drawTagsOnLoop(loops[0], state.density, 1, time, shapeScale, centerX, centerY, fontSize, activeTags, 0);
        }
    }

    artContext.fillStyle = "rgba(255,255,255,0.82)";
    artContext.font = `500 ${Math.max(12, fontSize * 0.72)}px "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "SimHei", sans-serif`;
    artContext.textAlign = "left";
    artContext.fillText(`${shapeOptions.find((item) => item.id === state.shape).label} · ${motionOptions.find((item) => item.id === state.motion).label}`, 28, 34);
}

function renderFrame(timestamp) {
    drawSolarSystem(timestamp);
    renderArt(timestamp);
    requestAnimationFrame(renderFrame);
}

function bindSolarDrag() {
    const startDrag = (clientX) => {
        solarState.dragging = true;
        solarState.lastX = clientX;
    };

    const moveDrag = (clientX) => {
        if (!solarState.dragging) {
            return;
        }
        const deltaX = clientX - solarState.lastX;
        solarState.dragAxisRotation += deltaX * 0.0046;
        solarState.lastX = clientX;
    };

    const endDrag = () => {
        if (!solarState.dragging) {
            return;
        }
        solarState.baseAxisRotation += solarState.dragAxisRotation;
        solarState.dragAxisRotation = 0;
        solarState.dragging = false;
    };

    solarCanvas.addEventListener("mousedown", (event) => startDrag(event.clientX));
    window.addEventListener("mousemove", (event) => moveDrag(event.clientX));
    window.addEventListener("mouseup", endDrag);

    solarCanvas.addEventListener("touchstart", (event) => {
        if (event.touches[0]) {
            startDrag(event.touches[0].clientX);
        }
    }, { passive: true });

    window.addEventListener("touchmove", (event) => {
        if (event.touches[0]) {
            moveDrag(event.touches[0].clientX);
        }
    }, { passive: true });

    window.addEventListener("touchend", endDrag);
}

function bindPreviewInteractions() {
    previewFrame.addEventListener("dragover", (event) => {
        event.preventDefault();
        previewFrame.classList.add("drag-over");
    });

    previewFrame.addEventListener("dragleave", () => {
        previewFrame.classList.remove("drag-over");
    });

    previewFrame.addEventListener("drop", (event) => {
        event.preventDefault();
        previewFrame.classList.remove("drag-over");

        const raw = event.dataTransfer.getData("text/plain");
        if (!raw) {
            return;
        }

        try {
            const payload = JSON.parse(raw);
            if (payload.source === "library") {
                const tag = addTagToPreview(payload.tagId);
                if (tag) {
                    setEditorTarget("library", tag.id);
                }
            } else if (payload.source === "preset") {
                const preset = getPresetById(payload.presetId);
                if (!preset) {
                    return;
                }
                const tag = addTagToLibrary(preset, {
                    returnDuplicate: true,
                    selectDuplicate: true
                });
                if (tag) {
                    addTagToPreview(tag.id);
                    setEditorTarget("library", tag.id);
                }
            }
        } catch (error) {
            console.error(error);
        }
    });

    previewFrame.addEventListener("wheel", (event) => {
        event.preventDefault();
        const delta = event.deltaY < 0 ? 0.22 : -0.22;
        state.previewZoom = clamp(state.previewZoom + delta, 0.08, 36);
        syncRangeLabels();
    }, { passive: false });
}

function bindButtonRipples() {
    document.addEventListener("pointermove", (event) => {
        const button = event.target.closest("button");
        if (!button) {
            return;
        }
        const bounds = button.getBoundingClientRect();
        button.style.setProperty("--ripple-x", `${event.clientX - bounds.left}px`);
        button.style.setProperty("--ripple-y", `${event.clientY - bounds.top}px`);
    });
}

function init() {
    const initialScreen = normalizeScreen(document.body.dataset.screen || "landing");
    window.history.replaceState({ screen: initialScreen }, "", window.location.href);
    setScreen(initialScreen, false);
    renderControls();
    createPresetPills();
    renderTagEditor();
    bindRanges();
    bindNavigation();
    bindSolarDrag();
    bindPreviewInteractions();
    bindButtonRipples();
    resizeAllCanvases();
    syncRangeLabels();
    setBuilderVisible(false);
    renderEditorPreview(draftTag);
    requestAnimationFrame(renderFrame);
}

window.addEventListener("resize", resizeAllCanvases);
window.addEventListener("load", init);
