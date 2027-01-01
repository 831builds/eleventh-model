/* The Eleventh Model: the prologue. */
var { Group, Mesh, Vector2, Vector3, Color, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, BoxGeometry, PointLight, DirectionalLight, PerspectiveCamera, FogExp2, Scene } = window.eleventh.three;
// src/engine.ts
var E = window.eleventh;
var { rbox: rbox$2, cyl: cyl$1, ball: ball$1, ring: ring$1, cable: cable$1, glow, PAINT, STEEL, CHROME, RUBBER, CERAMIC, Rig, texture, glowDot, signCanvas, towerCanvas } = E.kit;
/** Things built for the story get soft dirt instead of the arena's scratches. look.ts says how. */
var soften = null;
var softenWith = (f) => {
	soften = f;
};
var PropBuilder = class extends E.kit.PropBuilder {
	build(rim, power) {
		const m = super.build(rim, power);
		soften?.(m);
		return m;
	}
};
var $ = E.dom;
var btn = E.btn;
function ripple() {
	const t = E.app.stage.normal.clone();
	t.needsUpdate = true;
	return t;
}
var sun = [
	6,
	12,
	5
];
var usual = 0;
/** How far the shadows normally reach. */
var reach0 = (s) => usual ||= s.key.shadow.camera.right;
/** Light, shadow and rain go with the person you are playing. */
function focus(x, y, z, lamp) {
	const s = E.app.stage;
	const q = s.key.shadow.camera.right * 2 / 1024 * 4;
	const sx = Math.round(x / q) * q;
	const sz = Math.round(z / q) * q;
	s.key.position.set(sx + sun[0], y + sun[1], sz + sun[2]);
	s.key.target.position.set(sx, y, sz);
	s.rainSet.position.set(Math.round(x), 0, Math.round(z));
	if (lamp) s.lamp.position.set(x + .4, y + 3, z + .8);
}
/** Which place is on show: the repo yard, the drain dressed for a fight, or the story's own ground. */
function place(name) {
	const s = E.app.stage;
	E.lite.uLitOn.value = 0;
	const out = name === "yard" || name === "street";
	const story = name === "street" || name === "tunnel" || name === "town";
	s.yardSet.visible = name === "yard";
	s.drainSet.visible = name === "drain";
	s.floor.visible = !story;
	s.rainSet.visible = out;
	s.rainSet.position.set(0, 0, 0);
	s.hemi.intensity = out ? 1 : .9;
	s.hemi.color.set(out ? "#7f9bd0" : "#a3a8b4");
	s.key.intensity = out ? 2.5 : 1.7;
	s.key.color.set(out ? "#dbe7ff" : "#ffd9b0");
	s.lamp.color.set(name === "yard" ? "#ff7a2e" : "#ffb469");
	s.lamp.intensity = story ? 24 : 70;
	s.key.position.set(6, 12, 5);
	s.key.target.position.set(0, 0, 0);
	s.lamp.position.set(8.5, 4, -3);
	s.scene.fog.color.set(out ? "#0b1220" : "#0a0c10");
	s.scene.fog.density = story ? .014 : .026;
	const wide = name === "town" ? 17 : reach0(s);
	sun = name === "town" ? [
		-8,
		11,
		9
	] : [
		6,
		12,
		5
	];
	if (name === "town") {
		s.hemi.intensity = 1.5;
		s.hemi.color.set("#ffe6cc");
		s.key.intensity = 3.1;
		s.key.color.set("#ffcf96");
		s.lamp.intensity = 0;
		s.scene.fog.color.set("#e9b98c");
		s.scene.fog.density = .007;
	}
	const c = s.key.shadow.camera;
	if (c.right !== wide) {
		c.left = c.bottom = -wide;
		c.right = c.top = wide;
		c.updateProjectionMatrix();
	}
	s.scene.background.copy(s.scene.fog.color);
	E.walls = name === "drain" ? [
		[
			0,
			-9.6,
			13,
			1.1,
			8
		],
		[
			-11.8,
			2,
			1.1,
			12,
			8
		],
		[
			11.8,
			2,
			1.1,
			12,
			8
		],
		[
			0,
			13,
			13,
			.7,
			8
		]
	] : null;
}
/** The light and the weather of one place, on top of `place`. */
function mood(k) {
	const s = E.app.stage;
	s.hemi.color.set(k.hemi[0]);
	s.hemi.intensity = k.hemi[1];
	s.key.color.set(k.key[0]);
	s.key.intensity = k.key[1];
	s.lamp.intensity = k.lamp;
	s.scene.fog.color.set(k.fog[0]);
	s.scene.fog.density = k.fog[1];
	s.scene.background.copy(s.scene.fog.color);
}
/** A small picture of a character's head for the talk box. */
function portrait(rig, dist) {
	const { stage } = E.app;
	const s = new Scene();
	s.environment = stage.scene.environment;
	s.background = new Color("#1b2740");
	const k = new DirectionalLight("#ffe6c8", 3);
	k.position.set(2, 3, 4);
	const f = new DirectionalLight("#5aa0ff", 1.6);
	f.position.set(-4, 2, 1);
	s.add(k, f, rig.root);
	rig.root.updateMatrixWorld(true);
	const head = rig.where("face", new Vector3());
	const c = new PerspectiveCamera(26, 1, .1, 30);
	c.position.set(head.x + dist * .35, head.y + dist * .08, head.z + dist);
	c.lookAt(head);
	const r = stage.renderer;
	const on = E.lite.uLitOn.value;
	E.lite.uLitOn.value = 0;
	r.setPixelRatio(1);
	r.setSize(176, 176, false);
	r.render(s, c);
	E.lite.uLitOn.value = on;
	const url = r.domElement.toDataURL("image/jpeg", .85);
	stage.resize(stage.w, stage.h);
	s.remove(rig.root);
	return url;
}
/** The storm drain, dressed for a fight. Built once, the first time it is needed. */
function drainSet() {
	const { stage } = E.app;
	if (stage.drainSet.children.length) return;
	const b = new PropBuilder();
	const wall = "#4a4d52";
	const put = (w, h, d, x, y, z, c = wall) => {
		b.add(rbox$2(w, h, d, .08), c, [
			.62,
			.05,
			0,
			1
		], {
			x,
			y,
			z
		});
	};
	for (let i = -3; i <= 3; i++) {
		put(3.9, 7, 1, i * 4, 3.5, -9.5);
		put(.7, 7.4, 1.5, i * 4 + 2, 3.7, -9.3, "#3a3d42");
		for (const s of [-1, 1]) {
			put(1, 7, 3.9, s * 11.6, 3.5, i * 4 + 2);
			put(1.5, 7.4, .7, s * 11.4, 3.7, i * 4, "#3a3d42");
		}
		put(3.9, 7, 1, i * 4, 3.5, 13);
	}
	put(24, .5, 1.6, 0, .25, -8.4, "#55585c");
	for (const y of [2.6, 3.1]) b.add(cyl$1(.16, .16, 23, 12), "#8a5a32", STEEL, {
		y,
		z: -8.75,
		rz: Math.PI / 2
	});
	b.add(cyl$1(.34, .34, 23, 16), "#5b6a5e", STEEL, {
		y: 4.4,
		z: -8.6,
		rz: Math.PI / 2
	});
	for (const x of [
		-7,
		.4,
		7.6
	]) b.add(ring$1(.5, .09), "#b5521f", PAINT, {
		x,
		y: 3.1,
		z: -8.5
	}).add(rbox$2(.5, .22, .16, .04), "#ffa24a", glow(5), {
		x: x + 2,
		y: 5.2,
		z: -8.9
	});
	for (const s of [-1, 1]) for (const z of [-5, 3]) b.add(rbox$2(.16, .22, .5, .04), "#ffa24a", glow(5), {
		x: s * 10.95,
		y: 4.4,
		z
	});
	b.add(ring$1(2.1, .22, 34), "#6a6d72", [
		.7,
		0,
		0,
		1
	], {
		x: -4.5,
		y: 2.1,
		z: -8.9
	}).add(cyl$1(2.05, 2.05, .1, 34), "#04050a", RUBBER, {
		x: -4.5,
		y: 2.1,
		z: -8.95,
		rx: Math.PI / 2
	});
	for (let i = -2; i <= 2; i++) b.add(cyl$1(.05, .05, 4, 8), "#7d828c", STEEL, {
		x: -4.5 + i * .75,
		y: 2.1,
		z: -8.75
	});
	const m = b.build("#ff9a4a", .12);
	m.receiveShadow = true;
	stage.drainSet.add(m);
	stage.drainSet.add(sign$1({
		text: "OUTFALL 4",
		sub: "NO DUMPING. NO SWIMMING. NO REFUNDS.",
		color: "#d6a531",
		w: 3.4,
		h: 1,
		box: true
	}, 3.6, 1.7, -8.6, .6));
	for (const x of [
		-5,
		2.4,
		9.4
	]) stage.drainSet.add(halo(5, "#7a4316", x, 5, -8.5));
}
function sign$1(s, x, y, z, k = 1.5) {
	const q = new Mesh(new PlaneGeometry(s.w, s.h), new MeshBasicMaterial({
		map: texture(signCanvas(s)),
		color: new Color(k, k, k),
		fog: false
	}));
	q.position.set(x, y, z);
	q.userData.own = true;
	return q;
}
var dot = null;
function halo(size, color, x, y, z) {
	const h = new Mesh(new PlaneGeometry(size, size), new MeshBasicMaterial({
		map: dot ??= glowDot(),
		color,
		transparent: true,
		blending: THREE_ADD,
		depthWrite: false,
		fog: false
	}));
	h.position.set(x, y, z);
	h.userData.halo = [size, color];
	return h;
}
var THREE_ADD = 2;
var Grid = class {
	w;
	h;
	deep = 1.6;
	/** Water up or down. */
	high = true;
	opened = /* @__PURE__ */ new Set();
	down = /* @__PURE__ */ new Set();
	/** Solid letters with nobody there right now: somebody comes later, or has left. You can walk through. */
	empty = /* @__PURE__ */ new Set();
	/** Somebody stands on this letter. To walk past they are as wide as a person, not as wide as the tile. Paths and boxes still go round. */
	full = /* @__PURE__ */ new Set();
	folk = /* @__PURE__ */ new Map();
	/** Tiles where somebody stands whose place is a name and not a letter. */
	stood = /* @__PURE__ */ new Map();
	blocks;
	names = /* @__PURE__ */ new Map();
	def;
	constructor(def) {
		this.def = def;
		this.h = def.rows.length;
		this.w = Math.max(...def.rows.map((r) => r.length));
		def.rows.forEach((row, r) => [...row].forEach((ch, c) => {
			if (/[A-Za-z]/.test(ch) && !this.names.has(ch)) this.names.set(ch, {
				c,
				r
			});
		}));
		for (const [, c, r, o] of def.more ?? []) if (!o?.flat) for (let y = 0; y < (o?.h ?? 1); y++) for (let x = 0; x < (o?.w ?? 1); x++) this.full.add((r + y) * this.w + c + x);
		for (const [id, [c, r]] of Object.entries(def.marks ?? {})) this.names.set(id, {
			c,
			r
		});
		this.blocks = (def.blocks ?? []).map((b) => ({
			id: b.id,
			raft: !!b.raft,
			...this.cell(b.id)
		}));
	}
	ch(c, r) {
		return this.def.rows[r]?.[c] ?? " ";
	}
	cell(id) {
		const p = this.names.get(id);
		if (!p) throw new Error(`No place ${id}`);
		return { ...p };
	}
	at(id) {
		const p = this.cell(id);
		return {
			x: p.c * 2,
			z: p.r * 2
		};
	}
	of(x, z) {
		return {
			c: Math.round(x / 2),
			r: Math.round(z / 2)
		};
	}
	kind(c, r) {
		const k = this.ch(c, r);
		if (k === " ") return "void";
		if (k === "#" || k === "%") return "wall";
		if (k === "~" || this.def.deep?.includes(k)) return "deep";
		return k === "^" ? "ramp" : "floor";
	}
	block(id) {
		return this.blocks.find((b) => b.id === id);
	}
	blockAt(c, r) {
		return this.blocks.find((b) => b.c === c && b.r === r);
	}
	resetBlock(id) {
		Object.assign(this.block(id), this.cell(id));
	}
	passable(c, r) {
		const k = this.kind(c, r);
		if (k === "void" || k === "wall" || this.full.has(r * this.w + c) || this.stood.size && [...this.stood.values()].includes(r * this.w + c)) return false;
		const ch = this.ch(c, r);
		if (this.def.solid?.includes(ch) && !this.empty.has(ch)) return false;
		if (this.def.gates?.includes(ch) && !this.opened.has(ch)) return false;
		const b = this.blockAt(c, r);
		if (b) return b.raft && this.high;
		return !(this.high && (k === "deep" || k === "ramp"));
	}
	/** Ground height at a point. */
	height(x, z) {
		const { c, r } = this.of(x, z);
		const k = this.kind(c, r);
		if (k === "deep") return this.high && this.blockAt(c, r) ? 0 : -this.deep;
		if (k === "ramp") return -this.deep * Math.max(0, Math.min(1, ((r + .5) * 2 - z) / 2));
		return 0;
	}
	/** Free, or only somebody standing on it. */
	/** Something that is only there to look at stands here. */
	taken(c, r) {
		return this.full.has(r * this.w + c);
	}
	roomy(c, r) {
		return this.passable(c, r) || (this.folk.has(this.ch(c, r)) || [...this.stood.values()].includes(r * this.w + c)) && !this.full.has(r * this.w + c) && !this.blockAt(c, r) && this.kind(c, r) === "floor";
	}
	/** Can someone standing at height `y` be here? */
	fits(x, z, y, rad = .42) {
		for (const dx of [-rad, rad]) for (const dz of [-rad, rad]) {
			const p = this.of(x + dx, z + dz);
			if (!this.roomy(p.c, p.r) || Math.abs(this.height(x + dx, z + dz) - y) > .55) return false;
		}
		for (const f of this.folk.values()) if (Math.hypot(f.x - x, f.z - z) < f.r + rad) return false;
		return true;
	}
	/** Can you step from one tile to the next? */
	step(a, b) {
		if (!this.passable(b.c, b.r)) return false;
		const e = .02;
		const mx = (a.c + b.c) / 2 * 2;
		const mz = (a.r + b.r) / 2 * 2;
		const dx = (b.c - a.c) * e;
		const dz = (b.r - a.r) * e;
		if (this.kind(b.c, b.r) === "ramp" && a.c !== b.c) return false;
		if (this.kind(a.c, a.r) === "ramp" && a.c !== b.c) return false;
		return Math.abs(this.height(mx - dx, mz - dz) - this.height(mx + dx, mz + dz)) < .3;
	}
	path(from, to) {
		if (!this.passable(to.c, to.r) && this.roomy(to.c, to.r)) to = [
			[0, 1],
			[1, 0],
			[-1, 0],
			[0, -1]
		].map(([a, d]) => ({
			c: to.c + a,
			r: to.r + d
		})).find((p) => this.passable(p.c, p.r)) ?? to;
		const key = (p) => p.r * this.w + p.c;
		const prev = /* @__PURE__ */ new Map([[key(from), null]]);
		const q = [from];
		for (let p = q.shift(); p; p = q.shift()) {
			if (p.c === to.c && p.r === to.r) {
				const out = [];
				for (let n = p; n; n = prev.get(key(n)) ?? null) out.unshift(n);
				return out;
			}
			for (const [a, d] of [
				[0, -1],
				[1, 0],
				[0, 1],
				[-1, 0]
			]) {
				const n = {
					c: p.c + a,
					r: p.r + d
				};
				if (!prev.has(key(n)) && this.step(p, n)) {
					prev.set(key(n), p);
					q.push(n);
				}
			}
		}
		return null;
	}
	/** Moves a block one tile, with the person holding it. Returns where that person ends up, or null if something is in the way. */
	shove(id, who, dc, dr) {
		const b = this.block(id);
		if (b.raft && this.high) return null;
		const to = {
			c: b.c + dc,
			r: b.r + dr
		};
		const me = {
			c: who.c + dc,
			r: who.r + dr
		};
		const same = (p, q) => p.c === q.c && p.r === q.r;
		const ok = (p) => this.kind(p.c, p.r) === this.kind(b.c, b.r) && (same(p, b) || this.passable(p.c, p.r));
		if (same(to, who)) {
			if (!ok(me)) return null;
		} else if (!ok(to)) return null;
		b.c = to.c;
		b.r = to.r;
		return me;
	}
};
// src/look.ts
/** What places are made of. Every place has a skin: its floor, its walls, its light and its weather.
*  The floor is two pictures: a small one that repeats (grain, joints, boards) and one as big as the whole place, on which
*  dirt, puddles, painted lines, shadows under things and wear are painted. Lamps are painted too, into a third picture
*  that every surface and every person in the place looks up, so a hundred lamps cost as much as none. */
var NIGHT$1 = {
	hemi: ["#7d8ba8", .66],
	key: ["#a9bbdc", 1.2],
	fog: ["#0a0f18", .012],
	lamp: 15
};
var skin = (s) => ({
	...NIGHT$1,
	lit: 3,
	...s
});
var SKINS = {
	yard: skin({
		lit: 6.5,
		ground: "concrete",
		floor: "#626870",
		dirt: "#23272c",
		wet: .8,
		wear: .8,
		wall: "fence",
		tint: "#8d959f",
		cap: "#5a6068",
		trim: "#7b838d",
		out: "#1c2229"
	}),
	drain: skin({
		ground: "concrete",
		floor: "#5a5650",
		dirt: "#1d1c19",
		wet: 1,
		wear: 1,
		wall: "brick",
		tint: "#8a7566",
		cap: "#0d0e11",
		trim: "#4f4a43",
		hemi: ["#8d94a4", .5],
		key: ["#ffd9b0", .9],
		fog: ["#08090c", .018]
	}),
	market: skin({
		ground: "planks",
		floor: "#76583e",
		dirt: "#221812",
		wet: .55,
		wear: 1,
		wall: "concrete",
		tint: "#7d7873",
		cap: "#0e0d0e",
		trim: "#57504a",
		hemi: ["#8a86a0", .42],
		key: ["#a9b4d8", .7],
		fog: ["#0c0a0d", .012],
		lamp: 14,
		lit: 3.6
	}),
	low: skin({
		ground: "pavers",
		floor: "#5f5b57",
		dirt: "#1b1b1a",
		wet: 1,
		wear: 1,
		wall: "brick",
		tint: "#8b6f5e",
		cap: "#0c0d0f",
		trim: "#4a453f",
		hemi: ["#7f8ba0", .42],
		key: ["#c9d2e6", .7],
		fog: ["#080a0d", .017],
		lit: 3.4
	}),
	lot: skin({
		lit: 8.5,
		ground: "asphalt",
		floor: "#4b4f56",
		dirt: "#15181d",
		wet: .9,
		wear: 1,
		wall: "fence",
		tint: "#8a929c",
		cap: "#5c636c",
		trim: "#8a929c",
		out: "#14181e"
	}),
	sub: skin({
		lit: 6,
		ground: "gravel",
		floor: "#6c6f72",
		dirt: "#23272b",
		wet: .4,
		wear: .4,
		wall: "fence",
		tint: "#97a0a8",
		cap: "#6a7178",
		trim: "#9aa2aa",
		out: "#1a1f24"
	}),
	ward: skin({
		ground: "vinyl",
		floor: "#8fa3a6",
		dirt: "#6d7c80",
		wet: 0,
		wear: .2,
		wall: "clean",
		tint: "#c9d3d1",
		cap: "#10151a",
		trim: "#5f8f92",
		hemi: ["#9fb6c8", .42],
		key: ["#cfe0f0", .75],
		fog: ["#0a1015", .01],
		lamp: 12,
		lit: 3
	}),
	flats: skin({
		ground: "tiles",
		floor: "#7d6f63",
		dirt: "#2a231d",
		wet: .1,
		wear: .9,
		wall: "plaster",
		tint: "#c4b596",
		cap: "#100e0d",
		trim: "#6b5a48",
		hemi: ["#a39a94", .4],
		key: ["#e6d3b8", .65],
		fog: ["#0c0a09", .013],
		lit: 3.4
	}),
	cold: skin({
		ground: "raised",
		floor: "#b8c4cc",
		dirt: "#7f8f9c",
		wet: 0,
		wear: .15,
		wall: "cold",
		tint: "#c3d2dc",
		cap: "#0b1118",
		trim: "#6fa9c4",
		hemi: ["#9cc4e6", .45],
		key: ["#cfe6ff", .7],
		fog: ["#0a1620", .016],
		lamp: 9,
		lit: 2.8
	}),
	port: skin({
		lit: 8.5,
		ground: "asphalt",
		floor: "#4c5159",
		dirt: "#171b21",
		wet: 1,
		wear: .9,
		wall: "fence",
		tint: "#8f979f",
		cap: "#6a7077",
		trim: "#8f979f",
		out: "#10161d"
	}),
	wharf: skin({
		lit: 6.5,
		ground: "concrete",
		floor: "#5f646b",
		dirt: "#1d2126",
		wet: .8,
		wear: 1,
		wall: "fence",
		tint: "#8f979f",
		cap: "#6a7077",
		trim: "#c79a1c",
		out: "#0c1a24"
	}),
	customs: skin({
		ground: "terrazzo",
		floor: "#8f897e",
		dirt: "#5f584e",
		wet: 0,
		wear: .25,
		wall: "panel",
		tint: "#b9b29c",
		cap: "#11110f",
		trim: "#4f6b58",
		hemi: ["#c2c0b4", .48],
		key: ["#fff0d4", .7],
		fog: ["#0e0e0c", .01],
		lamp: 12,
		lit: 2.8
	}),
	office: skin({
		ground: "carpet",
		floor: "#6d5f57",
		dirt: "#3a302a",
		wet: 0,
		wear: .15,
		wall: "panel",
		tint: "#cfc6b4",
		cap: "#0f1114",
		trim: "#8a6a48",
		hemi: ["#bfc6cc", .45],
		key: ["#ffeed2", .7],
		fog: ["#0c0e11", .01],
		lamp: 12,
		lit: 2.8
	}),
	crane: skin({
		lit: 5,
		ground: "steel",
		floor: "#5b626a",
		dirt: "#1e2226",
		wet: .7,
		wear: 1,
		wall: "steel",
		tint: "#c07a34",
		cap: "#0c0f13",
		trim: "#d9822a",
		hemi: ["#7f9cc4", .5],
		key: ["#b7cdf0", 1],
		fog: ["#0a1119", .013]
	}),
	ship: skin({
		ground: "steel",
		floor: "#5f4b44",
		dirt: "#1f1613",
		wet: .6,
		wear: 1,
		wall: "steel",
		tint: "#7d8f86",
		cap: "#0c0c0e",
		trim: "#8a5f3c",
		hemi: ["#86a0b0", .4],
		key: ["#bcd6e6", .65],
		fog: ["#080c10", .017],
		lit: 3.4
	}),
	home: skin({
		lit: 3.2,
		ground: "planks",
		floor: "#b8895c",
		dirt: "#8a6440",
		wet: 0,
		wear: .05,
		wall: "home",
		top: "#c9b594",
		tint: "#f3e6cc",
		cap: "#2a221c",
		trim: "#fbf6ea",
		hemi: ["#fff0dc", .75],
		key: ["#ffdca8", 1.25],
		fog: ["#1a1410", .008],
		lamp: 8
	}),
	works: skin({
		lit: 2.6,
		ground: "vinyl",
		floor: "#9fb3b2",
		dirt: "#6f8284",
		wet: 0,
		wear: .12,
		wall: "clean",
		top: "#7f9296",
		tint: "#d6e0de",
		cap: "#10151a",
		trim: "#f0a8b8",
		hemi: ["#cfe2ea", .42],
		key: ["#ffeadf", .85],
		fog: ["#10181c", .008],
		lamp: 9
	}),
	voices: skin({
		lit: 3.4,
		ground: "vinyl",
		floor: "#6f8288",
		dirt: "#3f4e54",
		wet: 0,
		wear: .1,
		wall: "clean",
		top: "#4a5a60",
		tint: "#a9bcc2",
		cap: "#0b1014",
		trim: "#7fa9b4",
		hemi: ["#a9c8d8", .34],
		key: ["#cfe2f0", .55],
		fog: ["#080d11", .014],
		lamp: 8
	}),
	backsky: skin({
		lit: 5.5,
		ground: "steel",
		floor: "#59626b",
		dirt: "#1c2126",
		wet: 1,
		wear: .9,
		wall: "fence",
		tint: "#8f979f",
		cap: "#3a4048",
		trim: "#e0b45a",
		hemi: ["#6f86b0", .62],
		key: ["#ffb36a", 1.5],
		fog: ["#0a1020", .011],
		lamp: 13
	}),
	hold: skin({
		ground: "steel",
		floor: "#46535c",
		dirt: "#141b20",
		wet: .5,
		wear: 1,
		wall: "steel",
		tint: "#6f8894",
		cap: "#090d11",
		trim: "#6fa9c4",
		hemi: ["#7fa8c8", .4],
		key: ["#b4dcf4", .6],
		fog: ["#07101a", .02],
		lit: 3.2
	})
};
var rand$1 = (seed) => {
	let s = seed >>> 0;
	return () => {
		s = s + 0x6d2b79f5 >>> 0;
		let t = Math.imul(s ^ s >>> 15, 1 | s);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
};
function paper$1(w, h, f) {
	const c = document.createElement("canvas");
	c.width = w;
	c.height = h;
	f(c.getContext("2d", { willReadFrequently: true }));
	return c;
}
var grey = (v, a = 1) => {
	const g = Math.max(0, Math.min(255, Math.round(v)));
	return `rgba(${g},${g},${g},${a})`;
};
/** Draws near an edge appear on the other side too, so the picture repeats without a seam. */
var round = (w, h, f) => {
	for (const x of [
		0,
		-w,
		w
	]) for (const y of [
		0,
		-h,
		h
	]) f(x, y);
};
function grain(c, w, h, r, k) {
	const d = c.getImageData(0, 0, w, h);
	for (let i = 0; i < d.data.length; i += 4) {
		const v = (r() + r() - 1) * k;
		d.data[i] += v;
		d.data[i + 1] += v;
		d.data[i + 2] += v;
	}
	c.putImageData(d, 0, 0);
}
var half = (c) => paper$1(c.width / 2, c.height / 2, (x) => x.drawImage(c, 0, 0, c.width / 2, c.height / 2));
/** How bumpy a surface is, from how light its picture is. */
function bumps(src, k) {
	const { width: w, height: h } = src;
	const a = src.getContext("2d").getImageData(0, 0, w, h).data;
	return paper$1(w, h, (c) => {
		const o = c.createImageData(w, h);
		const at = (x, y) => a[((y + h) % h * w + (x + w) % w) * 4 + 1] / 255;
		for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
			const dx = (at(x - 1, y) - at(x + 1, y)) * k;
			const dy = (at(x, y + 1) - at(x, y - 1)) * k;
			const l = 1 / Math.hypot(dx, dy, 1);
			const i = (y * w + x) * 4;
			o.data[i] = (dx * l * .5 + .5) * 255;
			o.data[i + 1] = (dy * l * .5 + .5) * 255;
			o.data[i + 2] = (l * .5 + .5) * 255;
			o.data[i + 3] = 255;
		}
		c.putImageData(o, 0, 0);
	});
}
/** Metres one picture covers, how rough it is, how deep the bumps are, and how to draw it on 512 dots in greys around 128. */
var GROUND = {
	asphalt: [
		3,
		.86,
		1.5,
		(c, r) => {
			for (let i = 0; i < 2600; i++) {
				c.fillStyle = grey(r() < .55 ? 95 + r() * 30 : 140 + r() * 45, .55);
				const x = r() * 512, y = r() * 512, s = .8 + r() * 1.8;
				round(512, 512, (a, b) => {
					c.beginPath();
					c.arc(x + a, y + b, s, 0, 7);
					c.fill();
				});
			}
			c.lineWidth = 1.4;
			for (let i = 0; i < 4; i++) {
				let x = r() * 512, y = r() * 512, t = r() * 6;
				c.strokeStyle = grey(58, .75);
				c.beginPath();
				c.moveTo(x, y);
				for (let k = 0; k < 16; k++) {
					t += (r() - .5) * 1.1;
					x += Math.cos(t) * 9;
					y += Math.sin(t) * 9;
					c.lineTo(x, y);
				}
				c.stroke();
			}
			grain(c, 512, 512, r, 26);
		}
	],
	concrete: [
		4,
		.78,
		1.2,
		(c, r) => {
			for (let i = 0; i < 60; i++) {
				const x = r() * 512, y = r() * 512, s = 20 + r() * 70;
				const g = c.createRadialGradient(x, y, 0, x, y, s);
				const v = r() < .5 ? 108 : 146;
				g.addColorStop(0, grey(v, .35));
				g.addColorStop(1, grey(v, 0));
				c.fillStyle = g;
				c.fillRect(x - s, y - s, s * 2, s * 2);
			}
			for (let i = 0; i < 90; i++) {
				c.fillStyle = grey(80, .7);
				c.beginPath();
				c.arc(r() * 512, r() * 512, .7 + r() * 1.4, 0, 7);
				c.fill();
			}
			for (let i = 0; i < 3; i++) {
				let x = r() * 512, y = r() * 512, t = r() * 6;
				c.strokeStyle = grey(70, .7);
				c.lineWidth = 1;
				c.beginPath();
				c.moveTo(x, y);
				for (let k = 0; k < 14; k++) {
					t += r() - .5;
					x += Math.cos(t) * 8;
					y += Math.sin(t) * 8;
					c.lineTo(x, y);
				}
				c.stroke();
			}
			c.fillStyle = grey(52);
			c.fillRect(0, 0, 512, 3);
			c.fillRect(0, 0, 3, 512);
			c.fillStyle = grey(165, .8);
			c.fillRect(0, 3, 512, 2);
			c.fillRect(3, 0, 2, 512);
			grain(c, 512, 512, r, 12);
		}
	],
	planks: [
		4,
		.66,
		2.2,
		(c, r) => {
			for (let i = 0; i < 16; i++) {
				const y = i * 32;
				const cut = 40 + r() * 430;
				for (const [x, w] of [[0, cut], [cut, 512 - cut]]) {
					const v = 100 + r() * 58;
					c.fillStyle = grey(v);
					c.fillRect(x, y, w, 32);
					for (let k = 0; k < 9; k++) {
						c.fillStyle = grey(v + (r() - .6) * 44, .5);
						const q = y + 2 + r() * 28;
						c.fillRect(x, q, w, .7 + r() * 1.5);
					}
					if (r() < .4) {
						const kx = x + r() * w, ky = y + 8 + r() * 16;
						c.fillStyle = grey(v - 40, .8);
						c.beginPath();
						c.ellipse(kx, ky, 5, 3, 0, 0, 7);
						c.fill();
					}
					c.fillStyle = grey(48);
					c.fillRect(x, y, 2.5, 32);
					for (const n of [x + 8, x + w - 6]) for (const m of [8, 24]) {
						c.beginPath();
						c.arc(n, y + m, 1.6, 0, 7);
						c.fill();
					}
				}
				c.fillStyle = grey(30);
				c.fillRect(0, y, 512, 3);
				c.fillStyle = grey(170, .5);
				c.fillRect(0, y + 3, 512, 1.5);
			}
			grain(c, 512, 512, r, 14);
		}
	],
	pavers: [
		2,
		.62,
		2.4,
		(c, r) => {
			c.fillStyle = grey(52);
			c.fillRect(0, 0, 512, 512);
			for (let j = 0; j < 16; j++) for (let i = -1; i < 8; i++) {
				const v = 104 + r() * 52;
				c.fillStyle = grey(v);
				const x = i * 64 + j % 2 * 32;
				const w = v;
				c.beginPath();
				c.roundRect(x + 2, j * 32 + 2, 60, 28, 5);
				c.fill();
				if (i === -1 || i === 7) {
					c.beginPath();
					c.roundRect(x + 2 + (i < 0 ? 512 : -512), j * 32 + 2, 60, 28, 5);
					c.fillStyle = grey(w);
					c.fill();
				}
			}
			grain(c, 512, 512, r, 24);
		}
	],
	vinyl: [
		4,
		.3,
		.25,
		(c, r) => {
			for (let i = 0; i < 2200; i++) {
				c.fillStyle = grey(112 + r() * 36, .45);
				c.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2);
			}
			for (let i = 0; i < 26; i++) {
				c.strokeStyle = grey(96, .22);
				c.lineWidth = 1;
				const x = r() * 512, y = r() * 512;
				c.beginPath();
				c.arc(x, y, 20 + r() * 90, r() * 6, r() * 6 + .5);
				c.stroke();
			}
			for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) if ((i + j) % 2) {
				c.fillStyle = grey(112, .4);
				c.fillRect(i * 128, j * 128, 128, 128);
			}
			c.fillStyle = grey(84, .8);
			for (let i = 0; i < 4; i++) {
				c.fillRect(0, i * 128, 512, 2);
				c.fillRect(i * 128, 0, 2, 512);
			}
		}
	],
	raised: [
		2.4,
		.34,
		1,
		(c, r) => {
			for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
				c.fillStyle = grey(126 + (r() - .5) * 12);
				c.fillRect(i * 128, j * 128, 128, 128);
				if (i === 1 && j === 0 || i === 3 && j === 2) {
					c.fillStyle = grey(38);
					for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
						c.beginPath();
						c.arc(i * 128 + 16 + x * 12, j * 128 + 16 + y * 12, 3.4, 0, 7);
						c.fill();
					}
				}
				c.strokeStyle = grey(66);
				c.lineWidth = 3;
				c.strokeRect(i * 128, j * 128, 128, 128);
				c.strokeStyle = grey(160, .6);
				c.lineWidth = 1;
				c.strokeRect(i * 128 + 2.5, j * 128 + 2.5, 123, 123);
			}
			grain(c, 512, 512, r, 7);
		}
	],
	steel: [
		4,
		.5,
		2,
		(c, r) => {
			for (let i = 0; i < 40; i++) {
				const x = r() * 512, y = r() * 512, s = 14 + r() * 60;
				const g = c.createRadialGradient(x, y, 0, x, y, s);
				g.addColorStop(0, grey(r() < .6 ? 100 : 150, .4));
				g.addColorStop(1, grey(128, 0));
				c.fillStyle = g;
				c.fillRect(x - s, y - s, s * 2, s * 2);
			}
			c.lineCap = "round";
			c.lineWidth = 4;
			for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
				const X = x * 32 + 16, Y = y * 32 + 16, s = (x + y) % 2 ? 1 : -1;
				c.strokeStyle = grey(86, .55);
				c.beginPath();
				c.moveTo(X - 7, Y - 5 * s + 2);
				c.lineTo(X + 7, Y + 5 * s + 2);
				c.stroke();
				c.strokeStyle = grey(168, .6);
				c.beginPath();
				c.moveTo(X - 7, Y - 5 * s);
				c.lineTo(X + 7, Y + 5 * s);
				c.stroke();
			}
			c.fillStyle = grey(50);
			c.fillRect(0, 0, 512, 4);
			c.fillRect(0, 0, 4, 512);
			c.fillStyle = grey(178, .7);
			c.fillRect(0, 4, 512, 3);
			c.fillRect(4, 0, 3, 512);
			for (let i = 0; i < 16; i++) for (const [x, y] of [[i * 32 + 16, 16], [16, i * 32 + 16]]) {
				c.fillStyle = grey(180);
				c.beginPath();
				c.arc(x, y, 3.4, 0, 7);
				c.fill();
				c.fillStyle = grey(80);
				c.beginPath();
				c.arc(x, y + 2, 2.4, 0, 7);
				c.fill();
			}
			grain(c, 512, 512, r, 16);
		}
	],
	carpet: [
		2,
		.95,
		1,
		(c, r) => {
			for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
				c.fillStyle = grey((i + j) % 2 ? 122 : 134);
				c.fillRect(i * 128, j * 128, 128, 128);
				for (let k = 0; k < 42; k++) {
					c.fillStyle = grey(100 + r() * 60, .3);
					(i + j) % 2 ? c.fillRect(i * 128 + r() * 126, j * 128, 1.6, 128) : c.fillRect(i * 128, j * 128 + r() * 126, 128, 1.6);
				}
			}
			grain(c, 512, 512, r, 34);
		}
	],
	grass: [
		3,
		.95,
		2.2,
		(c, r) => {
			c.fillStyle = grey(112);
			c.fillRect(0, 0, 512, 512);
			for (let i = 0; i < 70; i++) {
				const x = r() * 512, y = r() * 512, s = 20 + r() * 60;
				const g = c.createRadialGradient(x, y, 0, x, y, s);
				g.addColorStop(0, grey(r() < .5 ? 92 : 146, .4));
				g.addColorStop(1, grey(128, 0));
				c.fillStyle = g;
				round(512, 512, (a, b) => {
					c.save();
					c.translate(a, b);
					c.fillRect(x - s, y - s, s * 2, s * 2);
					c.restore();
				});
			}
			c.lineCap = "round";
			for (let i = 0; i < 5200; i++) {
				const x = r() * 512, y = r() * 512, t = -1.57 + (r() - .5) * 1.5, l = 6 + r() * 12;
				c.strokeStyle = grey(78 + r() * 108, .62);
				c.lineWidth = 1 + r() * 1.5;
				round(512, 512, (a, b) => {
					if (x + a < -20 || x + a > 532 || y + b < -20 || y + b > 532) return;
					c.beginPath();
					c.moveTo(x + a, y + b);
					c.lineTo(x + a + Math.cos(t) * l, y + b + Math.sin(t) * l);
					c.stroke();
				});
			}
			grain(c, 512, 512, r, 12);
		}
	],
	gravel: [
		2.4,
		.92,
		3,
		(c, r) => {
			c.fillStyle = grey(70);
			c.fillRect(0, 0, 512, 512);
			for (let i = 0; i < 2600; i++) {
				const x = r() * 512, y = r() * 512, s = 4 + r() * 8, t = r() * 3, v = 84 + r() * 100, q = .6 + r() * .35;
				round(512, 512, (a, b) => {
					if (x + a < -14 || x + a > 526 || y + b < -14 || y + b > 526) return;
					c.fillStyle = grey(44, .6);
					c.beginPath();
					c.ellipse(x + a + 1, y + b + 2, s, s * q, t, 0, 7);
					c.fill();
					c.fillStyle = grey(v);
					c.beginPath();
					c.ellipse(x + a, y + b, s, s * q, t, 0, 7);
					c.fill();
				});
			}
			grain(c, 512, 512, r, 16);
		}
	],
	tiles: [
		2.4,
		.42,
		1.4,
		(c, r) => {
			c.fillStyle = grey(66);
			c.fillRect(0, 0, 512, 512);
			const n = 8, s = 512 / n;
			for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
				c.fillStyle = grey(((i + j) % 2 ? 104 : 146) + (r() - .5) * 16);
				c.fillRect(i * s + 1.5, j * s + 1.5, 61, 61);
				if (r() < .07) {
					c.strokeStyle = grey(60, .8);
					c.lineWidth = 1.3;
					c.beginPath();
					c.moveTo(i * s + r() * s, j * s + 2);
					c.lineTo(i * s + r() * s, j * s + s - 2);
					c.stroke();
				}
			}
			grain(c, 512, 512, r, 10);
		}
	],
	terrazzo: [
		3,
		.3,
		.3,
		(c, r) => {
			for (let i = 0; i < 3400; i++) {
				c.fillStyle = grey(r() < .5 ? 92 + r() * 24 : 140 + r() * 50, .7);
				const x = r() * 512, y = r() * 512, s = 1.5 + r() * 3.6;
				c.beginPath();
				c.moveTo(x, y - s);
				c.lineTo(x + s, y + s * .3);
				c.lineTo(x - s * .7, y + s);
				c.fill();
			}
			c.fillStyle = grey(176);
			c.fillRect(0, 0, 512, 3);
			c.fillRect(0, 0, 3, 512);
		}
	]
};
/** Walls: 8 metres wide and 4 high, in color. Greys are tinted by the skin. */
var WALLS = {
	brick: [
		.85,
		2.4,
		(c, r) => {
			c.fillStyle = "#6b625a";
			c.fillRect(0, 0, 1024, 512);
			for (let j = 0; j < 52; j++) for (let i = -1; i < 33; i++) {
				const v = 168 + r() * 62;
				c.fillStyle = `rgb(${v},${v * (.86 + r() * .08)},${v * (.78 + r() * .08)})`;
				c.fillRect(i * 32 + j % 2 * 16 + 1, j * 9.85 + 1, 30, 8);
			}
			streaks(c, r, 34, "30,28,24");
			grain(c, 1024, 512, r, 20);
		}
	],
	concrete: [
		.85,
		1.2,
		(c, r) => {
			c.fillStyle = "#c4c2be";
			c.fillRect(0, 0, 1024, 512);
			blots(c, r, 70);
			for (let i = 0; i < 4; i++) {
				c.fillStyle = "rgba(40,38,36,.75)";
				c.fillRect(i * 256, 0, 3, 512);
				for (const x of [48, 208]) for (const y of [
					90,
					256,
					420
				]) {
					c.fillStyle = "rgba(40,38,36,.8)";
					c.beginPath();
					c.arc(i * 256 + x, y, 5, 0, 7);
					c.fill();
					c.fillStyle = "rgba(250,250,250,.35)";
					c.beginPath();
					c.arc(i * 256 + x, y + 2, 3, 0, 7);
					c.fill();
				}
			}
			c.fillStyle = "rgba(40,38,36,.7)";
			c.fillRect(0, 168, 1024, 2);
			c.fillRect(0, 340, 1024, 2);
			streaks(c, r, 46, "36,32,28");
			grain(c, 1024, 512, r, 14);
		}
	],
	ribbed: [
		.6,
		3,
		(c, r) => {
			for (let i = 0; i < 64; i++) {
				const g = c.createLinearGradient(i * 16, 0, i * 16 + 16, 0);
				g.addColorStop(0, "#8d8d8d");
				g.addColorStop(.35, "#e6e6e6");
				g.addColorStop(.7, "#cfcfcf");
				g.addColorStop(1, "#7c7c7c");
				c.fillStyle = g;
				c.fillRect(i * 16, 0, 16, 512);
			}
			c.fillStyle = "rgba(40,40,40,.6)";
			c.fillRect(0, 170, 1024, 3);
			c.fillRect(0, 340, 1024, 3);
			streaks(c, r, 40, "96,52,26");
			grain(c, 1024, 512, r, 10);
		}
	],
	clean: [
		.45,
		.8,
		(c, r) => {
			c.fillStyle = "#eef0ee";
			c.fillRect(0, 0, 1024, 512);
			blots(c, r, 24, .12);
			c.fillStyle = "rgba(96,160,158,.55)";
			c.fillRect(0, 372, 1024, 140);
			c.fillStyle = "#f7f8f6";
			c.fillRect(0, 362, 1024, 12);
			c.fillStyle = "rgba(30,50,54,.4)";
			c.fillRect(0, 374, 1024, 4);
			c.fillStyle = "#4c5d60";
			c.fillRect(0, 494, 1024, 18);
			for (let i = 0; i < 6; i++) {
				c.fillStyle = "rgba(60,76,80,.45)";
				c.fillRect(i * 170.6, 0, 2, 362);
			}
			for (let i = 0; i < 50; i++) {
				c.fillStyle = "rgba(40,40,40,.18)";
				c.fillRect(r() * 1024, 400 + r() * 80, 8 + r() * 40, 1 + r() * 2);
			}
			grain(c, 1024, 512, r, 5);
		}
	],
	home: [
		.7,
		.5,
		(c, r) => {
			c.fillStyle = "#f7efdf";
			c.fillRect(0, 0, 1024, 512);
			for (let i = 0; i < 1024; i += 64) {
				c.fillStyle = "rgba(214,170,120,.16)";
				c.fillRect(i, 0, 32, 330);
			}
			c.fillStyle = "#fffdf6";
			c.fillRect(0, 330, 1024, 182);
			c.fillStyle = "rgba(120,96,70,.35)";
			c.fillRect(0, 342, 1024, 3);
			for (let i = 0; i < 1024; i += 42.67) {
				c.fillStyle = "rgba(120,96,70,.28)";
				c.fillRect(i, 346, 2.5, 146);
			}
			c.fillStyle = "rgba(120,96,70,.35)";
			c.fillRect(0, 490, 1024, 3);
			grain(c, 1024, 512, r, 4);
		}
	],
	plaster: [
		.8,
		.9,
		(c, r) => {
			c.fillStyle = "#efe6d2";
			c.fillRect(0, 0, 1024, 512);
			blots(c, r, 60, .3);
			c.fillStyle = "rgba(70,104,92,.82)";
			c.fillRect(0, 330, 1024, 182);
			c.fillStyle = "rgba(38,58,52,.9)";
			c.fillRect(0, 326, 1024, 6);
			for (let i = 0; i < 22; i++) {
				const x = r() * 1024, y = 40 + r() * 440;
				c.fillStyle = "rgba(150,136,118,.95)";
				c.beginPath();
				for (let k = 0; k < 9; k++) {
					const t = k / 9 * 6.28, q = 6 + r() * 26;
					c.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q * .7);
				}
				c.fill();
			}
			c.fillStyle = "#4a3b2e";
			c.fillRect(0, 490, 1024, 22);
			streaks(c, r, 34, "80,62,40");
			grain(c, 1024, 512, r, 10);
		}
	],
	steel: [
		.5,
		1.8,
		(c, r) => {
			c.fillStyle = "#d6d6d4";
			c.fillRect(0, 0, 1024, 512);
			blots(c, r, 60, .3);
			c.fillStyle = "rgba(110,42,30,.75)";
			c.fillRect(0, 410, 1024, 102);
			for (let i = 0; i < 8; i++) {
				const x = i * 128;
				const g = c.createLinearGradient(x, 0, x + 22, 0);
				g.addColorStop(0, "#f2f2f0");
				g.addColorStop(.5, "#b4b4b2");
				g.addColorStop(1, "#5c5c5a");
				c.fillStyle = g;
				c.fillRect(x, 0, 22, 512);
				for (let y = 18; y < 512; y += 34) {
					c.fillStyle = "#8a8a88";
					c.beginPath();
					c.arc(x + 34, y, 3, 0, 7);
					c.fill();
					c.fillStyle = "rgba(255,255,255,.6)";
					c.beginPath();
					c.arc(x + 33, y - 1, 1.4, 0, 7);
					c.fill();
				}
			}
			c.fillStyle = "rgba(40,40,40,.6)";
			c.fillRect(0, 172, 1024, 3);
			c.fillStyle = "rgba(255,255,255,.4)";
			c.fillRect(0, 175, 1024, 2);
			streaks(c, r, 70, "104,54,26");
			grain(c, 1024, 512, r, 12);
		}
	],
	panel: [
		.55,
		1,
		(c, r) => {
			c.fillStyle = "#ece8dc";
			c.fillRect(0, 0, 1024, 512);
			for (let i = 0; i < 1024; i += 16) {
				c.fillStyle = "rgba(120,112,92,.07)";
				c.fillRect(i, 0, 8, 340);
			}
			c.fillStyle = "#7d5a3c";
			c.fillRect(0, 340, 1024, 172);
			for (let i = 0; i < 8; i++) {
				c.fillStyle = "rgba(40,24,12,.55)";
				c.fillRect(i * 128 + 10, 362, 108, 120);
				c.fillStyle = "#8d6846";
				c.fillRect(i * 128 + 14, 366, 100, 112);
				for (let k = 0; k < 14; k++) {
					c.fillStyle = "rgba(60,36,18,.16)";
					c.fillRect(i * 128 + 14, 366 + r() * 110, 100, 1.5);
				}
			}
			c.fillStyle = "#a27a52";
			c.fillRect(0, 334, 1024, 10);
			c.fillStyle = "rgba(30,18,10,.6)";
			c.fillRect(0, 344, 1024, 4);
			c.fillStyle = "#4a3322";
			c.fillRect(0, 494, 1024, 18);
			blots(c, r, 18, .12);
			grain(c, 1024, 512, r, 6);
		}
	],
	cold: [
		.35,
		.8,
		(c, r) => {
			c.fillStyle = "#eef4f8";
			c.fillRect(0, 0, 1024, 512);
			for (let i = 0; i < 7; i++) {
				c.fillStyle = "rgba(70,100,124,.6)";
				c.fillRect(i * 146.3, 0, 3, 512);
				c.fillStyle = "rgba(255,255,255,.9)";
				c.fillRect(i * 146.3 + 3, 0, 2, 512);
			}
			c.fillStyle = "rgba(70,150,190,.55)";
			c.fillRect(0, 250, 1024, 10);
			c.fillStyle = "#5c7484";
			c.fillRect(0, 496, 1024, 16);
			for (let i = 0; i < 420; i++) {
				const x = r() * 1024, y = 512 - r() ** 2 * 190;
				c.fillStyle = `rgba(255,255,255,${.25 + r() * .35})`;
				c.beginPath();
				c.arc(x, y, 1 + r() * 5, 0, 7);
				c.fill();
			}
			grain(c, 1024, 512, r, 5);
		}
	]
};
function streaks(c, r, n, rgb) {
	for (let i = 0; i < n; i++) {
		const x = r() * 1024, y = r() * 300, h = 60 + r() * 260;
		const g = c.createLinearGradient(0, y, 0, y + h);
		g.addColorStop(0, `rgba(${rgb},${.12 + r() * .28})`);
		g.addColorStop(1, `rgba(${rgb},0)`);
		c.fillStyle = g;
		c.fillRect(x, y, 2 + r() * 12, h);
	}
}
function blots(c, r, n, k = .22) {
	for (let i = 0; i < n; i++) {
		const x = r() * 1024, y = r() * 512, s = 30 + r() * 110;
		const g = c.createRadialGradient(x, y, 0, x, y, s);
		const v = r() < .55 ? "40,38,36" : "255,255,255";
		g.addColorStop(0, `rgba(${v},${k * (.5 + r() * .5)})`);
		g.addColorStop(1, `rgba(${v},0)`);
		c.fillStyle = g;
		c.fillRect(x - s, y - s, s * 2, s * 2);
	}
}
var made = /* @__PURE__ */ new Map();
var pair = (id, w, h, base, draw, deep, color) => {
	let t = made.get(id);
	if (!t) {
		const c = paper$1(w, h, (x) => {
			x.fillStyle = base;
			x.fillRect(0, 0, w, h);
			draw(x, rand$1(id.length * 97 + id.charCodeAt(0) * 31));
		});
		made.set(id, t = [texture(c, color, true), texture(bumps(w > 512 ? half(c) : c, deep), false, true)]);
		for (const q of t) q.userData = { keep: true };
	}
	return t;
};
/** Soft dirt for everything that stands around: no scratches, no holes. */
var grime = () => {
	const [map, bump] = pair("grime", 512, 512, "#f0f0f0", (c, r) => {
		for (let i = 0; i < 90; i++) {
			const x = r() * 512, y = r() * 512, s = 20 + r() * 80;
			round(512, 512, (a, b) => {
				const g = c.createRadialGradient(x + a, y + b, 0, x + a, y + b, s);
				g.addColorStop(0, `rgba(60,48,38,${.02 + r() * .05})`);
				g.addColorStop(1, "rgba(60,48,38,0)");
				c.fillStyle = g;
				c.fillRect(x + a - s, y + b - s, s * 2, s * 2);
			});
		}
		for (let i = 0; i < 26; i++) {
			const x = r() * 512, y = r() * 512, h = 40 + r() * 120;
			round(512, 512, (a, b) => {
				const g = c.createLinearGradient(0, y + b, 0, y + b + h);
				g.addColorStop(0, "rgba(50,36,26,.12)");
				g.addColorStop(1, "rgba(50,36,26,0)");
				c.fillStyle = g;
				c.fillRect(x + a, y + b, 2 + r() * 5, h);
			});
		}
		grain(c, 512, 512, r, 12);
	}, .5, true);
	return [
		map,
		map,
		bump
	];
};
softenWith((m) => {
	const k = m.material;
	if (!k.userData.u) return;
	[k.map, k.roughnessMap, k.normalMap] = grime();
	k.userData.u.uWorldUv.value = .28;
});
var DOTS = 34;
/** Paints on the floor of a place, in metres. */
var Painter = class {
	g;
	s;
	c;
	w;
	l;
	k;
	rnd = rand$1(7);
	W;
	H;
	constructor(g, s) {
		this.g = g;
		this.s = s;
		this.W = g.w * 2;
		this.H = g.h * 2;
		this.k = Math.min(DOTS, 2048 / Math.max(this.W, this.H));
		const make = (k, fill) => {
			return paper$1(Math.round(this.W * k), Math.round(this.H * k), (x) => {
				x.fillStyle = fill;
				x.fillRect(0, 0, 9999, 9999);
				x.setTransform(k, 0, 0, k, k, k);
			}).getContext("2d");
		};
		this.c = make(this.k, s.floor);
		this.w = make(this.k / 2, "#000");
		this.l = make(8, "#000");
	}
	/** A soft spot. */
	spot(x, y, r, color, a = .5, c = this.c, flat = 1) {
		c.save();
		c.translate(x, y);
		c.scale(1, flat);
		const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
		const [R, G, B] = rgb(color);
		g.addColorStop(0, `rgba(${R},${G},${B},${a})`);
		g.addColorStop(.55, `rgba(${R},${G},${B},${a * .55})`);
		g.addColorStop(1, `rgba(${R},${G},${B},0)`);
		c.fillStyle = g;
		c.fillRect(-r, -r, r * 2, r * 2);
		c.restore();
	}
	/** A blob with an uneven edge: a puddle, a stain, a patch. */
	blob(x, y, r, fill, c = this.c, flat = .7, n = 13) {
		const p = [];
		for (let i = 0; i < n; i++) {
			const t = i / n * Math.PI * 2;
			const q = r * (.68 + this.rnd() * .5);
			p.push([x + Math.cos(t) * q, y + Math.sin(t) * q * flat]);
		}
		c.fillStyle = fill;
		c.beginPath();
		for (let i = 0; i < n; i++) {
			const [a, b] = [p[i], p[(i + 1) % n]];
			const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
			i ? c.quadraticCurveTo(a[0], a[1], m[0], m[1]) : c.moveTo(m[0], m[1]);
		}
		c.quadraticCurveTo(p[0][0], p[0][1], (p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2);
		c.fill();
	}
	puddle(x, y, r) {
		this.w.globalAlpha = .35;
		this.blob(x, y, r * 1.18, "#fff", this.w);
		this.w.globalAlpha = 1;
		this.blob(x, y, r, "#fff", this.w);
	}
	line(pts, color, w = .12, a = .8, dash = []) {
		const { c } = this;
		c.save();
		c.globalAlpha = a;
		c.strokeStyle = color;
		c.lineWidth = w;
		c.setLineDash(dash);
		c.beginPath();
		pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
		c.stroke();
		c.restore();
	}
	box(x, y, w, h, color, a = 1) {
		const { c } = this;
		c.save();
		c.globalAlpha = a;
		c.fillStyle = color;
		c.fillRect(x, y, w, h);
		c.restore();
	}
	/** Yellow and black, for edges you should not cross. */
	hazard(x, y, w, h, a = .85, one = "#d6a531", two = "#1c1d20") {
		const { c } = this;
		c.save();
		c.globalAlpha = a;
		c.beginPath();
		c.rect(x, y, w, h);
		c.clip();
		c.fillStyle = two;
		c.fillRect(x, y, w, h);
		c.fillStyle = one;
		const s = .32;
		for (let i = -h; i < w + h; i += s * 2) {
			c.beginPath();
			c.moveTo(x + i, y + h);
			c.lineTo(x + i + s, y + h);
			c.lineTo(x + i + s + h, y);
			c.lineTo(x + i + h, y);
			c.fill();
		}
		c.restore();
	}
	text(t, x, y, size, color, a = .75, turn = 0) {
		const { c } = this;
		c.save();
		c.translate(x, y);
		c.rotate(turn);
		c.globalAlpha = a;
		c.fillStyle = color;
		c.textAlign = "center";
		c.textBaseline = "middle";
		c.font = `800 ${size}px "Barlow Condensed","Arial Narrow",Impact,sans-serif`;
		c.fillText(t, 0, 0);
		c.restore();
	}
	/** Rubs paint and floor away in small bits, so nothing looks printed. */
	rub(x, y, w, h, n) {
		for (let i = 0; i < n; i++) this.spot(x + this.rnd() * w, y + this.rnd() * h, .08 + this.rnd() * .35, this.s.floor, .55);
	}
	rug(x, y, w, h, a, b) {
		const { c } = this;
		const t = .26;
		const dark = "rgba(0,0,0,.28)";
		this.spot(x + w / 2, y + h / 2 + .1, Math.max(w, h) * .62, "#000", .35, c, h / w);
		this.box(x, y, w, h, b);
		for (let i = 0; i < w / .09; i++) {
			this.box(x + i * .09, y - .1, .04, .1, b, .9);
			this.box(x + i * .09, y + h, .04, .1, b, .9);
		}
		this.box(x + .07, y + .07, w - .14, h - .14, a);
		this.box(x + t, y + t, w - t * 2, h - t * 2, b, .85);
		this.box(x + t + .05, y + t + .05, w - t * 2 - .1, h - t * 2 - .1, a);
		const gem = (X, Y, q, col, k = 1) => {
			c.fillStyle = col;
			c.beginPath();
			c.moveTo(X, Y - q * k);
			c.lineTo(X + q, Y);
			c.lineTo(X, Y + q * k);
			c.lineTo(X - q, Y);
			c.fill();
		};
		for (let i = 1; i < (w - t) / .3; i++) for (const Y of [y + t / 2 + .03, y + h - t / 2 - .03]) gem(x + t / 2 + i * .3, Y, .06, b);
		for (let i = 1; i < (h - t) / .3; i++) for (const X of [x + t / 2 + .03, x + w - t / 2 - .03]) gem(X, y + t / 2 + i * .3, .06, b);
		const X = x + w / 2, Y = y + h / 2, q = Math.min(w, h) * .34;
		for (const [s, col] of [
			[1, b],
			[.9, a],
			[.72, dark],
			[.62, b],
			[.5, a],
			[.26, b]
		]) gem(X, Y, q * 1.5 * s, col, .66);
		c.save();
		c.beginPath();
		c.rect(x + t + .05, y + t + .05, w - t * 2 - .1, h - t * 2 - .1);
		c.clip();
		for (const [cx, cy] of [
			[x + t, y + t],
			[x + w - t, y + t],
			[x + t, y + h - t],
			[x + w - t, y + h - t]
		]) for (const [s, col] of [
			[1, b],
			[.86, a],
			[.5, b],
			[.38, a]
		]) gem(cx, cy, q * s, col, .8);
		c.restore();
		for (let i = 0; i < w * h * 3; i++) this.spot(x + this.rnd() * w, y + this.rnd() * h, .1 + this.rnd() * .5, "#000000", .06);
	}
	/** A thin cable, lying the way cables lie. */
	cable(x, y, X, Y, color = "#121316", w = .05) {
		const { c } = this;
		const n = this.rnd;
		const m = [(x + X) / 2 + (n() - .5) * 1.6, (y + Y) / 2 + (n() - .5) * 1.6];
		for (const [o, col, q] of [[
			.04,
			"rgba(0,0,0,.45)",
			w * 1.8
		], [
			0,
			color,
			w
		]]) {
			c.strokeStyle = col;
			c.lineWidth = q;
			c.beginPath();
			c.moveTo(x, y + o);
			c.bezierCurveTo(x + (n() - .5), y + .6, m[0], m[1] + o, X, Y + o);
			c.stroke();
		}
	}
	grate(x, y, w, h) {
		const { c } = this;
		this.box(x - .06, y - .06, w + .12, h + .12, "#17191c", .9);
		c.fillStyle = "#5c636b";
		const n = Math.round(w / .13);
		for (let i = 0; i < n; i++) c.fillRect(x + i / n * w, y, .06, h);
		c.fillRect(x, y + h / 2 - .03, w, .06);
	}
	/** A lamp: a pool of light that stops at walls. */
	light(x, y, r, color, k = 1) {
		const { l, g } = this;
		l.save();
		l.globalCompositeOperation = "lighter";
		for (const [ox, oy] of [
			[0, 0],
			[.25, .1],
			[-.2, -.2]
		]) {
			l.save();
			l.beginPath();
			for (let i = 0; i <= 56; i++) {
				const t = i / 56 * Math.PI * 2;
				let d = .5;
				for (; d < r; d += .3) {
					const p = g.of(x + ox + Math.cos(t) * d, y + oy + Math.sin(t) * d);
					if (["wall", "void"].includes(g.kind(p.c, p.r))) {
						d += .75;
						break;
					}
				}
				l.lineTo(x + ox + Math.cos(t) * d, y + oy + Math.sin(t) * d);
			}
			l.clip();
			const [R, G, B] = rgb(color);
			const q = l.createRadialGradient(x, y, 0, x, y, r);
			const at = (a) => `rgba(${R},${G},${B},${a * k / 3})`;
			q.addColorStop(0, at(1));
			q.addColorStop(.2, at(.72));
			q.addColorStop(.5, at(.3));
			q.addColorStop(.8, at(.07));
			q.addColorStop(1, at(0));
			l.fillStyle = q;
			l.fillRect(x - r, y - r, r * 2, r * 2);
			l.restore();
		}
		l.restore();
	}
};
var rgb = (c) => {
	const n = parseInt(c.slice(1).length === 3 ? [...c.slice(1)].map((q) => q + q).join("") : c.slice(1, 7), 16);
	return [
		n >> 16,
		n >> 8 & 255,
		n & 255
	];
};
/** Dirt, wear, water and shadows that every place gets, before its own paint goes on. */
function base(p) {
	const { s, rnd } = p;
	const area = p.W * p.H;
	for (let i = 0; i < area / 22; i++) p.spot(rnd() * p.W, rnd() * p.H, 1 + rnd() * 3.4, s.dirt, (.06 + rnd() * .16) * s.wear + .02);
	for (let i = 0; i < area / 26 * s.wear; i++) {
		const x = rnd() * p.W, y = rnd() * p.H, q = .1 + rnd() ** 2 * .55;
		for (let k = 0; k < 4; k++) p.blob(x + (rnd() - .5) * q * 1.6, y + (rnd() - .5) * q, q * (.4 + rnd() * .6), `rgba(${rgb(s.dirt).join(",")},${.05 + rnd() * .12})`);
	}
	for (let i = 0; i < area / 70 * s.wear; i++) {
		const x = rnd() * p.W, y = rnd() * p.H, t = rnd() * 6;
		p.line([[x, y], [x + Math.cos(t) * (.5 + rnd() * 1.6), y + Math.sin(t) * (.5 + rnd() * 1.6)]], s.dirt, .03 + rnd() * .05, .3);
	}
	for (let i = 0; i < area / 60 * s.wet; i++) {
		const x = rnd() * p.W, y = rnd() * p.H;
		const n = 1 + Math.floor(rnd() * 3);
		for (let k = 0; k < n; k++) p.puddle(x + (rnd() - .5) * 2.4, y + (rnd() - .5) * 1.2, .25 + rnd() ** 2 * 1.1);
	}
}
/** Shade in the corners and under things. Painted last, over everything. */
function shade(p, solid) {
	const { g, s, c } = p;
	const wall = (a, b) => ["wall", "void"].includes(g.kind(a, b));
	if (s.wall !== "fence") for (const [blur, a] of [[1.5, .55], [.45, .6]]) {
		c.save();
		c.shadowColor = `rgba(0,0,0,${a})`;
		c.shadowBlur = blur * p.k;
		c.fillStyle = "#000";
		c.beginPath();
		for (let r = 0; r < g.h; r++) for (let q = 0; q < g.w; q++) if (wall(q, r)) c.rect(q * 2 - 1, r * 2 - 1, 2.02, 2.02);
		c.fill();
		c.restore();
	}
	for (let r = 0; r < g.h; r++) for (let q = 0; q < g.w; q++) {
		const k = solid(q, r);
		if (k) {
			p.spot(q * 2, r * 2 + .1, 1.25, "#000000", .34 * k);
			p.spot(q * 2, r * 2 + .1, .75, "#000000", .3 * k);
		}
	}
}
var LIGHT = `vec2 lq = (vW.xz - uLitBox.xy) / uLitBox.zw; vec3 lit = texture2D(uLit, vec2(lq.x, 1.0 - lq.y)).rgb * uLitOn;`;
var MOVE = "#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;";
var laid = /* @__PURE__ */ new Map();
/** The ground of a town: one surface for every tile of a kind, with no seams between them. Kept for as long as the game runs. */
function paveMat(ground) {
	const old = laid.get(ground);
	if (old) return old;
	const [size, rough, deep, draw] = GROUND[ground];
	const [det, nor] = pair(`g-${ground}`, 512, 512, "#808080", draw, deep, false);
	const m = new MeshStandardMaterial({
		map: det,
		normalMap: nor,
		normalScale: new Vector2(.7, .7),
		roughness: rough,
		metalness: 0,
		vertexColors: true
	});
	m.onBeforeCompile = (s) => {
		s.uniforms.uSize = { value: 1 / size };
		s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;\nuniform float uSize;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvMapUv = position.xz * uSize; vNormalMapUv = vMapUv * vec2(1.0, -1.0);").replace("#include <project_vertex>", MOVE);
		s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;").replace("#include <map_fragment>", "vec2 w = vW.xz; float slow = sin(w.x * 0.31 + sin(w.y * 0.23) * 1.7) * sin(w.y * 0.27 + sin(w.x * 0.19) * 2.1) * 0.5 + sin(w.x * 0.83 + w.y * 0.61) * sin(w.y * 0.97 - w.x * 0.37) * 0.25; diffuseColor.rgb *= mix(vec3(1.0), texture2D(map, vMapUv).rgb * 2.0, 0.85) * (1.0 + slow * 0.2);");
	};
	m.customProgramCacheKey = () => "pave";
	laid.set(ground, m);
	return m;
}
/** The floor. */
function floorMat(p) {
	const [size, rough, deep, draw] = GROUND[p.s.ground];
	const [det, nor] = pair(`g-${p.s.ground}`, 512, 512, "#808080", draw, deep, false);
	const own = (c) => texture(c.canvas, true, false);
	const macro = own(p.c);
	const wet = texture(p.w.canvas, false, false);
	const m = new MeshStandardMaterial({
		map: det,
		normalMap: nor,
		normalScale: new Vector2(.75, .75),
		roughness: 1,
		metalness: 0
	});
	m.userData.own = [macro, wet];
	m.onBeforeCompile = (s) => {
		Object.assign(s.uniforms, {
			uMacro: { value: macro },
			uWet: { value: wet },
			uBox: { value: [
				-1,
				-1,
				p.W,
				p.H
			] },
			uSize: { value: 1 / size },
			uRough: { value: rough },
			uSheen: { value: new Color(p.s.hemi[0]).multiplyScalar(.24) }
		}, E.lite);
		s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;\nuniform float uSize;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvMapUv = position.xz * uSize; vNormalMapUv = vMapUv * vec2(1.0, -1.0);").replace("#include <project_vertex>", MOVE);
		s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;\nuniform sampler2D uMacro, uWet, uLit;\nuniform vec4 uBox, uLitBox;\nuniform float uRough, uLitOn;\nuniform vec3 uSheen;").replace("#include <map_fragment>", "vec2 mq = (vW.xz - uBox.xy) / uBox.zw; mq.y = 1.0 - mq.y; float wet = smoothstep(0.25, 0.8, texture2D(uWet, mq).r); diffuseColor.rgb *= texture2D(uMacro, mq).rgb * mix(vec3(1.0), texture2D(map, vMapUv).rgb * 2.0, 0.9) * mix(1.0, 0.4, wet);").replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(uRough, 0.07, wet);").replace("#include <normal_fragment_maps>", "vec3 mapN = texture2D(normalMap, vNormalMapUv).xyz * 2.0 - 1.0; mapN.xy *= normalScale * (1.0 - wet * 0.92); normal = normalize(tbn * mapN);").replace("#include <emissivemap_fragment>", `${LIGHT} totalEmissiveRadiance += (diffuseColor.rgb + vec3(0.07) * wet) * lit + wet * uSheen * pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 1.4);`);
	};
	m.customProgramCacheKey = () => "floor";
	return m;
}
/** Walls, and the floor beyond the fence. */
function wallMat(s) {
	const [rough, deep, draw] = WALLS[s.wall === "fence" ? "concrete" : s.wall];
	const [map, nor] = pair(`w-${s.wall}`, 1024, 512, "#ffffff", draw, deep, true);
	const m = new MeshStandardMaterial({
		map,
		normalMap: nor,
		normalScale: new Vector2(.8, .8),
		roughness: rough,
		metalness: 0,
		vertexColors: true
	});
	m.onBeforeCompile = (q) => {
		Object.assign(q.uniforms, E.lite);
		q.vertexShader = q.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvMapUv = vec2(abs(normal.x) > 0.5 ? position.z : position.x, position.y * 2.0) / 8.0; vNormalMapUv = vMapUv;").replace("#include <project_vertex>", MOVE);
		q.fragmentShader = q.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;\nuniform sampler2D uLit;\nuniform vec4 uLitBox;\nuniform float uLitOn;").replace("#include <emissivemap_fragment>", `${LIGHT} float up = clamp(vW.y / 3.2, 0.0, 1.0); diffuseColor.rgb *= mix(0.55, 1.0, smoothstep(0.0, 0.16, up)) * mix(1.0, 0.72, up); totalEmissiveRadiance += diffuseColor.rgb * lit * mix(1.1, 0.55, up);`);
	};
	m.customProgramCacheKey = () => "wall";
	return m;
}
var link = null;
/** Chain link: you see through it. */
function linkMat() {
	if (!link) {
		const c = document.createElement("canvas");
		c.width = c.height = 128;
		const x = c.getContext("2d");
		for (const [w, col] of [[7, "#23272c"], [4, "#aab3bd"]]) {
			x.strokeStyle = col;
			x.lineWidth = w;
			for (let i = -1; i < 3; i++) {
				x.beginPath();
				x.moveTo(i * 64, 0);
				x.lineTo(i * 64 + 128, 128);
				x.moveTo(i * 64 + 128, 0);
				x.lineTo(i * 64, 128);
				x.stroke();
			}
		}
		link = texture(c, true, true);
	}
	return new MeshStandardMaterial({
		map: link,
		transparent: true,
		alphaTest: .25,
		side: 2,
		roughness: .5,
		metalness: .4
	});
}
/** Turns the painted light on for the place you are in, or off for a fight. */
function lightOn(t, box, k) {
	E.lite.uLit.value = t;
	E.lite.uLitBox.value = box;
	E.lite.uLitOn.value = t ? k : 0;
}
/** An ordinary material that also sees the painted light. For signs, posters and other small pictures. */
function litMat(o) {
	const m = new MeshStandardMaterial({
		roughness: .85,
		metalness: 0,
		...o
	});
	m.onBeforeCompile = (q) => {
		Object.assign(q.uniforms, E.lite);
		q.vertexShader = q.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;").replace("#include <project_vertex>", MOVE);
		q.fragmentShader = q.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;\nuniform sampler2D uLit;\nuniform vec4 uLitBox;\nuniform float uLitOn;").replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n${LIGHT} totalEmissiveRadiance += diffuseColor.rgb * lit * 0.7;`);
	};
	m.customProgramCacheKey = () => "lit";
	return m;
}
var prints = /* @__PURE__ */ new Map();
/** Something printed: a poster, a notice, a number on a wall. `clear` leaves out the paper. */
function print(text, x, y, z, w, h, o = {}) {
	const id = JSON.stringify([
		text,
		w,
		h,
		o.bg,
		o.ink,
		o.sub,
		o.clear,
		o.font,
		o.band
	]);
	let t = prints.get(id);
	if (!t) {
		const k = Math.min(160, 512 / Math.max(w, h));
		const W = Math.max(32, Math.round(w * k)), H = Math.max(32, Math.round(h * k));
		const c = document.createElement("canvas");
		c.width = W;
		c.height = H;
		const p = c.getContext("2d");
		const r = rand$1(text.length * 131 + W);
		if (!o.clear) {
			p.fillStyle = o.bg ?? "#e6dfcc";
			p.fillRect(0, 0, W, H);
			if (o.band) {
				p.fillStyle = o.band;
				p.fillRect(0, 0, W, H * .2);
				p.fillRect(0, H * .93, W, H * .07);
			}
			for (let i = 0; i < 26; i++) {
				p.fillStyle = `rgba(60,44,28,${r() * .1})`;
				p.fillRect(r() * W, r() * H, r() * W * .4, r() * H * .2);
			}
		}
		const rows = text.split("\n");
		let s = H * (o.sub ? .62 : .86) / rows.length * .86;
		const font = (q) => `800 ${q}px ${o.font ?? "\"Barlow Condensed\",\"Arial Narrow\",Impact,sans-serif"}`;
		p.font = font(s);
		const wide = Math.max(...rows.map((q) => p.measureText(q).width));
		if (wide > W * .88) s *= W * .88 / wide;
		p.font = font(s);
		p.textAlign = "center";
		p.textBaseline = "middle";
		p.fillStyle = o.ink ?? "#2a2622";
		const mid = o.band ? .56 : o.sub ? .4 : .52;
		rows.forEach((q, i) => p.fillText(q, W / 2, H * mid + (i - (rows.length - 1) / 2) * s * 1.05));
		if (o.sub) {
			let u = H * .17;
			p.font = font(u);
			const m = p.measureText(o.sub).width;
			if (m > W * .88) {
				u *= W * .88 / m;
				p.font = font(u);
			}
			p.fillText(o.sub, W / 2, H * .84);
		}
		t = texture(c, true, false);
		prints.set(id, t);
	}
	const m = new Mesh(new PlaneGeometry(w, h), litMat({
		map: t,
		transparent: !!o.clear,
		alphaTest: o.clear ? .2 : 0,
		polygonOffset: true,
		polygonOffsetFactor: -2
	}));
	m.position.set(x, y, z);
	if (o.flat) m.rotation.x = -Math.PI / 2;
	if (o.ry) m.rotation.y = o.ry;
	if (o.turn) m.rotation.z = o.turn;
	m.receiveShadow = true;
	return m;
}
// src/clutter.ts
/** Everything that makes a place look lived in: things on walls, things on the ground, things nobody put away. None of it does anything. */
var WOOD$3 = [
	.8,
	0,
	0,
	.7
];
var CLOTH$3 = [
	.95,
	0,
	0,
	.3
];
var MATTE = [
	.85,
	0,
	0,
	.6
];
var CLEAN$1 = [
	.4,
	.05,
	0,
	.15
];
var GLASS$1 = [
	.1,
	.25,
	0,
	0
];
var dice$1 = (c, r, n = 0) => {
	const s = Math.sin(c * 127.1 + r * 311.7 + n * 74.7) * 43758.5453;
	return s - Math.floor(s);
};
var of = (l, o, n = 0) => l[Math.floor(dice$1(o.c, o.r, n) * l.length)];
/** A square-edged box: twelve triangles instead of three hundred. */
var box = (w, h, d) => new BoxGeometry(w, h, d);
/** Puts pieces down around one point, turned as a whole. */
function kit(b, X, Z, turn = 0) {
	const [s, c] = [Math.sin(turn), Math.cos(turn)];
	return (g, col, st, x = 0, y = 0, z = 0, p = {}) => {
		b.add(g, col, st, {
			...p,
			x: X + x * c + z * s,
			y,
			z: Z - x * s + z * c,
			ry: (p.ry ?? 0) + turn
		});
	};
}
var paint = [
	"#8c3b34",
	"#2f6f78",
	"#3a5a8a",
	"#b5762a",
	"#5a6a4a",
	"#8d9199",
	"#c9c4b4"
];
var CLUTTER = {
	pallet(b, _a, x, z, o) {
		const p = kit(b, x, z, o.turn ?? dice$1(o.c, o.r) * .6 - .3);
		const n = o.n ?? 1 + Math.floor(dice$1(o.c, o.r, 1) * 4);
		for (let k = 0; k < n; k++) {
			const y = k * .15;
			for (const q of [
				-.5,
				0,
				.5
			]) p(box(.1, .09, 1.1), "#5e4a34", WOOD$3, q, y + .05);
			for (let i = 0; i < 6; i++) p(box(1.25, .025, .14), i % 2 ? "#8a6e4e" : "#7a6044", WOOD$3, (dice$1(k, i, o.c) - .5) * .04, y + .11, -.46 + i * .185);
		}
		if (o.load === "sacks") for (let i = 0; i < 8; i++) p(rbox$2(.6, .2, .42, .09), i % 3 ? "#cdbf9e" : "#b8a886", CLOTH$3, i % 2 ? .31 : -.31, n * .15 + .1 + Math.floor(i / 4) * .19, Math.floor(i / 2) % 2 * .46 - .22, { ry: i % 3 * .06 });
		if (o.load === "boxes") for (let i = 0; i < 7; i++) {
			p(box(.5, .42, .44), i % 2 ? "#a9845a" : "#9a764e", MATTE, i % 2 * .54 - .27, n * .15 + .21 + Math.floor(i / 4) * .43, Math.floor(i / 2) % 2 * .48 - .24);
			p(box(.51, .425, .05), "#cbb283", MATTE, i % 2 * .54 - .27, n * .15 + .21 + Math.floor(i / 4) * .43, Math.floor(i / 2) % 2 * .48 - .24);
		}
		if (o.load === "wrap") {
			p(rbox$2(1.15, 1.15, 1, .08), "#5f7480", [
				.25,
				0,
				0,
				.1
			], 0, n * .15 + .6);
			for (let i = 0; i < 4; i++) p(box(1.18, .02, 1.03), "#8fa4b0", [
				.2,
				0,
				0,
				0
			], 0, n * .15 + .25 + i * .26);
		}
	},
	reel(b, _a, x, z, o) {
		const p = kit(b, x, z, o.turn ?? dice$1(o.c, o.r) * 3);
		for (const s of [-1, 1]) {
			p(cyl$1(.7, .7, .07, 26), "#8a6a44", WOOD$3, 0, .7, s * .4, { rx: Math.PI / 2 });
			p(ring$1(.68, .03, 26), "#4a3a28", WOOD$3, 0, .7, s * .43);
		}
		p(cyl$1(.42, .42, .74, 22), o.color ?? "#23262b", RUBBER, 0, .7, 0, { rx: Math.PI / 2 });
		for (let i = 0; i < 5; i++) p(ring$1(.43, .035, 22), "#2f3339", RUBBER, 0, .7, -.28 + i * .14);
	},
	tires(b, _a, x, z, o) {
		const n = o.n ?? 3 + Math.floor(dice$1(o.c, o.r) * 2);
		for (let i = 0; i < n; i++) b.add(ring$1(.38, .15, 20), "#1b1c1f", RUBBER, {
			x: x + (dice$1(o.c, o.r, i) - .5) * .14,
			y: .15 + i * .27,
			z: z + (dice$1(o.r, o.c, i) - .5) * .14,
			rx: Math.PI / 2
		});
		b.add(ring$1(.38, .15, 20), "#222428", RUBBER, {
			x: x + .62,
			y: .42,
			z: z + .3,
			ry: .7,
			rx: .3
		});
	},
	dumpster(b, a, x, z, o) {
		const X = x + .9;
		const c = o.color ?? "#3f6a4e";
		b.add(rbox$2(3, 1.15, 1.5, .06), c, [
			.6,
			.3,
			0,
			1
		], {
			x: X,
			y: .72,
			z
		});
		for (let i = 0; i < 6; i++) b.add(box(.09, 1, .06), c, PAINT, {
			x: X - 1.25 + i * .5,
			y: .72,
			z: z + .77
		});
		b.add(box(3.1, .08, .1), "#2a2d33", STEEL, {
			x: X,
			y: 1.3,
			z: z + .74
		}).add(box(1.5, .07, 1.5), "#2a2d30", RUBBER, {
			x: X - .76,
			y: 1.38,
			z,
			rx: .06
		}).add(box(1.5, .07, 1.5), "#2a2d30", RUBBER, {
			x: X + .76,
			y: 1.62,
			z: z - .35,
			rx: -.7
		});
		for (const [dx, h, q] of [
			[
				.3,
				1.38,
				"#1e2024"
			],
			[
				.9,
				1.44,
				"#d8d2c2"
			],
			[
				1.2,
				1.36,
				"#26292e"
			]
		]) b.add(ball$1(.32, 9), q, CLOTH$3, {
			x: X + dx,
			y: h,
			z: z + .1,
			sy: .7
		});
		for (const s of [-1.2, 1.2]) b.add(cyl$1(.12, .12, .1, 12), "#17181b", RUBBER, {
			x: X + s,
			y: .11,
			z: z + .6,
			rz: Math.PI / 2
		});
		a.group.add(print("NO DUMPING", X, .8, z + .81, 1.2, .3, {
			clear: true,
			ink: "#e8e2d0"
		}));
	},
	jersey(b, _a, x, z, o) {
		const p = kit(b, x, z, o.turn ?? 0);
		p(box(1.96, .28, .6), "#a9a59c", MATTE, 0, .14);
		p(box(1.96, .3, .4), "#b3afa6", MATTE, 0, .42);
		p(box(1.96, .36, .24), "#bdb9b0", MATTE, 0, .72);
		for (const s of [-.6, .6]) p(box(.34, .16, .26), "#d6782c", PAINT, s, .76, 0);
	},
	car(b, _a, x, z, o) {
		const X = x + 1;
		const c = o.color ?? of(paint, o);
		const p = kit(b, X, z + (o.dz ?? 0), o.turn ?? (dice$1(o.c, o.r, 3) - .5) * .12);
		p(rbox$2(3.9, .62, 1.62, .2), c, [
			.35,
			.25,
			0,
			.8
		], 0, .62);
		p(rbox$2(2.1, .62, 1.44, .24), c, [
			.35,
			.25,
			0,
			.8
		], -.15, 1.16);
		p(rbox$2(1.95, .42, 1.48, .12), "#0f161d", GLASS$1, -.15, 1.17);
		p(rbox$2(2.14, .4, 1.2, .1), "#0f161d", GLASS$1, -.15, 1.17);
		for (const [dx, dz] of [
			[-1.2, .74],
			[1.2, .74],
			[-1.2, -.74],
			[1.2, -.74]
		]) if (!o.wreck || dx > 0 || dz < 0) {
			p(ring$1(.25, .11, 16), "#17181b", RUBBER, dx, .35, dz);
			p(cyl$1(.16, .16, .12, 12), "#8a9099", CHROME, dx, .35, dz, { rx: Math.PI / 2 });
		} else p(box(.3, .3, .3), "#5e4a34", WOOD$3, dx, .15, dz - .1);
		for (const s of [-.55, .55]) {
			p(box(.05, .15, .32), "#d8dfe4", CLEAN$1, 1.95, .7, s);
			p(box(.05, .13, .3), "#8c1f1a", CLEAN$1, -1.95, .72, s);
		}
		p(box(.06, .12, 1.5), "#23262b", STEEL, 1.96, .45);
		p(box(.06, .12, 1.5), "#23262b", STEEL, -1.96, .45);
		p(box(.03, .02, 1.62), "#15171a", PAINT, .6, .93);
		p(box(.02, .24, .34), "#ff8a2b", [
			.8,
			0,
			.35,
			0
		], .93, 1.16, .3, { rz: .5 });
	},
	booth(b, a, x, z, o) {
		const X = x + 1;
		b.add(box(2.9, 1.05, 1.8), "#8d9aa0", PAINT, {
			x: X,
			y: .52,
			z
		}).add(box(2.9, .24, 1.8), "#7c888e", PAINT, {
			x: X,
			y: 2.32,
			z
		}).add(box(3.3, .1, 2.2), "#3a4046", STEEL, {
			x: X,
			y: 2.48,
			z
		}).add(box(2.7, 1.15, 1.6), "#ffdca0", [
			.3,
			0,
			.35,
			0
		], {
			x: X,
			y: 1.63,
			z
		});
		for (const dx of [
			-1.42,
			-.5,
			.45,
			1.42
		]) b.add(box(.09, 1.2, 1.82), "#6c777d", PAINT, {
			x: X + dx,
			y: 1.62,
			z
		});
		b.add(box(.8, .5, .5), "#1c2229", PAINT, {
			x: X - .8,
			y: 1.3,
			z
		});
		a.group.add(halo(4.5, "#8a6a30", X, 1.7, z + 1));
		if (o.text) a.group.add(print(o.text, X, .62, z + .91, 1.9, .42, {
			bg: "#25303a",
			ink: "#e8e2d0"
		}));
	},
	flood(b, a, x, z, o) {
		const c = o.color ?? "#fff0d0";
		b.add(cyl$1(.07, .1, 5.2, 10), "#5b626e", STEEL, {
			x,
			y: 2.6,
			z
		}).add(cyl$1(.3, .36, .3, 14), "#8a867e", MATTE, {
			x,
			y: .15,
			z
		}).add(box(1.3, .09, .09), "#5b626e", STEEL, {
			x,
			y: 5.1,
			z: z + .1
		});
		for (const s of [-.42, .42]) b.add(box(.5, .34, .2), "#2a2d33", STEEL, {
			x: x + s,
			y: 5,
			z: z + .2,
			rx: .5
		}).add(box(.42, .26, .05), c, glow(5), {
			x: x + s,
			y: 4.95,
			z: z + .31,
			rx: .5
		});
		const h = halo(o.size ?? 6.5, o.halo ?? "#8a7a5a", x, 4.9, z + .6);
		a.group.add(h);
	},
	jerrycans(b, _a, x, z, o) {
		for (let i = 0; i < 3; i++) {
			const p = kit(b, x - .4 + i * .42, z + i % 2 * .2, dice$1(o.c, i) - .5);
			p(rbox$2(.3, .42, .18, .04), [
				"#8c3b34",
				"#c79a1c",
				"#3f5a4a"
			][i], PAINT, 0, .21);
			p(box(.16, .05, .05), "#2a2d33", STEEL, 0, .45);
		}
	},
	spool(b, _a, x, z, o) {
		for (let i = 0; i < 4; i++) b.add(ring$1(.5 - i * .05, .05, 24), o.color ?? "#b08a4a", CLOTH$3, {
			x,
			y: .05 + i * .085,
			z,
			rx: Math.PI / 2
		});
	},
	generator(b, a, x, z) {
		b.add(rbox$2(1.5, .85, .85, .08), "#c79a1c", PAINT, {
			x,
			y: .62,
			z
		});
		for (let i = 0; i < 7; i++) b.add(box(.06, .5, .03), "#1c1e22", STEEL, {
			x: x - .5 + i * .11,
			y: .62,
			z: z + .43
		});
		b.add(box(.4, .3, .05), "#22262c", STEEL, {
			x: x + .45,
			y: .7,
			z: z + .43
		}).add(ball$1(.04, 8), "#7dffb0", glow(3), {
			x: x + .35,
			y: .78,
			z: z + .47
		}).add(cyl$1(.06, .06, .6, 10), "#3a3d42", STEEL, {
			x: x - .55,
			y: 1.3,
			z: z - .2
		});
		for (const s of [-.6, .6]) b.add(box(.1, .2, .9), "#2a2d33", STEEL, {
			x: x + s,
			y: .1,
			z
		});
		a.group.add(halo(1.6, "#1d5a3a", x + .4, .8, z + .5));
	},
	bags(b, _a, x, z, o) {
		for (let i = 0; i < 4; i++) b.add(ball$1(.32 + dice$1(o.c, i) * .12, 9), i % 3 ? "#1c1e21" : "#2a2e33", [
			.35,
			0,
			0,
			.1
		], {
			x: x - .45 + i % 3 * .44,
			y: .24 + (i === 3 ? .3 : 0),
			z: z - .1 + i % 2 * .3,
			sy: .8
		}).add(cyl$1(.03, .09, .14, 7), "#1c1e21", CLOTH$3, {
			x: x - .45 + i % 3 * .44,
			y: .56 + (i === 3 ? .3 : 0),
			z: z - .1 + i % 2 * .3
		});
	},
	trolley(b, _a, x, z, o) {
		const p = kit(b, x, z, o.turn ?? dice$1(o.c, o.r) * 6);
		for (let i = 0; i < 6; i++) {
			p(box(.02, .42, .02), "#aab2bd", CHROME, -.4 + i * .16, .75, .27);
			p(box(.02, .42, .02), "#aab2bd", CHROME, -.4 + i * .16, .75, -.27);
		}
		for (const y of [
			.54,
			.75,
			.96
		]) for (const q of [-.27, .27]) p(box(.86, .025, .025), "#aab2bd", CHROME, 0, y, q);
		p(box(.84, .02, .52), "#8a929c", CHROME, 0, .54);
		p(box(.8, .02, .4), "#8a929c", CHROME, .02, .2);
		p(cyl$1(.025, .025, .56, 8), "#c8344c", PAINT, -.52, 1.02, 0, { rx: Math.PI / 2 });
		for (const [q, w] of [
			[-.35, .2],
			[-.35, -.2],
			[.35, .2],
			[.35, -.2]
		]) p(ring$1(.06, .025, 10), "#1b1c1f", RUBBER, q, .08, w);
	},
	hydrant(b, _a, x, z) {
		b.add(cyl$1(.16, .19, .62, 16), "#a83226", PAINT, {
			x,
			y: .31,
			z
		}).add(ball$1(.17, 12), "#a83226", PAINT, {
			x,
			y: .64,
			z
		}).add(cyl$1(.08, .08, .46, 10), "#c9b27a", PAINT, {
			x,
			y: .42,
			z,
			rz: Math.PI / 2
		}).add(cyl$1(.05, .05, .1, 6), "#c9b27a", PAINT, {
			x,
			y: .84,
			z
		});
	},
	forklift(b, a, x, z, o) {
		const p = kit(b, x + 1, z, o.turn ?? 0);
		p(rbox$2(1.7, .7, 1.1, .1), "#d9822a", PAINT, 0, .62);
		p(box(.6, .5, .9), "#2a2d33", PAINT, -.55, 1.05);
		for (const [q, w] of [
			[-.35, .48],
			[-.35, -.48],
			[.62, .48],
			[.62, -.48]
		]) p(box(.07, 1.3, .07), "#23262c", STEEL, q, 1.6, w);
		p(box(1.1, .07, 1.1), "#23262c", STEEL, .13, 2.26);
		for (const w of [-.3, .3]) {
			p(box(.1, 2.5, .12), "#5b626e", STEEL, 1, 1.35, w);
			p(box(1.1, .06, .14), "#8a9099", STEEL, 1.6, .16, w);
		}
		p(box(.08, .5, .9), "#3a4048", STEEL, 1.07, .45);
		for (const [q, w] of [
			[-.55, .52],
			[-.55, -.52],
			[.6, .52],
			[.6, -.52]
		]) p(ring$1(.22, .12, 16), "#17181b", RUBBER, q, .32, w);
		p(ball$1(.07, 8), "#ff9a3a", glow(4), .13, 2.36);
		a.group.add(halo(2.4, "#8a4a14", x + 1.1, 2.3, z + .2));
	},
	portaloo(b, a, x, z) {
		b.add(rbox$2(1.2, 2.2, 1.2, .06), "#2f6f9a", [
			.5,
			0,
			0,
			.6
		], {
			x,
			y: 1.12,
			z
		}).add(rbox$2(1.28, .16, 1.28, .06), "#e8ecef", PAINT, {
			x,
			y: 2.28,
			z
		}).add(box(.88, 1.8, .05), "#3f82b0", PAINT, {
			x,
			y: 1.05,
			z: z + .61
		}).add(box(.05, .16, .06), "#d8dde4", CHROME, {
			x: x + .34,
			y: 1.05,
			z: z + .65
		});
		a.group.add(print("VACANT", x, 1.75, z + .65, .5, .14, {
			bg: "#4a8a5a",
			ink: "#ffffff"
		}));
	},
	weeds(b, _a, x, z, o) {
		for (let k = 0; k < 4; k++) {
			const X = x + (dice$1(o.c, o.r, k) - .5) * 1.5, Z = z + (dice$1(o.r, o.c, k) - .5) * .5;
			for (let i = 0; i < 6; i++) {
				const t = i * 1.1 + k;
				b.add(cyl$1(.003, .018, .24 + dice$1(k, i) * .26, 4, .001), i % 3 ? "#5c7040" : "#7c8048", CLOTH$3, {
					x: X + Math.cos(t) * .07,
					y: .14,
					z: Z + Math.sin(t) * .07,
					rz: Math.cos(t) * .45,
					rx: Math.sin(t) * .45
				});
			}
		}
	},
	litter(b, _a, x, z, o) {
		for (let i = 0; i < 5; i++) {
			const X = x + (dice$1(o.c, o.r, i) - .5) * 1.7, Z = z + (dice$1(o.r, o.c, i) - .5) * 1.5, t = dice$1(i, o.c) * 6;
			const k = Math.floor(dice$1(o.c + i, o.r) * 5);
			if (k === 0) b.add(cyl$1(.035, .035, .13, 9), "#b8452f", CHROME, {
				x: X,
				y: .036,
				z: Z,
				rz: Math.PI / 2,
				ry: t
			});
			else if (k === 1) b.add(cyl$1(.04, .04, .2, 9), "#3f6a4a", GLASS$1, {
				x: X,
				y: .04,
				z: Z,
				rx: Math.PI / 2,
				rz: t
			});
			else if (k === 2) b.add(box(.24, .006, .17), "#d8d2c0", MATTE, {
				x: X,
				y: .008,
				z: Z,
				ry: t
			});
			else if (k === 3) b.add(box(.2, .1, .1), "#8a5a48", MATTE, {
				x: X,
				y: .05,
				z: Z,
				ry: t
			});
			else b.add(cyl$1(.05, .035, .1, 9), "#e8e2d0", MATTE, {
				x: X,
				y: .036,
				z: Z,
				rx: Math.PI / 2,
				rz: t
			});
		}
	},
	ropes(b, _a, x, z) {
		for (let i = 0; i < 3; i++) b.add(ring$1(.42 - i * .07, .045, 20), "#a08a5a", CLOTH$3, {
			x,
			y: .05 + i * .06,
			z,
			rx: Math.PI / 2
		});
		b.add(cable$1([
			[
				x + .4,
				.04,
				z
			],
			[
				x + .9,
				.04,
				z + .3
			],
			[
				x + 1.2,
				.04,
				z
			]
		], .04), "#a08a5a", CLOTH$3);
	},
	bulbs(b, a, x, z, o) {
		const [X, Z] = [(o.to?.[0] ?? o.c + 4) * 2, (o.to?.[1] ?? o.r) * 2];
		const y = o.y ?? 3.4;
		const L = Math.hypot(X - x, Z - z);
		const n = Math.max(4, Math.round(L / .8));
		b.add(cable$1([
			[
				x,
				y,
				z
			],
			[
				(x + X) / 2,
				y - .7,
				(z + Z) / 2
			],
			[
				X,
				y,
				Z
			]
		], .014), "#15171b", RUBBER);
		for (let i = 1; i < n; i++) {
			const u = i / n;
			const q = y - 1.4 * u * (1 - u) * 1 - .09;
			b.add(ball$1(.065, 7), o.tones?.[i % o.tones.length] ?? ["#ffd48a", "#ffc06a"][i % 2], glow(3.4), {
				x: x + (X - x) * u,
				y: q,
				z: z + (Z - z) * u
			});
		}
		for (let i = 1; i < L / 3; i++) {
			const u = i / (L / 3);
			if (u < 1) a.group.add(halo(1.7, o.halo ?? "#5a3a14", x + (X - x) * u, y - .45, z + (Z - z) * u + .1));
		}
	},
	produce(b, _a, x, z, o) {
		for (let k = 0; k < 2; k++) {
			const X = x + k * .86 - .43;
			b.add(box(.8, .09, .6), "#7a5a38", WOOD$3, {
				x: X,
				y: .42,
				z
			}).add(box(.8, .2, .04), "#8a6844", WOOD$3, {
				x: X,
				y: .5,
				z: z + .3
			}).add(box(.8, .2, .04), "#8a6844", WOOD$3, {
				x: X,
				y: .5,
				z: z - .3
			}).add(box(.7, .38, .5), "#5e4630", WOOD$3, {
				x: X,
				y: .19,
				z
			});
			const c = [
				["#c9502c", "#b03a24"],
				["#8a9a3a", "#a8b04a"],
				["#d9a53a", "#c98a2a"],
				["#7a3a5a", "#94506e"]
			][(o.c + k + o.r) % 4];
			for (let i = 0; i < 15; i++) b.add(ball$1(.085, 6), c[i % 2], [
				.5,
				0,
				0,
				0
			], {
				x: X - .3 + i % 5 * .15,
				y: .55 + i % 3 * .02,
				z: z - .18 + Math.floor(i / 5) * .18
			});
		}
	},
	shutter(b, a, x, z, o) {
		const w = (o.wide ?? 1) * 2 - .15;
		const X = x + (o.wide ?? 1) - 1;
		b.add(box(w, 2.5, 1.1), "#4a4540", WOOD$3, {
			x: X,
			y: 1.25,
			z: z - .25
		});
		for (let i = 0; i < 12; i++) b.add(box(w - .24, .14, .05), i % 2 ? "#7f8a8c" : "#8f9a9c", [
			.5,
			.5,
			0,
			.9
		], {
			x: X,
			y: .3 + i * .155,
			z: z + .32
		});
		b.add(box(w + .2, .1, 1.5), of([
			"#6a4a3a",
			"#3f5a5e",
			"#5a4a6a"
		], o), CLOTH$3, {
			x: X,
			y: 2.56,
			z: z - .05,
			rx: .1
		});
		a.group.add(print(o.text ?? "CLOSED", X, 1.35, z + .36, w * .7, .6, {
			clear: true,
			ink: o.ink ?? "#f0e4c4",
			font: "Impact, sans-serif",
			turn: .05
		}));
	},
	crates(b, _a, x, z, o) {
		for (let i = 0; i < 4; i++) {
			const p = kit(b, x - .4 + i % 2 * .72, z + (i > 1 ? -.05 : .1), (dice$1(o.c, i) - .5) * .3);
			const y = i > 1 ? .42 : 0;
			if (i === 3 && dice$1(o.c, o.r) < .5) continue;
			for (const s of [-1, 1]) {
				p(box(.62, .38, .03), "#3f7a8a", [
					.6,
					0,
					0,
					.5
				], 0, y + .2, s * .22);
				p(box(.03, .38, .44), "#3f7a8a", [
					.6,
					0,
					0,
					.5
				], s * .31, y + .2, 0);
			}
			p(box(.6, .03, .42), "#2f5f6c", MATTE, 0, y + .03);
			if (i > 1) for (let k = 0; k < 5; k++) p(cyl$1(.045, .045, .26, 8), "#5a7a3a", GLASS$1, -.2 + k * .1, y + .24, k % 2 * .12 - .06);
		}
	},
	buckets(b, _a, x, z) {
		for (const [dx, dz, c] of [
			[
				0,
				0,
				"#5b8ea8"
			],
			[
				.45,
				.2,
				"#c9c4b4"
			],
			[
				-.4,
				.28,
				"#8c3b34"
			]
		]) b.add(cyl$1(.19, .14, .32, 16), c, PAINT, {
			x: x + dx,
			y: .16,
			z: z + dz
		}).add(cyl$1(.165, .165, .02, 14), "#1f3a44", GLASS$1, {
			x: x + dx,
			y: .29,
			z: z + dz
		});
	},
	easel(b, a, x, z, o) {
		for (const s of [-1, 1]) b.add(box(.72, 1, .04), "#5e4630", WOOD$3, {
			x,
			y: .5,
			z: z + s * .2,
			rx: s * -.22
		});
		a.group.add(print(o.text ?? "HOT SOUP", x, .55, z + .235, .6, .76, {
			bg: "#1f2a26",
			ink: "#f0e8d0",
			sub: o.sub
		}));
		a.group.children.at(-1).rotation.x = -.22;
	},
	candles(b, a, x, z, o) {
		for (let i = 0; i < 5; i++) {
			const X = x + (dice$1(o.c, i) - .5) * .7, Z = z + (dice$1(o.r, i) - .5) * .5, h = .08 + dice$1(i, o.c) * .16;
			b.add(cyl$1(.035, .045, h, 9), "#efe4c8", CLOTH$3, {
				x: X,
				y: h / 2 + (o.y ?? 0),
				z: Z
			}).add(ball$1(.022, 6), "#ffd070", glow(6), {
				x: X,
				y: h + .03 + (o.y ?? 0),
				z: Z,
				sy: 1.7
			});
		}
		a.group.add(halo(2, "#7a4412", x, (o.y ?? 0) + .3, z + .1));
	},
	stools(b, _a, x, z, o) {
		for (let i = 0; i < 3; i++) {
			const X = x + [
				-.55,
				.5,
				.05
			][i], Z = z + [
				.1,
				.25,
				-.45
			][i];
			const c = of([
				"#a83226",
				"#2f6f78",
				"#c79a1c"
			], o, i);
			b.add(cyl$1(.2, .17, .05, 14), c, PAINT, {
				x: X,
				y: .44,
				z: Z
			});
			for (let k = 0; k < 4; k++) {
				const t = k * 1.57 + .78;
				b.add(cyl$1(.018, .018, .44, 6, .004), c, PAINT, {
					x: X + Math.cos(t) * .15,
					y: .22,
					z: Z + Math.sin(t) * .15,
					rz: Math.cos(t) * .16,
					rx: -Math.sin(t) * .16
				});
			}
		}
	},
	washing(b, _a, x, z, o) {
		const w = (o.wide ?? 3) * 2;
		const X = x + w / 2 - 1;
		for (const s of [-1, 1]) b.add(cyl$1(.035, .045, 2.5, 8), "#5b626e", STEEL, {
			x: X + s * w / 2,
			y: 1.25,
			z
		});
		b.add(cable$1([
			[
				X - w / 2,
				2.4,
				z
			],
			[
				X,
				2.25,
				z
			],
			[
				X + w / 2,
				2.4,
				z
			]
		], .012), "#c9c4b4", CLOTH$3);
		const n = Math.round(w / .62);
		for (let i = 0; i < n; i++) {
			const h = .5 + dice$1(o.c, i) * .55;
			b.add(box(.5, h, .025), of([
				"#c9502c",
				"#d8d2c0",
				"#5f87a0",
				"#8a9a5a",
				"#d9a53a",
				"#7a4a6a",
				"#e8e2d0"
			], o, i), CLOTH$3, {
				x: X - w / 2 + .4 + i * (w - .6) / n,
				y: 2.28 - h / 2,
				z,
				ry: (dice$1(i, o.r) - .5) * .2
			});
		}
	},
	bike(b, _a, x, z, o) {
		const p = kit(b, x, z, o.turn ?? .2);
		const c = o.color ?? "#2f7f8a";
		for (const s of [-.5, .5]) {
			p(ring$1(.32, .028, 22), "#1b1c1f", RUBBER, s, .34);
			p(ring$1(.3, .01, 22), "#aab2bd", CHROME, s, .34);
		}
		for (const [x0, y0, x1, y1] of [
			[
				-.5,
				.34,
				-.12,
				.34
			],
			[
				-.12,
				.34,
				-.22,
				.82
			],
			[
				-.5,
				.34,
				-.2,
				.74
			],
			[
				-.2,
				.74,
				.36,
				.78
			],
			[
				-.12,
				.34,
				.36,
				.7
			],
			[
				.5,
				.34,
				.34,
				.92
			]
		]) p(cyl$1(.022, .022, Math.hypot(x1 - x0, y1 - y0), 7, .004), c, PAINT, (x0 + x1) / 2, (y0 + y1) / 2, 0, { rz: -Math.atan2(x1 - x0, y1 - y0) });
		p(rbox$2(.26, .06, .13, .03), "#1b1c1f", RUBBER, -.24, .86);
		p(cyl$1(.02, .02, .5, 7), "#aab2bd", CHROME, .32, .96, 0, { rx: Math.PI / 2 });
	},
	pots(b, _a, x, z, o) {
		for (let i = 0; i < 3; i++) {
			const X = x + [
				-.45,
				.4,
				0
			][i], Z = z + [
				.1,
				.2,
				-.3
			][i], s = .75 + dice$1(o.c, i) * .4;
			b.add(cyl$1(.2 * s, .14 * s, .34 * s, 14), of([
				"#b5623c",
				"#8a5a48",
				"#5f7480"
			], o, i), CERAMIC, {
				x: X,
				y: .17 * s,
				z: Z
			});
			for (let k = 0; k < 8; k++) b.add(cyl$1(.004, .035, .42 * s, 4, .001), k % 3 ? "#4f7a44" : "#6f9450", CLOTH$3, {
				x: X + Math.cos(k * 2.4) * .08,
				y: .5 * s,
				z: Z + Math.sin(k * 2.4) * .08,
				rz: Math.cos(k * 2.4) * .5,
				rx: Math.sin(k * 2.4) * .5
			});
		}
	},
	sofa2(b, _a, x, z, o) {
		const c = o.color ?? "#6a4a3a";
		const X = x + .9;
		b.add(rbox$2(2.5, .42, 1, .12), c, CLOTH$3, {
			x: X,
			y: .32,
			z
		}).add(rbox$2(2.5, .7, .28, .12), c, CLOTH$3, {
			x: X,
			y: .7,
			z: z - .42
		});
		for (const s of [-1.2, 1.2]) b.add(rbox$2(.26, .58, 1, .1), c, CLOTH$3, {
			x: X + s,
			y: .42,
			z
		});
		for (const s of [-.55, .55]) b.add(rbox$2(1, .16, .7, .07), c, CLOTH$3, {
			x: X + s,
			y: .56,
			z: z + .08
		});
		b.add(rbox$2(.42, .4, .14, .07), "#c79a4a", CLOTH$3, {
			x: X - .8,
			y: .82,
			z: z - .18,
			rx: -.25,
			rz: .2
		});
	},
	heater(b, a, x, z) {
		b.add(rbox$2(.7, .6, .25, .05), "#8a8f94", PAINT, {
			x,
			y: .36,
			z
		});
		for (let i = 0; i < 3; i++) b.add(cyl$1(.025, .025, .56, 8), "#ff6a2a", glow(4), {
			x,
			y: .24 + i * .13,
			z: z + .13,
			rz: Math.PI / 2
		});
		a.group.add(halo(2.6, "#7a2e0c", x, .45, z + .3));
	},
	curtain(b, _a, x, z, o) {
		const n = o.n ?? 1;
		const L = n * 2;
		const c = o.color ?? "#7fa9a6";
		const side = o.side ?? true;
		const Z = z + (side ? n - 1 : 0), X = x + (side ? 0 : n - 1);
		b.add(box(side ? .05 : L, .05, side ? L : .05), "#c9ced6", CHROME, {
			x: X,
			y: 2.2,
			z: Z
		});
		const k = Math.round(L / .2);
		for (let i = 0; i < k; i++) {
			const q = -L / 2 + (i + .5) * (L / k);
			const w = (i % 2 ? 1 : -1) * .05;
			b.add(box(side ? .09 : L / k + .02, 1.85, side ? L / k + .02 : .09), i % 2 ? c : "#719a97", CLOTH$3, {
				x: X + (side ? w : q),
				y: 1.24,
				z: Z + (side ? q : w)
			});
		}
		for (const s of [-1, 1]) b.add(cyl$1(.03, .03, 2.2, 8), "#c9ced6", CHROME, {
			x: X + (side ? 0 : s * L / 2),
			y: 1.1,
			z: Z + (side ? s * L / 2 : 0)
		});
	},
	medcart(b, a, x, z, o) {
		const p = kit(b, x, z, o.turn ?? 0);
		p(rbox$2(.8, .78, .52, .04), "#d8dfe0", CLEAN$1, 0, .56);
		for (let i = 0; i < 4; i++) {
			p(box(.72, .16, .03), i === 1 ? "#c8605a" : "#aebfc2", CLEAN$1, 0, .26 + i * .18, .27);
			p(box(.22, .025, .04), "#6a767c", CHROME, 0, .3 + i * .18, .29);
		}
		p(box(.34, .24, .03), "#0c2a22", [
			.2,
			0,
			.8,
			0
		], -.12, 1.12, -.05, { rx: -.2 });
		for (const [q, c] of [
			[.2, "#e8e2d0"],
			[.3, "#5f9ab0"],
			[.12, "#d8a04a"]
		]) p(cyl$1(.035, .035, .14, 9), c, CLEAN$1, q, 1.02, .1);
	},
	wheelchair(b, _a, x, z, o) {
		const p = kit(b, x, z, o.turn ?? dice$1(o.c, o.r) * 6);
		for (const s of [-.3, .3]) {
			p(ring$1(.3, .03, 20), "#1b1c1f", RUBBER, s, .33, -.1, { ry: Math.PI / 2 });
			p(ring$1(.09, .025, 12), "#1b1c1f", RUBBER, s * .8, .1, .42, { ry: Math.PI / 2 });
			p(box(.05, .05, .5), "#2a2d33", RUBBER, s * .9, .72, .02);
			p(cyl$1(.02, .02, .9, 7), "#aab2bd", CHROME, s * .85, .75, -.26);
		}
		p(box(.5, .06, .5), "#2f4f6a", CLOTH$3, 0, .5, 0);
		p(box(.5, .5, .05), "#2f4f6a", CLOTH$3, 0, .8, -.26);
		p(box(.4, .03, .16), "#5b626e", STEEL, 0, .14, .5);
	},
	counter(b, a, x, z, o) {
		let n = o.w ?? 3;
		if (o.run) {
			const row = a.def.rows[o.r];
			if (row[o.c - 1] === row[o.c]) return;
			n = 1;
			while (row[o.c + n] === row[o.c]) n++;
		}
		const L = n * 2 - .2;
		const X = x + n - 1;
		const c = o.color ?? "#a9b8b8";
		b.add(rbox$2(L, 1, .9, .05), c, CLEAN$1, {
			x: X,
			y: .5,
			z
		}).add(rbox$2(L + .16, .07, 1.1, .03), o.top ?? "#e4e8e6", CLEAN$1, {
			x: X,
			y: 1.05,
			z
		}).add(box(L, .12, .03), o.band ?? "#4f8a88", CLEAN$1, {
			x: X,
			y: .76,
			z: z + .46
		}).add(box(L, .1, .05), "#3a4448", RUBBER, {
			x: X,
			y: .05,
			z: z + .45
		});
		for (let i = 0; i < n; i++) {
			const q = X - L / 2 + (i + .5) * (L / n);
			if (i % 2 === 0) b.add(rbox$2(.6, .4, .05, .02), "#20282c", PAINT, {
				x: q,
				y: 1.36,
				z: z - .1,
				rx: -.12
			}).add(box(.52, .32, .02), o.screen ?? "#1c4a4a", [
				.2,
				0,
				.7,
				0
			], {
				x: q,
				y: 1.36,
				z: z - .07,
				rx: -.12
			});
			else {
				for (let k = 0; k < 3; k++) b.add(box(.24, .025, .32), [
					"#efe8d6",
					"#d8d2c0",
					"#c9dfe0"
				][k], MATTE, {
					x: q,
					y: 1.1 + k * .026,
					z: z + .05,
					ry: k * .2
				});
				b.add(cyl$1(.045, .035, .1, 10), "#c8605a", CERAMIC, {
					x: q + .4,
					y: 1.13,
					z: z + .2
				});
			}
		}
		if (o.text) a.group.add(print(o.text, X, .42, z + .475, L * .6, .34, {
			clear: true,
			ink: o.ink ?? "#2f4a4c"
		}));
	},
	bench2(b, _a, x, z, o) {
		const n = o.w ?? 2;
		const X = x + n - 1;
		b.add(box(n * 2 - .3, .06, .08), "#6a767c", STEEL, {
			x: X,
			y: .34,
			z
		});
		for (let i = 0; i < n * 3 - 1; i++) {
			const q = X - n + .55 + i * .64;
			if (q > X + n - .3) break;
			const c = o.color ?? "#4f7f8a";
			b.add(rbox$2(.56, .06, .52, .03), c, CLEAN$1, {
				x: q,
				y: .44,
				z
			}).add(rbox$2(.56, .48, .06, .03), c, CLEAN$1, {
				x: q,
				y: .72,
				z: z - .27,
				rx: -.14
			});
		}
		for (const s of [-1, 1]) b.add(box(.08, .34, .5), "#6a767c", STEEL, {
			x: X + s * (n - .6),
			y: .17,
			z
		});
	},
	cooler(b, a, x, z) {
		b.add(rbox$2(.46, 1, .46, .04), "#e4e8e6", CLEAN$1, {
			x,
			y: .5,
			z
		}).add(cyl$1(.18, .2, .46, 18), "#7fc4e0", [
			.1,
			.1,
			.12,
			0
		], {
			x,
			y: 1.25,
			z
		}).add(box(.26, .2, .05), "#3a4448", PAINT, {
			x,
			y: .72,
			z: z + .22
		});
	},
	lantern(b, a, x, z, o) {
		const y = o.y ?? 0;
		b.add(cyl$1(.12, .14, .05, 12), "#3a4048", STEEL, {
			x,
			y: y + .03,
			z
		}).add(cyl$1(.09, .09, .2, 12), "#fff2d0", glow(3.4), {
			x,
			y: y + .16,
			z
		}).add(cyl$1(.05, .13, .07, 12), "#3a4048", STEEL, {
			x,
			y: y + .3,
			z
		});
		a.group.add(halo(3, o.halo ?? "#8a6a34", x, y + .35, z + .15));
	},
	stanchion(b, _a, x, z, o) {
		const n = o.n ?? 2;
		const side = !!o.side;
		for (let i = 0; i <= n; i++) {
			const X = x + (side ? 0 : i * 2 - 1), Z = z + (side ? i * 2 - 1 : 0);
			b.add(cyl$1(.17, .19, .04, 18), "#8a7440", CHROME, {
				x: X,
				y: .02,
				z: Z
			}).add(cyl$1(.03, .03, .95, 10), "#b89a54", CHROME, {
				x: X,
				y: .5,
				z: Z
			}).add(ball$1(.055, 10), "#b89a54", CHROME, {
				x: X,
				y: 1,
				z: Z
			});
			if (i < n) b.add(cable$1(side ? [
				[
					X,
					.9,
					Z
				],
				[
					X,
					.68,
					Z + 1
				],
				[
					X,
					.9,
					Z + 2
				]
			] : [
				[
					X,
					.9,
					Z
				],
				[
					X + 1,
					.68,
					Z
				],
				[
					X + 2,
					.9,
					Z
				]
			], .03), "#8c2f3a", CLOTH$3);
		}
	},
	luggage(b, _a, x, z, o) {
		for (let i = 0; i < 5; i++) {
			const p = kit(b, x + [
				-.5,
				.35,
				.02,
				-.2,
				.6
			][i], z + [
				0,
				.12,
				-.35,
				.4,
				-.3
			][i], dice$1(o.c, i) * .8 - .4);
			const h = [
				.75,
				.55,
				.9,
				.3,
				.5
			][i];
			const c = of([
				"#6a3a3a",
				"#2f4f6a",
				"#4a4f3a",
				"#8a6a44",
				"#3a3d44",
				"#7a5a7a"
			], o, i);
			p(rbox$2(.52, h, .26, .05), c, [
				.7,
				0,
				0,
				.6
			], 0, h / 2 + .03);
			p(box(.54, .03, .27), "#2a2622", RUBBER, 0, h * .35);
			p(box(.54, .03, .27), "#2a2622", RUBBER, 0, h * .7);
			p(box(.18, .04, .04), "#1b1c1f", RUBBER, 0, h + .08);
		}
	},
	scanner(b, a, x, z) {
		const X = x + 1;
		b.add(rbox$2(1.5, 1.7, 1.3, .08), "#c4ccc8", CLEAN$1, {
			x: X,
			y: .95,
			z
		}).add(box(1.54, .72, .9), "#14181a", RUBBER, {
			x: X,
			y: 1,
			z
		}).add(box(3.7, .12, .8), "#23272a", RUBBER, {
			x: X,
			y: .62,
			z
		}).add(box(3.7, .5, .7), "#8d9894", PAINT, {
			x: X,
			y: .32,
			z
		});
		for (let i = 0; i < 6; i++) b.add(box(.03, .6, .12), "#2a2f31", RUBBER, {
			x: X + .77,
			y: .98,
			z: z - .34 + i * .135
		});
		b.add(rbox$2(.62, .44, .06, .02), "#20282c", PAINT, {
			x: X,
			y: 2.08,
			z: z + .3
		}).add(box(.54, .35, .02), "#3f8a6a", [
			.2,
			0,
			1,
			0
		], {
			x: X,
			y: 2.08,
			z: z + .34
		}).add(rbox$2(.5, .3, .3, .05), "#6a3a3a", MATTE, {
			x: X + 1.35,
			y: .84,
			z
		});
		a.group.add(halo(2.4, "#1d5a3a", X, 2, z + .7));
	},
	filing(b, _a, x, z, o) {
		for (let i = 0; i < 2; i++) {
			const X = x - .42 + i * .84;
			b.add(rbox$2(.78, 1.36, .66, .03), i ? "#77827c" : "#87928c", [
				.5,
				.3,
				0,
				.5
			], {
				x: X,
				y: .68,
				z: z - .2
			});
			for (let k = 0; k < 4; k++) b.add(box(.68, .29, .03), "#929c96", PAINT, {
				x: X,
				y: .2 + k * .325,
				z: z + .14 + (o.open && k === 2 && i ? .22 : 0)
			}).add(box(.18, .03, .04), "#3a4048", STEEL, {
				x: X,
				y: .26 + k * .325,
				z: z + .17 + (o.open && k === 2 && i ? .22 : 0)
			});
		}
		b.add(box(.36, .28, .4), "#a9845a", MATTE, {
			x: x + .3,
			y: 1.5,
			z: z - .2,
			ry: .2
		});
	},
	workdesk(b, a, x, z, o) {
		b.add(box(1.75, .06, .85), o.top ?? "#8d6846", WOOD$3, {
			x,
			y: .75,
			z
		}).add(box(.45, .7, .75), "#6a5038", WOOD$3, {
			x: x + .6,
			y: .37,
			z
		}).add(box(.06, .72, .75), "#6a5038", WOOD$3, {
			x: x - .84,
			y: .37,
			z
		}).add(rbox$2(.62, .42, .05, .02), "#20262b", PAINT, {
			x: x - .15,
			y: 1.08,
			z: z - .2
		}).add(box(.54, .34, .02), o.dead ? "#0c1114" : "#2f6f8a", [
			.2,
			0,
			o.dead ? 0 : .9,
			0
		], {
			x: x - .15,
			y: 1.08,
			z: z - .17
		}).add(box(.12, .12, .12), "#20262b", PAINT, {
			x: x - .15,
			y: .83,
			z: z - .22
		}).add(box(.44, .02, .15), "#2a3036", RUBBER, {
			x: x - .15,
			y: .79,
			z: z + .1
		});
		for (let k = 0; k < 4; k++) b.add(box(.22, .02, .3), k % 2 ? "#efe8d6" : "#d8d2c0", MATTE, {
			x: x + .5,
			y: .79 + k * .021,
			z: z + .05,
			ry: (dice$1(o.c, k) - .5) * .5
		});
		b.add(cyl$1(.04, .032, .09, 10), of([
			"#c8605a",
			"#4f8a88",
			"#e8e2d0"
		], o), CERAMIC, {
			x: x - .62,
			y: .83,
			z: z + .15
		});
		const p = kit(b, x - .1, z + .78, (dice$1(o.c, o.r) - .5) * 1.6);
		p(rbox$2(.46, .08, .44, .03), "#2f3a42", CLOTH$3, 0, .46);
		p(rbox$2(.42, .5, .07, .03), "#2f3a42", CLOTH$3, 0, .8, .22);
		p(cyl$1(.03, .03, .4, 8), "#8a9099", CHROME, 0, .24);
		for (let i = 0; i < 5; i++) p(box(.26, .03, .04), "#3a4048", STEEL, Math.cos(i * 1.257) * .13, .05, Math.sin(i * 1.257) * .13, { ry: -i * 1.257 });
		if (!o.dead) a.group.add(halo(1.7, "#1d4a5e", x - .15, 1.05, z + .1));
	},
	meeting(b, _a, x, z) {
		const X = x + 1;
		b.add(rbox$2(3.3, .08, 1.5, .04), "#6a4c34", [
			.4,
			0,
			0,
			.5
		], {
			x: X,
			y: .75,
			z
		});
		for (const s of [-1.1, 1.1]) b.add(box(.12, .72, .9), "#3a2c20", WOOD$3, {
			x: X + s,
			y: .36,
			z
		});
		for (let i = 0; i < 6; i++) {
			const s = i < 3 ? 1 : -1;
			const p = kit(b, X - 1.05 + i % 3 * 1.05, z + s * 1.05, s > 0 ? 0 : Math.PI);
			p(rbox$2(.46, .07, .44, .03), "#5a4a3a", CLOTH$3, 0, .46);
			p(rbox$2(.44, .5, .06, .03), "#5a4a3a", CLOTH$3, 0, .78, .21);
			for (const [q, w] of [
				[-.18, -.18],
				[.18, -.18],
				[-.18, .18],
				[.18, .18]
			]) p(box(.03, .44, .03), "#2a2622", WOOD$3, q, .22, w);
		}
		for (let i = 0; i < 4; i++) b.add(box(.22, .015, .3), "#efe8d6", MATTE, {
			x: X - 1 + i * .7,
			y: .8,
			z: z + (i % 2 ? .4 : -.4),
			ry: i * .3
		});
	},
	floorlamp(b, a, x, z) {
		b.add(cyl$1(.18, .2, .04, 18), "#3a3430", STEEL, {
			x,
			y: .02,
			z
		}).add(cyl$1(.02, .02, 1.6, 8), "#8a7440", CHROME, {
			x,
			y: .8,
			z
		}).add(cyl$1(.17, .28, .34, 20), "#ffd898", glow(.8), {
			x,
			y: 1.7,
			z
		});
		a.group.add(halo(2.2, "#5a4218", x, 1.65, z + .2));
	},
	lockers(b, _a, x, z, o) {
		for (let i = 0; i < 3; i++) {
			const X = x - .62 + i * .62;
			b.add(box(.6, 1.9, .5), of([
				"#5f7a78",
				"#6a8280",
				"#55706e"
			], o, i), [
				.55,
				.4,
				0,
				.9
			], {
				x: X,
				y: .95,
				z: z - .5
			});
			for (let k = 0; k < 4; k++) b.add(box(.3, .02, .02), "#22302f", STEEL, {
				x: X,
				y: 1.5 + k * .07,
				z: z - .24
			});
			b.add(box(.04, .14, .04), "#c9ced6", CHROME, {
				x: X + .2,
				y: 1,
				z: z - .23
			});
		}
		b.add(cyl$1(.17, .17, .12, 14), "#d6782c", PAINT, {
			x: x + .3,
			y: 1.96,
			z: z - .5
		});
	},
	cargo(b, _a, x, z, o) {
		const p = kit(b, x, z, (dice$1(o.c, o.r) - .5) * .14);
		const c = of([
			"#6a7a5a",
			"#5a6a7a",
			"#7a6448"
		], o);
		p(rbox$2(1.7, 1.35, 1.5, .12), c, CLOTH$3, 0, .68);
		for (const q of [-.45, .45]) {
			p(box(.08, 1.38, 1.54), "#c79a1c", CLOTH$3, q, .69);
			p(box(.14, .12, .06), "#8a9099", CHROME, q, .8, .77);
		}
		p(box(1.74, .08, 1.54), "#c79a1c", CLOTH$3, 0, .7);
		if (dice$1(o.c, o.r, 5) > .4) p(box(.9, .5, .8), "#8a6a44", WOOD$3, .2, 1.62, -.1, { ry: .3 });
	},
	fishboxes(b, _a, x, z, o) {
		for (let i = 0; i < 5; i++) {
			const p = kit(b, x + i % 2 * .8 - .4 + (dice$1(o.c, i) - .5) * .1, z + .05, (dice$1(o.r, i) - .5) * .16);
			const y = Math.floor(i / 2) * .3;
			p(box(.76, .26, .5), i % 3 ? "#dfe6e8" : "#5f9ab0", [
				.6,
				0,
				0,
				.4
			], 0, y + .14);
			if (i > 2) for (let k = 0; k < 6; k++) p(box(.34, .05, .08), "#a8b8c4", CHROME, -.16 + k % 2 * .3, y + .29, -.16 + Math.floor(k / 2) * .15, { ry: .2 });
		}
	},
	frost(b, _a, x, z, o) {
		for (let i = 0; i < 6; i++) {
			const t = i * 1.9 + o.c;
			const q = .1 + dice$1(o.c, i) * .5;
			const h = .1 + dice$1(o.r, i) * .26;
			b.add(cyl$1(.004, .05 + h * .12, h, 5, .002), "#cfe6f2", [
				.12,
				0,
				.06,
				0
			], {
				x: x + Math.cos(t) * q,
				y: h / 2,
				z: z + Math.sin(t) * q,
				rz: Math.cos(t) * .3,
				rx: Math.sin(t) * .3
			});
		}
	},
	machine(b, a, x, z, o) {
		const X = x + .9;
		b.add(rbox$2(3.2, .25, 1.6, .04), "#3a4046", STEEL, {
			x: X,
			y: .12,
			z
		}).add(cyl$1(.6, .6, 1.9, 26), o.color ?? "#5f7a5e", PAINT, {
			x: X - .4,
			y: .95,
			z,
			rz: Math.PI / 2
		}).add(rbox$2(.8, 1.1, 1, .06), o.color ?? "#5f7a5e", PAINT, {
			x: X + 1.05,
			y: .8,
			z
		});
		for (let i = 0; i < 4; i++) b.add(ring$1(.61, .04, 24), "#3f5240", PAINT, {
			x: X - 1.15 + i * .5,
			y: .95,
			z,
			ry: Math.PI / 2
		});
		b.add(cyl$1(.12, .12, 1.6, 12), "#8a5a32", STEEL, {
			x: X - .4,
			y: 1.9,
			z: z - .4
		}).add(ring$1(.28, .035, 18), "#a83226", PAINT, {
			x: X + 1.05,
			y: 1.5,
			z: z + .1,
			rx: 1.2
		});
		for (const [q, c] of [
			[-.16, "#7dffb0"],
			[.02, "#ffc75a"],
			[.2, "#ff5a4a"]
		]) b.add(ball$1(.035, 7), c, glow(3), {
			x: X + 1.05 + q,
			y: 1.1,
			z: z + .52
		});
		a.group.add(halo(1.6, "#3a4a2a", X + 1, 1.1, z + .7));
	},
	toolbox(b, _a, x, z, o) {
		const p = kit(b, x, z, dice$1(o.c, o.r) * 2);
		p(rbox$2(.62, .26, .3, .03), "#a83226", PAINT, 0, .14);
		p(box(.3, .03, .03), "#23262c", STEEL, 0, .34);
		for (const [q, w, t] of [
			[
				.5,
				.2,
				.4
			],
			[
				-.5,
				.25,
				1.2
			],
			[
				.2,
				.42,
				2
			]
		]) p(box(.3, .025, .05), "#aab2bd", CHROME, q, .02, w, { ry: t });
	},
	hammock(b, _a, x, z) {
		const X = x + 1;
		for (const s of [-1.7, 1.7]) b.add(cyl$1(.06, .06, 2.2, 10), "#5b626e", STEEL, {
			x: X + s,
			y: 1.1,
			z
		});
		for (let i = 0; i < 9; i++) {
			const u = i / 8 - .5;
			b.add(box(.4, .05, .75 - Math.abs(u) * .5), i % 2 ? "#b08a4e" : "#9c7842", CLOTH$3, {
				x: X + u * 2.9,
				y: .62 + u * u * 3.2,
				z,
				rz: u * 1.7
			});
		}
		b.add(rbox$2(.5, .16, .4, .07), "#d8d2c0", CLOTH$3, {
			x: X - .95,
			y: 1.05,
			z
		});
	}
};
/** Things with something thin on top, like a screen on a counter: the camera may look over them from this height. */
var OVER = {
	skyback: .95,
	contract: .6,
	brolly: .6,
	spares: .9,
	longtable: .9,
	supperchair: .5,
	cleanbins: .9,
	basket: .4,
	wallphone: .3,
	bluephone: .3,
	belt: .95,
	sorter: 1.1,
	plinth: .4,
	drain2: .4,
	ear: 1,
	blackphone: .3,
	lashes: .3,
	levers: .3,
	fortwo: .8,
	goodbed: .8,
	boots: .4,
	kitchen: .9,
	stove: .9,
	vise: .9,
	bin: .9,
	grill: 1,
	loaves: .9,
	cobbler: .8,
	blooms: .7,
	checkers: .7,
	counter: 1,
	workdesk: .8,
	desk: .8,
	scanner: 1.3,
	machine: 1.3,
	console: 1,
	stanchion: .3,
	easel: .8,
	bench2: .7,
	table: .8,
	medcart: .9,
	bike: .6,
	washing: .4,
	curtain: .4,
	wheelchair: .8,
	chair: .6,
	fire: .9,
	valve: 1,
	monitor: 1,
	hatch: .4,
	exit: .3
};
var paper = (l) => (b, a, x, z, o) => {
	const [t, bg, ink, sub] = l[(o.c * 5 + o.r * 3) % l.length];
	const w = .6 + dice$1(o.c, o.r) * .24;
	a.group.add(print(t, x + (dice$1(o.r, o.c) - .5) * .5, 1.6 + dice$1(o.c, o.r, 2) * .2, z + .02, w, w * 1.35, {
		bg,
		ink,
		sub,
		turn: (dice$1(o.c, o.r, 4) - .5) * .08
	}));
};
var tube = (color, h, y = 2.55) => (b, a, x, z) => {
	b.add(box(1.3, .1, .14), "#3a4048", STEEL, {
		x,
		y: y + .07,
		z: z + .08
	}).add(cyl$1(.035, .035, 1.16, 9), color, glow(4.5), {
		x,
		y,
		z: z + .1,
		rz: Math.PI / 2
	});
	a.group.add(halo(3, h, x, y, z + .4));
};
var cage = (color, h) => (b, a, x, z) => {
	b.add(cyl$1(.12, .14, .08, 12), "#3a4048", STEEL, {
		x,
		y: 2.5,
		z: z + .05,
		rx: Math.PI / 2
	}).add(ball$1(.11, 10), color, glow(4.6), {
		x,
		y: 2.44,
		z: z + .16
	});
	for (let i = 0; i < 4; i++) b.add(ring$1(.125, .01, 12, 0), "#23262c", STEEL, {
		x,
		y: 2.44,
		z: z + .16,
		ry: i * .78
	});
	a.group.add(halo(3.2, h, x, 2.4, z + .45));
};
var pipes = (b, _a, x, z, o) => {
	b.add(cyl$1(.1, .1, 2.02, 10), "#8a5a32", STEEL, {
		x,
		y: 2.72,
		z: z + .13,
		rz: Math.PI / 2
	}).add(cyl$1(.06, .06, 2.02, 8), "#5b6a5e", STEEL, {
		x,
		y: 2.46,
		z: z + .1,
		rz: Math.PI / 2
	});
	if (dice$1(o.c, o.r, 9) < .4) b.add(cyl$1(.075, .075, 2.6, 9), "#6a7278", STEEL, {
		x: x + .7,
		y: 1.3,
		z: z + .1
	}).add(ring$1(.16, .025, 14), "#a83226", PAINT, {
		x: x + .7,
		y: 1.25,
		z: z + .24
	});
	b.add(cyl$1(.13, .13, .09, 10), "#6a4426", STEEL, {
		x: x + .96,
		y: 2.72,
		z: z + .13,
		rz: Math.PI / 2
	});
};
var fuse = (b, _a, x, z) => {
	b.add(box(.6, .8, .18), "#5b6a5e", PAINT, {
		x,
		y: 1.5,
		z: z + .09
	}).add(box(.52, .72, .03), "#66766a", PAINT, {
		x: x + .02,
		y: 1.5,
		z: z + .19
	}).add(cyl$1(.03, .03, 1.2, 7), "#8a9099", STEEL, {
		x: x - .15,
		y: 2.5,
		z: z + .06
	}).add(cyl$1(.03, .03, 1.2, 7), "#8a9099", STEEL, {
		x: x + .12,
		y: 2.5,
		z: z + .06
	}).add(box(.2, .14, .01), "#ffc75a", PAINT, {
		x,
		y: 1.66,
		z: z + .21
	});
};
var vent = (b, _a, x, z) => {
	b.add(box(.9, .5, .1), "#8a9296", PAINT, {
		x,
		y: 2.35,
		z: z + .05
	});
	for (let i = 0; i < 6; i++) b.add(box(.8, .03, .05), "#4a5256", STEEL, {
		x,
		y: 2.17 + i * .07,
		z: z + .11,
		rx: .5
	});
};
var door = (color, l, frame = "#3a3430") => (b, a, x, z, o) => {
	b.add(box(1.24, 2.3, .08), frame, PAINT, {
		x,
		y: 1.15,
		z: z + .03
	}).add(box(1.04, 2.14, .1), color, PAINT, {
		x,
		y: 1.09,
		z: z + .05
	}).add(box(.36, .5, .03), "#0f161b", GLASS$1, {
		x: x + .2,
		y: 1.66,
		z: z + .11
	}).add(box(.05, .16, .08), "#c9b27a", CHROME, {
		x: x - .38,
		y: 1.05,
		z: z + .13
	}).add(box(1.04, .24, .02), "#8a7a5a", STEEL, {
		x,
		y: .16,
		z: z + .11
	});
	const t = l[(o.c + o.r * 2) % l.length];
	if (t) a.group.add(print(t, x - .18, 1.72, z + .13, .42, .2, { bg: "#e6dfcc" }));
};
var pane = (lit, frame, h) => (b, a, x, z, o) => {
	const on = lit && dice$1(o.c, o.r, 7) < .45;
	b.add(box(1.5, 1.16, .1), frame, CLEAN$1, {
		x,
		y: 1.78,
		z: z + .04
	}).add(box(1.36, 1.02, .06), on ? lit : "#0c1a2a", on ? glow(.55) : [
		.08,
		.2,
		.18,
		0
	], {
		x,
		y: 1.78,
		z: z + .08
	}).add(box(.05, 1.02, .1), frame, CLEAN$1, {
		x,
		y: 1.78,
		z: z + .08
	}).add(box(1.6, .06, .24), frame, CLEAN$1, {
		x,
		y: 1.17,
		z: z + .1
	});
	if (!on) for (let i = 0; i < 9; i++) b.add(box(.008, .12 + dice$1(i, o.c) * .3, .01), "#6f94b8", [
		.1,
		0,
		.5,
		0
	], {
		x: x - .6 + i * .15,
		y: 1.5 + dice$1(o.c, i) * .6,
		z: z + .115
	});
	if (dice$1(o.r, o.c) < .6) for (let i = 0; i < 4 + o.c % 5; i++) b.add(box(1.36, .02, .05), "#c4ccc8", CLEAN$1, {
		x,
		y: 2.26 - i * .07,
		z: z + .14,
		rx: .4
	});
	if (on) a.group.add(halo(2, h, x, 1.7, z + .4));
};
var cork = (b, _a, x, z, o) => {
	b.add(box(1.5, .95, .05), "#6a4c34", WOOD$3, {
		x,
		y: 1.65,
		z: z + .03
	}).add(box(1.4, .85, .03), "#b08a5a", CLOTH$3, {
		x,
		y: 1.65,
		z: z + .05
	});
	for (let i = 0; i < 9; i++) b.add(box(.2 + dice$1(i, o.c) * .1, .24, .008), of([
		"#efe8d6",
		"#f0d890",
		"#c9dfe0",
		"#e8b8a8"
	], o, i), MATTE, {
		x: x - .54 + i % 5 * .27,
		y: 1.86 - Math.floor(i / 5) * .36,
		z: z + .075,
		rz: (dice$1(o.r, i) - .5) * .24
	});
};
var shelf = (b, _a, x, z, o) => {
	for (const y of [1.35, 1.95]) {
		b.add(box(1.7, .05, .3), "#6a4c34", WOOD$3, {
			x,
			y,
			z: z + .16
		});
		for (let i = 0; i < 7; i++) {
			const h = .14 + dice$1(o.c + i, y * 10) * .24;
			b.add(i % 3 ? box(.14, h, .18) : cyl$1(.07, .07, h, 10), of([
				"#8c3b34",
				"#c9b27a",
				"#4f7a6a",
				"#5f7480",
				"#b5762a",
				"#d8d2c0"
			], o, i + y * 3), MATTE, {
				x: x - .7 + i * .23,
				y: y + .025 + h / 2,
				z: z + .16
			});
		}
	}
};
var red = (b, _a, x, z) => {
	b.add(cyl$1(.09, .09, .5, 14), "#b8302a", PAINT, {
		x: x + .3,
		y: 1.1,
		z: z + .13
	}).add(cyl$1(.03, .05, .1, 9), "#1b1c1f", STEEL, {
		x: x + .3,
		y: 1.4,
		z: z + .13
	}).add(box(.24, .24, .02), "#b8302a", PAINT, {
		x: x + .3,
		y: 1.8,
		z: z + .02
	});
};
var gauges = (b, _a, x, z, o) => {
	b.add(box(1.2, .7, .14), "#4a5a58", PAINT, {
		x,
		y: 1.55,
		z: z + .07
	});
	for (let i = 0; i < 3; i++) {
		const X = x - .38 + i * .38;
		b.add(cyl$1(.14, .14, .05, 18), "#c9b27a", CHROME, {
			x: X,
			y: 1.66,
			z: z + .16,
			rx: Math.PI / 2
		}).add(cyl$1(.115, .115, .055, 18), "#efe8d6", glow(.25), {
			x: X,
			y: 1.66,
			z: z + .165,
			rx: Math.PI / 2
		}).add(box(.014, .1, .01), "#a83226", PAINT, {
			x: X,
			y: 1.69,
			z: z + .2,
			rz: dice$1(o.c, i) * 4 - 2
		}).add(ball$1(.03, 7), i === 1 ? "#ff5a4a" : "#7dffb0", glow(2.4), {
			x: X,
			y: 1.36,
			z: z + .15
		});
	}
};
var buoy = (b, _a, x, z) => {
	b.add(ring$1(.32, .09, 24), "#e8e2d0", PAINT, {
		x,
		y: 1.6,
		z: z + .1
	});
	for (let i = 0; i < 4; i++) b.add(box(.2, .2, .2), "#c8442c", PAINT, {
		x: x + Math.cos(i * 1.57 + .78) * .32,
		y: 1.6 + Math.sin(i * 1.57 + .78) * .32,
		z: z + .1,
		rz: i * 1.57 + .78
	});
};
var hatchway = (b, _a, x, z) => {
	b.add(rbox$2(1.3, 2.2, .12, .06), "#5a6a68", STEEL, {
		x,
		y: 1.2,
		z: z + .05
	}).add(rbox$2(1.06, 1.94, .14, .06), "#7a8a86", [
		.5,
		.4,
		0,
		1
	], {
		x,
		y: 1.2,
		z: z + .09
	}).add(ring$1(.26, .035, 20), "#a83226", PAINT, {
		x,
		y: 1.2,
		z: z + .2
	}).add(box(.5, .04, .04), "#a83226", PAINT, {
		x,
		y: 1.2,
		z: z + .2
	}).add(box(.04, .5, .04), "#a83226", PAINT, {
		x,
		y: 1.2,
		z: z + .2
	});
	for (const y of [.5, 1.9]) b.add(box(.14, .12, .1), "#3a4442", STEEL, {
		x: x - .6,
		y,
		z: z + .14
	});
};
var tray = (b, _a, x, z, o) => {
	b.add(box(2.02, .06, .4), "#8a949c", STEEL, {
		x,
		y: 2.75,
		z: z + .24
	}).add(box(2.02, .12, .03), "#8a949c", STEEL, {
		x,
		y: 2.8,
		z: z + .44
	});
	for (let i = 0; i < 5; i++) b.add(cyl$1(.035, .035, 2.02, 7), [
		"#2f7fc0",
		"#1b1c1f",
		"#d9a53a",
		"#2f7fc0",
		"#c8344c"
	][(i + o.r) % 5], RUBBER, {
		x,
		y: 2.82,
		z: z + .1 + i * .075,
		rz: Math.PI / 2
	});
	if (dice$1(o.c, o.r) < .35) b.add(cable$1([
		[
			x,
			2.8,
			z + .4
		],
		[
			x + .1,
			2.3,
			z + .5
		],
		[
			x + .2,
			1.9,
			z + .3
		]
	], .03), "#2f7fc0", RUBBER);
};
var clock = (b, _a, x, z) => {
	b.add(cyl$1(.27, .27, .07, 26), "#2a2622", PAINT, {
		x,
		y: 2.35,
		z: z + .05,
		rx: Math.PI / 2
	}).add(cyl$1(.235, .235, .08, 26), "#f0e8d4", glow(.3), {
		x,
		y: 2.35,
		z: z + .055,
		rx: Math.PI / 2
	}).add(box(.02, .18, .01), "#1b1c1f", PAINT, {
		x,
		y: 2.42,
		z: z + .11
	}).add(box(.02, .12, .01), "#1b1c1f", PAINT, {
		x: x + .05,
		y: 2.33,
		z: z + .11,
		rz: 1.2
	});
};
var tag = (l) => (_b, a, x, z, o) => {
	const [t, ink] = l[(o.c + o.r) % l.length];
	a.group.add(print(t, x, 1.15 + dice$1(o.c, o.r) * .4, z + .015, 1.8, .8, {
		clear: true,
		ink,
		font: "\"Segoe Print\",\"Comic Sans MS\",cursive",
		turn: (dice$1(o.r, o.c) - .5) * .2
	}));
};
var none = () => {};
/** What hangs where. The first list is on every piece of wall; the second is dealt out along it. */
var HANGS = {
	market: {
		all: [],
		some: [
			shelf,
			tag([
				["11", "#c8344c"],
				["still here", "#49b6c8"],
				["NO GODS", "#d9a53a"]
			]),
			cage("#ffd48a", "#7a4a16"),
			paper([
				[
					"LIGHTS\nOUT",
					"#e6dfcc",
					"#8c2f2a",
					"6 TO 9"
				],
				[
					"ROOM\nFOR RENT",
					"#f0d890",
					"#2a2622",
					"NO SMOKERS"
				],
				[
					"LOST\nCAT",
					"#efe8d6",
					"#2a2622",
					"GREY, ONE EAR"
				]
			]),
			fuse,
			none,
			tube("#ffb0c8", "#6a2440"),
			cork,
			vent,
			none
		]
	},
	low: {
		all: [pipes],
		some: [
			cage("#ffd9a0", "#7a5426"),
			none,
			tag([["fish 4 am", "#8fb0b8"], ["mind the drain", "#d9a53a"]]),
			fuse,
			none,
			paper([[
				"FRESH\nCRAB",
				"#e6dfcc",
				"#8c2f2a",
				"ASK FOR MO"
			], [
				"KEEP\nGATE SHUT",
				"#f0d890",
				"#2a2622"
			]]),
			vent,
			none,
			shelf
		]
	},
	drain: {
		all: [pipes],
		some: [
			cage("#ffd9a0", "#7a5426"),
			none,
			none,
			tag([["4", "#d6a531"], ["OUTFALL", "#aab2bd"]]),
			none,
			vent,
			none
		]
	},
	ward: {
		all: [],
		some: [
			pane("#ffe2ad", "#dfe6e4", "#8a6a34"),
			pane(null, "#dfe6e4", ""),
			paper([
				[
					"WASH\nYOUR\nHANDS",
					"#dcebea",
					"#2f6f70"
				],
				[
					"VISITORS\nSIGN IN",
					"#efe8d6",
					"#2a2622",
					"FRONT DESK"
				],
				[
					"HOW TO\nCOUGH",
					"#dcebea",
					"#2f6f70"
				]
			]),
			tube("#eaf6ff", "#4a6a80"),
			pane(null, "#dfe6e4", ""),
			red,
			clock,
			cork
		]
	},
	flats: {
		all: [],
		some: [
			door("#6a4a3a", [
				"1A",
				"1B",
				"1C",
				"1D",
				"1E",
				"1F"
			]),
			cage("#ffd48a", "#8a5a20"),
			door("#3f5a5e", [
				"2A",
				"2B",
				"2C"
			]),
			paper([[
				"RENT DUE\nTHE 1ST",
				"#efe8d6",
				"#8c2f2a",
				"NO EXCEPTIONS"
			], [
				"WHO TOOK\nMY SOUP POT",
				"#f0d890",
				"#2a2622",
				"2B"
			]]),
			fuse,
			door("#7a6a44", [
				"3A",
				"3C",
				"3D"
			]),
			tag([["mrs. ortiz\n< knock loud", "#5f87a0"]]),
			pane("#ffd48a", "#8a7a62", "#8a5a20")
		]
	},
	cold: {
		all: [tray],
		some: [
			tube("#bfeaff", "#2f6f9a", 2.4),
			none,
			paper([[
				"NO FOOD\nOR DRINK",
				"#e4eef4",
				"#2f5f7a"
			], [
				"4°C",
				"#e4eef4",
				"#2f5f7a",
				"KEEP DOOR SHUT"
			]]),
			none,
			gauges,
			none,
			red
		]
	},
	customs: {
		all: [],
		some: [
			clock,
			paper([
				[
					"DECLARE\nALL FOOD",
					"#e6dfcc",
					"#2f5a44",
					"SEEDS, MEAT, FRUIT"
				],
				[
					"HAVE YOUR\nPAPERS\nREADY",
					"#dfe8d8",
					"#2f5a44"
				],
				[
					"NO\nPHOTOS",
					"#e6dfcc",
					"#8c2f2a"
				]
			]),
			tube("#fff0cc", "#7a6434", 2.75),
			cork,
			none,
			pane("#ffe2ad", "#8d6846", "#8a6a34"),
			red
		]
	},
	office: {
		all: [],
		some: [
			pane("#ffe2ad", "#8d6846", "#8a6a34"),
			paper([[
				"412 DAYS\nWITHOUT\nA DECISION",
				"#e6e2d4",
				"#3a4a5a"
			], [
				"WE\nAGREE",
				"#dfe6ee",
				"#2f4f6a"
			]]),
			pane(null, "#8d6846", ""),
			clock,
			cork,
			tube("#fff0cc", "#7a6434", 2.75),
			shelf
		]
	},
	crane: {
		all: [],
		some: [
			gauges,
			cage("#cfe8ff", "#3a5a7a"),
			none,
			hatchway,
			red,
			paper([[
				"HARD\nHATS",
				"#f0d890",
				"#2a2622"
			], [
				"MAX\n40 TON",
				"#e6dfcc",
				"#8c2f2a"
			]]),
			vent,
			none,
			fuse
		]
	},
	ship: {
		all: [pipes],
		some: [
			cage("#ffe0b0", "#7a5426"),
			none,
			hatchway,
			gauges,
			buoy,
			none,
			paper([[
				"LIFE\nJACKETS",
				"#e6dfcc",
				"#c8442c",
				"UNDER BUNKS"
			], [
				"DECK B",
				"#dfe6e8",
				"#2f4f6a"
			]]),
			red,
			shelf,
			none
		]
	},
	hold: {
		all: [pipes],
		some: [
			cage("#bfe4ff", "#2f5f80"),
			none,
			gauges,
			none,
			vent,
			fuse,
			hatchway,
			none
		]
	}
};
/** How loose things are dealt out over the ground of a place: near walls, now and then. */
var LOOSE = {
	yard: [["litter", .12], ["weeds", .3]],
	lot: [["weeds", .3], ["litter", .12]],
	sub: [["weeds", .34]],
	port: [["litter", .12], ["weeds", .12]],
	wharf: [["litter", .12], ["ropes", .03]],
	market: [["litter", .16]],
	low: [["litter", .2]],
	drain: [["litter", .16]],
	flats: [["litter", .09]],
	ship: [["litter", .07]],
	hold: [["frost", .12]],
	crane: [["litter", .06]],
	cold: [["frost", .08]],
	ward: [],
	customs: [],
	office: []
};
var skinName = (s, all) => Object.keys(all).find((k) => all[k] === s) ?? "";
// src/town.ts
/** What a town is made of: houses, shops, trees and a sky that is really a screen. Used by places that are built in sections. */
/** Soft edges cost a lot of triangles, so only things thick enough to show them get any. */
/** A painted board. */
function sign(s, x, y, z, _k = 1) {
	const c = document.createElement("canvas");
	c.height = 96;
	c.width = Math.round(96 * s.w / s.h);
	const p = c.getContext("2d");
	p.fillStyle = s.on ?? "#fbf3e2";
	p.fillRect(0, 0, c.width, 96);
	let size = 66;
	do
		p.font = `700 ${size}px Georgia, 'Times New Roman', serif`;
	while (p.measureText(s.text).width > c.width - 24 && --size > 14);
	p.fillStyle = s.color;
	p.textAlign = "center";
	p.textBaseline = "middle";
	p.fillText(s.text, c.width / 2, 51);
	const q = new Mesh(new PlaneGeometry(s.w, s.h), new MeshBasicMaterial({
		map: texture(c),
		color: new Color(.92, .88, .82),
		fog: false
	}));
	q.position.set(x, y, z);
	q.userData.own = true;
	return q;
}
var rbox$1 = (w, h, d, r) => Math.min(w, h, d) > .4 ? rbox$2(w, h, d, r) : new BoxGeometry(w, h, d);
var WALL = [
	.75,
	0,
	0,
	.35
];
var ROOF = [
	.8,
	0,
	0,
	.8
];
var WOOD$2 = [
	.75,
	0,
	0,
	.5
];
var LEAF$1 = [
	.95,
	0,
	0,
	.5
];
var GLASS = [
	.12,
	.25,
	0,
	0
];
/** Always the same "random" number for the same place, so a section looks the same when you come back. */
var dice = (c, r, n = 0) => {
	const s = Math.sin(c * 127.1 + r * 311.7 + n * 74.7) * 43758.5453;
	return s - Math.floor(s);
};
/** One building. The foot stays, the rest is one piece that ducks when it hides you. */
function house(a, h) {
	const b = a.props;
	const kind = h.kind ?? "home";
	const x = (h.c + h.w / 2) * 2 - 1;
	const z = (h.r + h.h / 2) * 2 - 1;
	const W = h.w * 2 - .4;
	const D = h.h * 2 - .4;
	const wall = h.wall ?? "#e9dcc6";
	const roof = h.roof ?? "#7d5a4c";
	const trim = h.trim ?? "#fbf6ea";
	const face = h.front === "N" ? -1 : 1;
	const floors = h.floors ?? (kind === "home" ? 2 : 1);
	const H = kind === "home" ? floors * 2.45 : kind === "shop" ? 1.2 + floors * 2.5 : kind === "hall" ? 5.4 : 6.4;
	b.add(rbox$1(W, .7, D, .04), kind === "home" ? "#a8998a" : "#b8ab9b", WALL, {
		x,
		y: .35,
		z
	}).add(rbox$1(W - .4, .05, D - .4, .02), "#8a6a4a", WOOD$2, {
		x,
		y: .71,
		z
	});
	for (const s of [-1, 1]) b.add(rbox$1(W, .28, .18, .02), wall, WALL, {
		x,
		y: .82,
		z: z + s * (D / 2 - .09)
	}).add(rbox$1(.18, .28, D, .02), wall, WALL, {
		x: x + s * (W / 2 - .09),
		y: .82,
		z
	});
	b.add(rbox$1(.12, .2, D * .9, .02), wall, WALL, {
		x: x - W * .16,
		y: .8,
		z
	}).add(rbox$1(W * .62, .2, .12, .02), wall, WALL, {
		x: x + W * .15,
		y: .8,
		z: z - face * D * .08
	});
	const u = new PropBuilder();
	const kids = [];
	const y0 = .7;
	u.add(rbox$1(W, H, D, .04), wall, WALL, { y: H / 2 });
	for (const sx of [-1, 1]) for (const sz of [-1, 1]) u.add(rbox$1(.22, H, .22, .03), trim, WALL, {
		x: sx * (W / 2 - .02),
		y: H / 2,
		z: sz * (D / 2 - .02)
	});
	const pane = (px, py, pz, w, t, side, lit, shut) => {
		const s = Math.sign(side ? px : pz);
		const at = (w0, h0, d0, off) => side ? rbox$1(d0, h0, w0, .015) : rbox$1(w0, h0, d0, .015);
		const o = (k) => side ? [px + s * k, pz] : [px, pz + s * k];
		const [fx, fz] = o(.03);
		const [gx, gz] = o(.07);
		u.add(at(w + .2, t + .2, .1, 0), trim, WALL, {
			x: fx,
			y: py,
			z: fz
		}).add(at(w, t, .08, 0), lit ? "#ffd48a" : "#7fa0b4", lit ? glow(.75) : GLASS, {
			x: gx,
			y: py,
			z: gz
		}).add(at(.05, t, .1, 0), trim, WALL, {
			x: gx,
			y: py,
			z: gz
		}).add(at(w + .34, .08, .24, 0), trim, WALL, {
			x: fx,
			y: py - t / 2 - .12,
			z: fz
		});
		if (shut) for (const q of [-1, 1]) {
			const k = q * (w / 2 + .28);
			u.add(at(.3, t + .12, .08, 0), shut, WALL, side ? {
				x: fx,
				y: py,
				z: pz + k
			} : {
				x: px + k,
				y: py,
				z: fz
			});
		}
	};
	const accent = h.door ?? [
		"#6d8f96",
		"#8a5f56",
		"#6f8060",
		"#7a6a8c",
		"#b08a4e"
	][Math.floor(dice(h.c, h.r, 1) * 5)];
	const front = face * D / 2;
	const n = Math.max(2, Math.floor(W / 2.3));
	if (kind === "home") {
		const door = Math.floor(dice(h.c, h.r, 2) * n);
		for (let f = 0; f < floors; f++) {
			for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
				const px = -W / 2 + (i + .5) * (W / n);
				if (f === 0 && i === door && s === face) continue;
				pane(px, 1.3 + f * 2.45, s * D / 2, .85, 1.15, false, dice(h.c + i, h.r + f, s) > .45, accent);
			}
			for (const s of [-1, 1]) for (const k of [-.24, .24]) pane(s * W / 2, 1.3 + f * 2.45, k * D, .8, 1.1, true, dice(h.c, h.r + f, s + k) > .5);
		}
		if (floors > 1) u.add(rbox$1(W + .12, .14, D + .12, .03), trim, WALL, { y: 2.45 });
		const dx = -W / 2 + (door + .5) * (W / n);
		u.add(rbox$1(1.15, 2.15, .12, .02), trim, WALL, {
			x: dx,
			y: 1.06,
			z: front
		}).add(rbox$1(.92, 1.98, .14, .02), accent, PAINT, {
			x: dx,
			y: .99,
			z: front + face * .03
		}).add(ball$1(.045, 8), "#e0b860", [
			.25,
			.9,
			0,
			.1
		], {
			x: dx + .34,
			y: .95,
			z: front + face * .13
		}).add(rbox$1(1.7, .12, 1, .03), roof, ROOF, {
			x: dx,
			y: 2.36,
			z: front + face * .48,
			rx: face * .12
		});
		for (const s of [-.72, .72]) u.add(cyl$1(.05, .05, 2.3, 8), trim, WALL, {
			x: dx + s,
			y: 1.15,
			z: front + face * .86
		});
		b.add(rbox$1(1.8, .7, .95, .04), "#b8ab9b", WALL, {
			x: x + dx,
			y: .35,
			z: z + front + face * .4
		}).add(rbox$1(1.5, .35, .4, .03), "#c4b8a8", WALL, {
			x: x + dx,
			y: .17,
			z: z + front + face * 1.02
		});
		if (h.text) {
			const q = sign({
				text: h.text,
				color: "#4a3a2c",
				w: .6,
				h: .36
			}, dx + .95, 1.75, front + face * .09, 1);
			if (face > 0) kids.push(q);
		}
		const rise = Math.min(2.4, D * .36);
		const half = D / 2;
		const slope = Math.atan(rise / half);
		const long = (half + .4) / Math.cos(slope);
		u.add(cyl$1(1, 1, W - .06, 3, .001), wall, WALL, {
			y: H + rise / 3,
			rx: -Math.PI / 2,
			rz: Math.PI / 2,
			sx: D / 1.732,
			sz: rise / 1.5
		});
		for (const s of [-1, 1]) {
			const mz = s * (half + .4) / 2;
			const my = H + rise - Math.tan(slope) * Math.abs(mz) + .09;
			u.add(rbox$1(W + .7, .16, long, .03), roof, ROOF, {
				y: my,
				z: mz,
				rx: s * slope
			});
			for (let i = 0; i < 5; i++) {
				const q = (i + .7) / 5.2;
				u.add(rbox$1(W + .72, .05, .07, .01), roof, [
					.6,
					0,
					0,
					1
				], {
					y: H + rise - Math.tan(slope) * q * (half + .4) + .19,
					z: s * q * (half + .4),
					rx: s * slope
				});
			}
		}
		u.add(rbox$1(W + .74, .14, .3, .04), trim, WALL, { y: H + rise + .16 }).add(rbox$1(.65, 1.5, .65, .03), "#a3685a", WALL, {
			x: W * .28,
			y: H + rise * .72 + .5,
			z: -D * .12
		}).add(rbox$1(.8, .14, .8, .03), trim, WALL, {
			x: W * .28,
			y: H + rise * .72 + 1.28,
			z: -D * .12
		});
		a.raise(u, x, y0, z, W + .7, H + rise + .5, D + .8, kids);
		return;
	}
	if (kind === "shop") {
		u.add(rbox$1(W * .62, 1.75, .1, .03), trim, WALL, {
			x: -W * .13,
			y: 1.05,
			z: front
		}).add(rbox$1(W * .58, 1.55, .12, .02), "#ffdca0", glow(.62), {
			x: -W * .13,
			y: 1.05,
			z: front + face * .02
		});
		for (let i = 1; i < 4; i++) u.add(rbox$1(.06, 1.6, .14, .01), trim, WALL, {
			x: -W * .42 + i * W * .145,
			y: 1.05,
			z: front + face * .03
		});
		u.add(rbox$1(1.3, 2, .12, .03), accent, PAINT, {
			x: W * .33,
			y: .98,
			z: front
		}).add(rbox$1(.95, 1.5, .14, .02), "#ffdca0", glow(.5), {
			x: W * .33,
			y: 1.1,
			z: front + face * .02
		});
		b.add(rbox$1(1.3, .66, .14, .02), accent, PAINT, {
			x: x + W * .33,
			y: .36,
			z: z + front + face * .02
		});
		const k = Math.round(W / .5);
		for (let i = 0; i < k; i++) u.add(rbox$1(W / k + .005, .07, 1.25, .015), i % 2 ? "#fbf6ea" : accent, WALL, {
			x: -W / 2 + (i + .5) * (W / k),
			y: 2.28,
			z: front + face * .55,
			rx: face * .32
		});
		for (let f = 1; f <= floors; f++) for (let i = 0; i < n; i++) for (const s of f === 1 && floors === 1 ? [] : [-1, 1]) if (f > 1) pane(-W / 2 + (i + .5) * (W / n), 1.9 + (f - 1) * 2.5, s * D / 2, .95, 1.25, false, dice(h.c + i, h.r + f, s) > .5);
		for (const s of [-1, 1]) pane(s * W / 2, 1.3, 0, 1.2, 1.2, true, true);
		u.add(rbox$1(1, 2, .1, .02), "#8a8078", PAINT, {
			x: -W * .25,
			y: 1,
			z: -front
		});
		pane(W * .2, 1.35, -front, 1.1, .9, false, false);
		u.add(rbox$1(W + .24, .5, D + .24, .04), trim, WALL, { y: H }).add(rbox$1(W - .3, .1, D - .3, .02), "#b9ab98", ROOF, { y: H + .24 }).add(rbox$1(1.2, .7, 1, .05), "#d8d4cc", PAINT, {
			x: W * .22,
			y: H + .55,
			z: -face * D * .18
		});
		if (h.text && face > 0) kids.push(sign({
			text: h.text,
			color: "#5a3f2a",
			w: Math.min(W * .86, h.text.length * .52),
			h: .75
		}, 0, 3.05, front + .06, 1));
		if (h.text) u.add(rbox$1(W * .9, .86, .08, .03), "#fbf6ea", WALL, {
			y: 3.05,
			z: front
		});
		a.raise(u, x, y0, z, W + .3, H + 1, D + 1.6, kids);
		return;
	}
	if (kind === "hall") {
		for (let i = 0; i < 6; i++) u.add(cyl$1(.24, .28, 4.3, 16), trim, WALL, {
			x: -W * .34 + i * W * .136,
			y: 2.15,
			z: front + .75
		});
		u.add(rbox$1(W * .8, .6, 1.5, .05), trim, WALL, {
			y: 4.55,
			z: front + .55
		}).add(rbox$1(W + .3, .4, D + .3, .05), trim, WALL, { y: H }).add(rbox$1(W - .4, .5, D - .4, .05), roof, ROOF, { y: H + .35 });
		b.add(rbox$1(W * .86, .5, 1.7, .03), "#cfc4b4", WALL, {
			x,
			y: .25,
			z: z + front + .7
		}).add(rbox$1(W * .9, .25, 2.3, .03), "#d8cebf", WALL, {
			x,
			y: .12,
			z: z + front + .85
		});
		for (let i = 0; i < 5; i++) if (i !== 2) pane(-W * .36 + i * W * .18, 2.2, front, 1.2, 2.4, false, true);
		u.add(rbox$1(2, 3, .12, .03), accent, PAINT, {
			y: 1.5,
			z: front
		});
		for (let i = 0; i < 6; i++) pane(-W * .4 + i * W * .16, 2.6, -front, 1, 1.8, false, i % 2 === 0);
		u.add(rbox$1(3, 4, 3, .05), wall, WALL, { y: H + 2.4 }).add(rbox$1(3.4, .3, 3.4, .05), trim, WALL, { y: H + 4.4 }).add(cyl$1(.02, 2.4, 2.2, 4, .001), roof, ROOF, {
			y: H + 5.6,
			ry: Math.PI / 4
		});
		u.add(cyl$1(1.05, 1.05, .1, 30), trim, WALL, {
			y: H + 2.7,
			z: 1.52,
			rx: Math.PI / 2
		}).add(cyl$1(.92, .92, .12, 30), "#fff4d8", glow(.7), {
			y: H + 2.7,
			z: 1.53,
			rx: Math.PI / 2
		}).add(rbox$1(.07, .62, .05, .01), "#2a2420", PAINT, {
			y: H + 2.98,
			z: 1.62
		}).add(rbox$1(.07, .42, .05, .01), "#2a2420", PAINT, {
			x: -.16,
			y: H + 2.6,
			z: 1.62,
			rz: 2.2
		});
		if (h.text) kids.push(sign({
			text: h.text,
			color: "#5a3f2a",
			w: 6,
			h: .5
		}, 0, 4.56, front + 1.32, 1));
		a.raise(u, x, y0, z, W + .4, H + 6.8, D + 2.6, kids);
		return;
	}
	u.add(rbox$1(W + .1, .5, D + .1, .04), "#8fc4d4", PAINT, { y: 1.1 });
	const teeth = Math.round(D / 3);
	for (let i = 0; i < teeth; i++) {
		const q = -D / 2 + (i + .5) * (D / teeth);
		u.add(rbox$1(W - .2, .16, D / teeth * 1.12, .03), "#dfe6ea", PAINT, {
			y: H + .6,
			z: q,
			rx: -.42
		}).add(rbox$1(W - .5, .95, .1, .03), "#d8f2ff", glow(.9), {
			y: H + .62,
			z: q + D / teeth / 2 - .06
		});
	}
	for (let i = 0; i < Math.floor(D / 2.4); i++) {
		const q = -D / 2 + (i + .7) * 2.4;
		pane(-W / 2, 3.9, q, 1.6, .8, true, true);
	}
	for (let i = 0; i < Math.floor(W / 2.4); i++) pane(-W / 2 + (i + .7) * 2.4, 3.9, D / 2, 1.6, .8, false, true);
	if (h.text) kids.push(sign({
		text: h.text,
		color: "#2f6f86",
		on: "#f1f4f5",
		w: W * .8,
		h: 1
	}, 0, 5.3, D / 2 + .08, 1));
	for (const s of [-1, 1]) u.add(cyl$1(.5, .6, 3.4, 20), "#e8edf0", PAINT, {
		x: s * W * .25,
		y: H + 1.9,
		z: -D * .3
	}).add(ring$1(.52, .07, 20), "#8fc4d4", PAINT, {
		x: s * W * .25,
		y: H + 3.5,
		z: -D * .3,
		rx: Math.PI / 2
	});
	a.raise(u, x, y0, z, W + .2, H + 3.8, D + .3, kids);
}
var crown = (a, x, z, y, blobs, tones, o, dots = "") => {
	const u = new PropBuilder();
	let w = 0;
	let top = 0;
	for (const [i, [dx, dy, dz, r]] of blobs.entries()) {
		u.add(ball$1(r, 9), tones[(i + o.c + o.r) % tones.length], LEAF$1, {
			x: dx,
			y: dy,
			z: dz,
			sy: .86,
			ry: i
		});
		w = Math.max(w, Math.abs(dx) + r, Math.abs(dz) + r);
		top = Math.max(top, dy + r);
	}
	if (dots) for (let i = 0; i < 11; i++) {
		const q = blobs[i % blobs.length];
		const t = i * 2.4;
		u.add(ball$1(.1, 7), dots, [
			.5,
			0,
			.12,
			0
		], {
			x: q[0] + Math.cos(t) * q[3] * .9,
			y: q[1] + Math.sin(i * 1.7) * q[3] * .4,
			z: q[2] + Math.abs(Math.sin(t)) * q[3] * .92
		});
	}
	a.raise(u, x, y, z, w * 1.7, top, w * 1.7);
};
var TOWN = {
	tree(b, a, x, z, o) {
		const k = .9 + dice(o.c, o.r) * .35;
		b.add(cyl$1(.13 * k, .21 * k, 2.4 * k, 10), "#6a4f3a", WOOD$2, {
			x,
			y: 1.2 * k,
			z
		}).add(ring$1(.62, .07, 18), "#a8998a", WALL, {
			x,
			y: .05,
			z,
			rx: Math.PI / 2
		}).add(cyl$1(.58, .58, .05, 16), "#5a4636", LEAF$1, {
			x,
			y: .03,
			z
		});
		crown(a, x, z, 2 * k, [
			[
				0,
				1.1 * k,
				0,
				1.15 * k
			],
			[
				.75 * k,
				.8 * k,
				.2,
				.8 * k
			],
			[
				-.7 * k,
				.75 * k,
				.25,
				.85 * k
			],
			[
				.1,
				.7 * k,
				.75 * k,
				.75 * k
			],
			[
				-.1,
				.85 * k,
				-.7 * k,
				.8 * k
			]
		], [
			"#7d9a48",
			"#8aa552",
			"#6f8d42",
			"#a3a84e"
		], o);
	},
	/** A fruit tree, low and round. */
	fruit(b, a, x, z, o) {
		b.add(cyl$1(.1, .17, 1.3, 9), "#6a4f3a", WOOD$2, {
			x,
			y: .65,
			z
		});
		crown(a, x, z, 1.05, [
			[
				0,
				.75,
				0,
				.9
			],
			[
				.5,
				.55,
				.3,
				.62
			],
			[
				-.5,
				.6,
				.25,
				.64
			],
			[
				0,
				.55,
				-.45,
				.66
			]
		], [
			"#6f8f40",
			"#7d9a48",
			"#62823a"
		], o, "#ff9a3c");
	},
	hedge(b, a, x, z, o) {
		const rows = a.def.rows;
		const me = rows[o.r][o.c];
		const up = rows[o.r - 1]?.[o.c] === me || rows[o.r + 1]?.[o.c] === me;
		b.add(rbox$1(up ? .9 : 2.05, .85, up ? 2.05 : .9, .24), (o.c + o.r) % 2 ? "#64834a" : "#5c7a44", LEAF$1, {
			x,
			y: .42,
			z
		});
	},
	/** A white fence. It runs whichever way its neighbours are. */
	picket(b, a, x, z, o) {
		const rows = a.def.rows;
		const me = rows[o.r][o.c];
		const up = rows[o.r - 1]?.[o.c] === me || rows[o.r + 1]?.[o.c] === me;
		const flat = rows[o.r][o.c - 1] === me || rows[o.r][o.c + 1] === me || !up;
		for (const side of [...flat ? [false] : [], ...up ? [true] : []]) {
			for (let i = 0; i < 6; i++) {
				const q = -.84 + i * .336;
				b.add(rbox$1(side ? .05 : .15, .85, side ? .15 : .05, .02), "#fbf6ea", WALL, {
					x: x + (side ? 0 : q),
					y: .45,
					z: z + (side ? q : 0)
				});
			}
			for (const y of [.28, .66]) b.add(rbox$1(side ? .05 : 2, .08, side ? 2 : .05, .02), "#f1ead9", WALL, {
				x: x + (side ? -.04 : 0),
				y,
				z: z + (side ? 0 : -.04)
			});
		}
	},
	/** A street lamp that is on, although it never gets dark. */
	post(b, a, x, z) {
		b.add(cyl$1(.14, .2, .4, 14), "#3f4a4e", STEEL, {
			x,
			y: .2,
			z
		}).add(cyl$1(.05, .07, 3, 10), "#3f4a4e", STEEL, {
			x,
			y: 1.7,
			z
		}).add(ball$1(.24, 14), "#fff0cc", glow(1.6), {
			x,
			y: 3.35,
			z
		}).add(cyl$1(.05, .3, .14, 14), "#3f4a4e", STEEL, {
			x,
			y: 3.6,
			z
		});
		a.group.add(halo(1.6, "#6a4a20", x, 3.35, z + .2));
	},
	seat(b, _a, x, z, o) {
		for (let i = 0; i < 3; i++) b.add(rbox$1(1.7, .06, .15, .02), "#a8794e", WOOD$2, {
			x,
			y: .48,
			z: z - .18 + i * .18
		}).add(rbox$1(1.7, .13, .05, .02), "#a8794e", WOOD$2, {
			x,
			y: .62 + i * .17,
			z: z + (o.back ? .33 : -.33)
		});
		for (const s of [-.7, .7]) b.add(rbox$1(.07, .48, .5, .02), "#3f4a4e", STEEL, {
			x: x + s,
			y: .24,
			z
		});
	},
	tub(b, _a, x, z, o) {
		b.add(rbox$1(1.5, .55, .8, .06), "#d8a07c", CERAMIC, {
			x,
			y: .27,
			z
		}).add(rbox$1(1.36, .08, .66, .02), "#5a4636", LEAF$1, {
			x,
			y: .54,
			z
		});
		for (let i = 0; i < 12; i++) {
			const px = x - .58 + i % 6 * .23;
			const pz = z - .16 + Math.floor(i / 6) * .32;
			b.add(cyl$1(.02, .02, .28, 5, .002), "#5f7f46", LEAF$1, {
				x: px,
				y: .7,
				z: pz
			}).add(ball$1(.11, 7), [
				"#e86a7a",
				"#ffd45a",
				"#f4f0ff",
				"#c07ae0"
			][(i + o.c) % 4], LEAF$1, {
				x: px,
				y: .88 + i % 3 * .05,
				z: pz
			});
		}
	},
	letterbox(b, _a, x, z) {
		b.add(cyl$1(.05, .05, 1, 8), "#fbf6ea", WALL, {
			x,
			y: .5,
			z
		}).add(rbox$1(.3, .26, .5, .06), "#5f87a0", PAINT, {
			x,
			y: 1.1,
			z
		}).add(rbox$1(.03, .2, .06, .01), "#d85a4a", PAINT, {
			x: x + .17,
			y: 1.25,
			z: z + .1
		});
	},
	/** The fountain in the square: 3 by 3 tiles, drawn from its top left one. */
	fountain(b, a, x, z, o) {
		if (!o.first) return;
		const X = x + 2;
		const Z = z + 2;
		b.add(cyl$1(2.9, 3, .55, 40, .06), "#d8cebf", WALL, {
			x: X,
			y: .27,
			z: Z
		}).add(cyl$1(2.6, 2.6, .06, 40), "#4f9ab0", [
			.05,
			.3,
			.12,
			0
		], {
			x: X,
			y: .56,
			z: Z
		}).add(cyl$1(.3, .45, 1.6, 18), "#d8cebf", WALL, {
			x: X,
			y: 1.1,
			z: Z
		}).add(cyl$1(1.25, .5, .3, 30), "#e2dacc", WALL, {
			x: X,
			y: 1.8,
			z: Z
		}).add(cyl$1(1.1, 1.1, .05, 30), "#6fb6c8", [
			.05,
			.3,
			.2,
			0
		], {
			x: X,
			y: 1.95,
			z: Z
		});
		for (let i = 0; i < 10; i++) {
			const t = i / 10 * Math.PI * 2;
			b.add(cyl$1(.025, .04, 1.3, 6, .004), "#d8f4ff", [
				.1,
				.1,
				.5,
				0
			], {
				x: X + Math.cos(t) * 1.35,
				y: 1.25,
				z: Z + Math.sin(t) * 1.35,
				rx: Math.sin(t) * .16,
				rz: -Math.cos(t) * .16
			});
		}
	},
	swings(b, _a, x, z, o) {
		if (!o.first) return;
		const X = x + 2;
		for (const s of [-1, 1]) for (const q of [-1, 1]) b.add(cyl$1(.05, .05, 2.7, 8), "#d85a4a", PAINT, {
			x: X + s * 1.9,
			y: 1.28,
			z: z + q * .5,
			rx: q * -.36
		});
		b.add(cyl$1(.05, .05, 3.9, 8), "#d85a4a", PAINT, {
			x: X,
			y: 2.5,
			z,
			rz: Math.PI / 2
		});
		for (const s of [-.9, .9]) {
			for (const q of [-.22, .22]) b.add(cyl$1(.014, .014, 1.95, 5, .002), "#8a8f94", STEEL, {
				x: X + s + q,
				y: 1.52,
				z
			});
			b.add(rbox$1(.55, .05, .24, .02), "#3f4a4e", PAINT, {
				x: X + s,
				y: .55,
				z
			});
		}
	},
	/** A street name on a post. */
	way(b, a, x, z, o) {
		b.add(cyl$1(.05, .05, 2.5, 8), "#3f4a4e", STEEL, {
			x,
			y: 1.25,
			z
		});
		const w = Math.max(1.4, o.text.length * .2);
		b.add(rbox$1(w + .1, .44, .06, .03), "#3f7a5a", PAINT, {
			x,
			y: 2.35,
			z: z + .05
		});
		a.group.add(sign({
			text: o.text,
			color: "#fbf6ea",
			on: "#3f7a5a",
			w,
			h: .34
		}, x, 2.35, z + .1, 1));
	},
	/** A gate across a road: two posts and a bar, with a sign over it. */
	arch(b, a, x, z, o) {
		if (!o.first) return;
		const w = (o.wide ?? 4) * 2;
		const X = x + w / 2 - 1;
		const u = new PropBuilder();
		for (const s of [-1, 1]) b.add(rbox$1(.7, 1, .7, .05), "#d8cebf", WALL, {
			x: X + s * (w / 2 + .2),
			y: .5,
			z
		});
		for (const s of [-1, 1]) u.add(rbox$1(.5, 3.4, .5, .05), "#e9dcc6", WALL, {
			x: s * (w / 2 + .2),
			y: 1.7
		});
		u.add(rbox$1(w + 1.4, .9, .4, .06), "#fbf6ea", WALL, { y: 3.5 }).add(rbox$1(w + 1.7, .16, .6, .04), "#7d5a4c", ROOF, { y: 4.02 });
		a.raise(u, X, .8, z, w + 1.6, 4.3, .8, [sign({
			text: o.text,
			color: "#5a3f2a",
			w: Math.min(w, o.text.length * .62),
			h: .66
		}, 0, 3.5, .23, 1)]);
	},
	/** A shut steel door in something that is not a house: a way on that is not open yet. */
	shut(b, _a, x, z) {
		b.add(rbox$1(2, 2.6, .4, .05), "#dfe6ea", PAINT, {
			x,
			y: 1.3,
			z
		}).add(rbox$1(1.5, 2.1, .44, .04), "#8fc4d4", PAINT, {
			x,
			y: 1.1,
			z
		}).add(rbox$1(.08, 1.9, .48, .01), "#4a6470", PAINT, {
			x,
			y: 1.1,
			z
		}).add(rbox$1(.5, .1, .48, .02), "#ff8a5a", glow(1.4), {
			x,
			y: 2.36,
			z
		});
	},
	car(b, _a, x, z, o) {
		if (!o.first) return;
		const X = x + 1;
		b.add(rbox$1(3.2, .7, 1.5, .28), "#f1ece2", PAINT, {
			x: X,
			y: .62,
			z
		}).add(rbox$1(1.9, .75, 1.36, .3), "#f1ece2", PAINT, {
			x: X - .1,
			y: 1.2,
			z
		}).add(rbox$1(1.7, .45, 1.4, .1), "#40586a", GLASS, {
			x: X - .1,
			y: 1.22,
			z
		}).add(rbox$1(3.22, .1, 1.52, .04), "#8fc4d4", PAINT, {
			x: X,
			y: .62,
			z
		});
		for (const s of [-1, 1]) for (const q of [-1, 1]) b.add(ring$1(.24, .1, 16), "#2a2d30", [
			.9,
			0,
			0,
			.6
		], {
			x: X + s * 1.05,
			y: .32,
			z: z + q * .7
		});
	}
};
/** The edge of the world: an evening sky with seams in it, and grass that goes on underneath. */
function horizon(w, h, real = false) {
	const g = new Group();
	const c = document.createElement("canvas");
	c.width = 1024;
	c.height = 512;
	const x = c.getContext("2d");
	const l = x.createLinearGradient(0, 0, 0, 512);
	for (const [k, q] of real ? [
		[0, "#6f9fd0"],
		[.5, "#a9c8e0"],
		[.85, "#dfe8ea"],
		[1, "#eef0e8"]
	] : [
		[0, "#5c79b0"],
		[.35, "#a99ab4"],
		[.6, "#eaa57e"],
		[.82, "#ffcf8a"],
		[1, "#ffe7b4"]
	]) l.addColorStop(k, q);
	x.fillStyle = l;
	x.fillRect(0, 0, 1024, 512);
	for (let i = 0; i < 46; i++) {
		const y = 60 + dice(i, 1) * 330;
		const len = 60 + dice(i, 2) * 190;
		const px = dice(i, 3) * 1024;
		for (const [dy, tone] of real ? [[0, "rgba(255,255,255,.2)"], [5, "rgba(190,205,220,.16)"]] : [[0, "rgba(255,214,170,.17)"], [5, "rgba(220,120,110,.13)"]]) for (const off of [
			-1024,
			0,
			1024
		]) {
			x.fillStyle = tone;
			x.beginPath();
			x.ellipse(px + off, y + dy, len, 5 + dice(i, 4) * 9, 0, 0, 7);
			x.fill();
		}
	}
	for (const [base, tone, k] of real ? [
		[
			452,
			"#9fb0b8",
			1
		],
		[
			474,
			"#8a9e94",
			2
		],
		[
			494,
			"#7f9468",
			3
		]
	] : [
		[
			452,
			"#b98a86",
			1
		],
		[
			474,
			"#94767c",
			2
		],
		[
			494,
			"#7a6a62",
			3
		]
	]) {
		x.fillStyle = tone;
		x.beginPath();
		x.moveTo(0, 512);
		for (let i = 0; i <= 1024; i += 8) x.lineTo(i, base - Math.sin(i / 1024 * Math.PI * 2 * k + k) * 13 - Math.sin(i / 1024 * Math.PI * 2 * (k * 3)) * 6);
		x.lineTo(1024, 512);
		x.fill();
	}
	if (!real) {
		x.strokeStyle = "rgba(255,255,255,.13)";
		for (let i = 0; i <= 1024; i += 128) {
			x.beginPath();
			x.moveTo(i + .5, 0);
			x.lineTo(i + .5, 512);
			x.stroke();
		}
		for (let i = 0; i <= 512; i += 102.4) {
			x.beginPath();
			x.moveTo(0, i);
			x.lineTo(1024, i);
			x.stroke();
		}
		x.fillStyle = "rgba(120,190,255,.16)";
		x.fillRect(641, 205, 126, 101);
	}
	const map = texture(c);
	const W = w * 2;
	const H = h * 2;
	const wall = (len, px, pz, ry, own) => {
		const q = new Mesh(new PlaneGeometry(len, 46), new MeshBasicMaterial({
			map,
			color: new Color(1.05, 1.05, 1.05),
			fog: false
		}));
		q.position.set(px, 21, pz);
		q.rotation.y = ry;
		q.userData.own = own;
		g.add(q);
	};
	wall(W + 60, W / 2, -14, 0, true);
	wall(H + 60, -26, H / 2, Math.PI / 2, false);
	wall(H + 60, W + 24, H / 2, -Math.PI / 2, false);
	for (const [w0, h0, px, pz] of [
		[
			W + 80,
			40,
			W / 2,
			-21
		],
		[
			W + 80,
			40,
			W / 2,
			H + 19
		],
		[
			40,
			H,
			-21,
			H / 2 - 1
		],
		[
			40,
			H,
			W + 19,
			H / 2 - 1
		]
	]) {
		const q = new Mesh(new PlaneGeometry(w0, h0), new MeshStandardMaterial({
			color: "#5f7d38",
			roughness: 1
		}));
		q.rotation.x = -Math.PI / 2;
		q.position.set(px, -.01, pz);
		g.add(q);
	}
	return g;
}
// src/props3.ts
/** Things that only exist in and around Commons. */
var WOOD$1 = [
	.8,
	0,
	0,
	.5
];
var CLOTH$2 = [
	.92,
	0,
	0,
	.2
];
var LEAF = [
	.95,
	0,
	0,
	.5
];
var SOFT = [
	.8,
	0,
	0,
	.3
];
var CLEAN = [
	.35,
	.05,
	0,
	.1
];
var PROPS3 = {
	/** The outside of Commons: a hundred and forty feet of plain gray wall, with a hole in it for the gate. Drawn once, `wide` tiles from the hole. */
	bigwall(b, a, x, z, o) {
		const half = (o.gap ?? 3) + .3;
		for (const s of [-1, 1]) for (let i = 0; i < 5; i++) b.add(rbox$2(8, 44, 1.6, .05), i % 2 ? "#a3a7aa" : "#9a9ea2", SOFT, {
			x: x + s * (half + 4 + i * 8),
			y: 22,
			z
		});
		b.add(rbox$2(half * 2 + .4, 38.4, 1.5, .05), "#9a9ea2", SOFT, {
			x,
			y: 25,
			z
		});
		for (const s of [-1, 1]) for (let i = 0; i < 5; i++) b.add(rbox$2(.12, 44, 1.7, .02), "#868a8e", SOFT, {
			x: x + s * (half + 8 + i * 8),
			y: 22,
			z
		});
		for (let y = 1; y < 5; y++) b.add(rbox$2(88, .1, 1.72, .02), "#868a8e", SOFT, {
			x,
			y: y * 8,
			z: z - .01
		});
		for (const s of [-1, 1]) b.add(rbox$2(.7, 6.2, 2.1, .08), "#f6f3ea", CERAMIC, {
			x: x + s * (half + .05),
			y: 3.1,
			z
		});
		b.add(rbox$2(half * 2 + 1.4, .8, 2.1, .08), "#f6f3ea", CERAMIC, {
			x,
			y: 6,
			z
		});
		a.group.add(sign$1({
			text: "COMMONS",
			color: "#f0b45a",
			w: 4.2,
			h: .62
		}, x, 6, z + 1.1, 1.3));
	},
	/** One gate you talk to: a small speaker with a face that is only two lights. */
	greetbox(b, a, x, z) {
		b.add(cyl$1(.09, .14, 1.35, 14), "#f6f3ea", CERAMIC, {
			x,
			y: .67,
			z
		}).add(rbox$2(.62, .5, .34, .14), "#f6f3ea", CERAMIC, {
			x,
			y: 1.55,
			z
		});
		for (const s of [-1, 1]) b.add(ball$1(.045, 10), "#ffc56a", glow(2.2), {
			x: x + s * .13,
			y: 1.6,
			z: z + .16
		});
		for (let i = 0; i < 4; i++) b.add(rbox$2(.26, .016, .02, .004), "#8a8f94", STEEL, {
			x,
			y: 1.4 + i * .035,
			z: z + .17
		});
		a.group.add(halo(1.2, "#6a4a20", x, 1.6, z + .3));
	},
	/** An orchard ladder, three legs. */
	ladder(b, _a, x, z, o) {
		const k = o.turn ?? .1;
		for (const s of [-1, 1]) b.add(rbox$2(.07, 2.5, .06, .015), "#b08a5a", WOOD$1, {
			x: x + s * .3,
			y: 1.2,
			z: z + .1,
			rx: -.22,
			rz: s * .09 + k * .1
		});
		for (let i = 0; i < 6; i++) b.add(rbox$2(.72 - i * .075, .05, .08, .01), "#c49a66", WOOD$1, {
			x,
			y: .3 + i * .38,
			z: z + .32 - i * .085
		});
		b.add(rbox$2(.06, 2.5, .06, .015), "#a07a4c", WOOD$1, {
			x,
			y: 1.2,
			z: z - .42,
			rx: .24
		});
	},
	/** A wooden bin of fruit, the size of a table. */
	bin(b, _a, x, z, o) {
		b.add(rbox$2(1.5, .7, 1.3, .04), "#a8845a", WOOD$1, {
			x,
			y: .42,
			z
		}).add(rbox$2(1.36, .1, 1.16, .02), "#5a4636", WOOD$1, {
			x,
			y: .75,
			z
		});
		for (let i = 0; i < 3; i++) b.add(rbox$2(1.54, .03, 1.34, .01), "#7a5f40", WOOD$1, {
			x,
			y: .22 + i * .2,
			z
		});
		const n = o.few ? 6 : 26;
		for (let i = 0; i < n; i++) b.add(ball$1(.12, 8), i % 4 ? "#ff8f33" : "#ffa64a", [
			.45,
			0,
			.05,
			0
		], {
			x: x - .52 + i % 6 * .21,
			y: .83 + (i % 5 === 0 ? .1 : 0),
			z: z - .42 + Math.floor(i / 6) * .2,
			sy: .82
		});
	},
	/** Fruit nobody picked up. You walk over it. */
	windfall(b, _a, x, z, o) {
		for (let i = 0; i < 7; i++) {
			const t = i * 2.4 + o.c;
			const k = .25 + i % 4 * .2;
			b.add(ball$1(.1, 7), i % 3 ? "#e07a2a" : "#b8551f", [
				.55,
				0,
				0,
				0
			], {
				x: x + Math.cos(t) * k,
				y: .07,
				z: z + Math.sin(t) * k,
				sy: .7
			});
		}
	},
	/** Tufts of long grass. */
	tuft(b, _a, x, z, o) {
		for (let i = 0; i < 9; i++) {
			const t = i * 2.1 + o.r;
			const k = .15 + i % 3 * .28;
			b.add(cyl$1(.004, .05, .3 + i % 3 * .12, 4), i % 2 ? "#93a852" : "#6f8a3c", LEAF, {
				x: x + Math.cos(t) * k,
				y: .15,
				z: z + Math.sin(t) * k,
				rz: Math.cos(t) * .3
			});
		}
	},
	/** The line where the road stops belonging to everybody. */
	line(b, _a, x, z, o) {
		b.add(rbox$2((o.wide ?? 6) * 2, .02, .34, .005), "#f4f1e6", PAINT, {
			x,
			y: .02,
			z
		});
	},
	/** The picker: an orange machine on long legs that puts half of it back. Its arm is hung on by the script. */
	picker(b, a, x, z) {
		for (const [i, s, q] of [
			[
				0,
				-1,
				-1
			],
			[
				1,
				1,
				-1
			],
			[
				2,
				-1,
				1
			],
			[
				3,
				1,
				1
			]
		]) b.add(rbox$2(.11, 1.75, .11, .03), "#d9701f", PAINT, {
			x: x + s * .72,
			y: .95,
			z: z + q * .6,
			rz: s * .12,
			rx: -q * .1
		}).add(cyl$1(.16, .2, .1, 14), "#2a2d33", RUBBER, {
			x: x + s * .83,
			y: .05,
			z: z + q * .7,
			ry: i
		});
		b.add(rbox$2(1.5, .62, 1.15, .16), "#f0862a", PAINT, {
			x,
			y: 2.05,
			z
		}).add(rbox$2(1.1, .12, 1.2, .04), "#fff2e0", PAINT, {
			x,
			y: 1.98,
			z
		}).add(cyl$1(.2, .26, .34, 18), "#2a2d33", STEEL, {
			x,
			y: 2.5,
			z
		}).add(ball$1(.2, 16), "#f0862a", PAINT, {
			x: x + .5,
			y: 2.52,
			z: z + .4
		}).add(ball$1(.1, 12), "#bfeaff", glow(1.4), {
			x: x + .56,
			y: 2.54,
			z: z + .54
		});
		for (let i = 0; i < 4; i++) b.add(rbox$2(.5, .05, .05, .01), "#8a5a2a", PAINT, {
			x: x - .4,
			y: 1.9 + i * .1,
			z: z + .59
		});
		a.group.add(sign$1({
			text: "12",
			color: "#fff2e0",
			w: .5,
			h: .36,
			on: "#d9701f"
		}, x + .3, 2.14, z + .6, 1));
	},
	/** A phone on a pole, out on the street. */
	bluephone(b, a, x, z, o) {
		if (o.back) {
			z += .62;
			b.add(rbox$2(.5, .72, .26, .1), "#3f86c8", PAINT, {
				x,
				y: 1.5,
				z
			}).add(rbox$2(.6, .1, .5, .05), "#e8edf0", PAINT, {
				x,
				y: 1.93,
				z: z - .06
			}).add(rbox$2(.12, .46, .1, .04), "#f4f6f8", CLEAN, {
				x: x + .12,
				y: 1.51,
				z: z - .17
			}).add(ball$1(.05, 10), "#ffd27a", glow(2), {
				x: x - .12,
				y: 1.69,
				z: z - .14
			});
			a.group.add(halo(1.1, "#5a4218", x - .1, 1.69, z - .25));
			return;
		}
		b.add(cyl$1(.05, .07, 1.3, 12), "#e8edf0", PAINT, {
			x,
			y: .65,
			z
		}).add(rbox$2(.5, .72, .26, .1), "#3f86c8", PAINT, {
			x,
			y: 1.55,
			z
		}).add(rbox$2(.6, .1, .5, .05), "#e8edf0", PAINT, {
			x,
			y: 1.98,
			z: z + .06
		});
		b.add(rbox$2(.12, .46, .1, .04), "#f4f6f8", CLEAN, {
			x: x - .12,
			y: 1.56,
			z: z + .17
		}).add(ball$1(.05, 10), "#ffd27a", glow(2), {
			x: x + .12,
			y: 1.74,
			z: z + .14
		});
		a.group.add(halo(1.1, "#5a4218", x + .1, 1.74, z + .25));
	},
	/** A plain white phone on a wall. It has no back. */
	wallphone(b, a, x, z) {
		z -= 1.05;
		b.add(rbox$2(.34, .62, .12, .05), "#fbfaf6", CERAMIC, {
			x,
			y: 1.52,
			z: z + .12
		}).add(rbox$2(.13, .5, .1, .045), "#f1efe8", CERAMIC, {
			x: x - .06,
			y: 1.54,
			z: z + .22
		}).add(ball$1(.028, 8), "#ffc56a", glow(2.4), {
			x: x + .1,
			y: 1.7,
			z: z + .19
		});
		a.group.add(halo(.8, "#6a4a20", x + .1, 1.7, z + .3));
	},
	stove(b, a, x, z) {
		z -= .5;
		b.add(rbox$2(1.5, .88, .9, .05), "#f3efe4", CERAMIC, {
			x,
			y: .44,
			z
		}).add(rbox$2(1.1, .42, .04, .02), "#2c3238", [
			.15,
			.3,
			0,
			0
		], {
			x,
			y: .4,
			z: z + .45
		}).add(rbox$2(1.2, .04, .05, .02), "#c9ced4", CHROME, {
			x,
			y: .7,
			z: z + .49
		});
		for (const [dx, dz] of [
			[-.36, -.18],
			[.36, -.18],
			[-.36, .2],
			[.36, .2]
		]) b.add(ring$1(.15, .02, 18), "#3a4048", STEEL, {
			x: x + dx,
			y: .9,
			z: z + dz,
			rx: Math.PI / 2
		});
		b.add(cyl$1(.27, .24, .16, 24), "#8a9298", CHROME, {
			x: x + .34,
			y: 1,
			z: z + .16
		}).add(cyl$1(.24, .24, .04, 22), "#fffdf4", SOFT, {
			x: x + .34,
			y: 1.08,
			z: z + .16
		}).add(rbox$2(.36, .03, .05, .01), "#3a2a20", WOOD$1, {
			x: x + .76,
			y: 1.03,
			z: z + .16
		});
		b.add(rbox$2(1.5, .5, .3, .04), "#f3efe4", CERAMIC, {
			x,
			y: 2.1,
			z: z - .25
		});
	},
	/** A run of kitchen: a cupboard, a top, and something on it. */
	kitchen(b, _a, x, z, o) {
		z -= .5;
		b.add(rbox$2(2, .84, .86, .03), "#8fb4ac", PAINT, {
			x,
			y: .42,
			z
		}).add(rbox$2(2.02, .06, .94, .02), "#c49a66", WOOD$1, {
			x,
			y: .88,
			z
		});
		for (const s of [-.5, .5]) b.add(rbox$2(.9, .66, .03, .01), "#9dc2ba", PAINT, {
			x: x + s,
			y: .42,
			z: z + .44
		}).add(ball$1(.03, 8), "#d9b46a", CHROME, {
			x: x + s * .24,
			y: .62,
			z: z + .47
		});
		if (o.sink) b.add(rbox$2(.9, .03, .55, .02), "#7d868c", CHROME, {
			x,
			y: .92,
			z
		}).add(cyl$1(.025, .025, .34, 10), "#c9ced4", CHROME, {
			x,
			y: 1.08,
			z: z - .32
		}).add(cyl$1(.02, .02, .24, 8), "#c9ced4", CHROME, {
			x,
			y: 1.25,
			z: z - .2,
			rx: Math.PI / 2
		});
		else if (o.shelf) {
			b.add(rbox$2(1.8, .05, .3, .01), "#c49a66", WOOD$1, {
				x,
				y: 1.75,
				z: z - .25
			});
			[
				"#d8574a",
				"#f0c86a",
				"#8fb4ac",
				"#efe6d2",
				"#d8574a",
				"#6d8f96"
			].forEach((c, i) => b.add(i % 2 ? cyl$1(.08, .07, .16, 12) : cyl$1(.07, .07, .24, 12), c, CERAMIC, {
				x: x - .7 + i * .28,
				y: 1.88,
				z: z - .25
			}));
		} else b.add(cyl$1(.2, .13, .13, 18), "#efe6d2", CERAMIC, {
			x: x - .3,
			y: .98,
			z
		}).add(ball$1(.09, 9), "#ff8f33", [
			.45,
			0,
			.05,
			0
		], {
			x: x - .36,
			y: 1.06,
			z: z + .03
		}).add(ball$1(.09, 9), "#ffa64a", [
			.45,
			0,
			.05,
			0
		], {
			x: x - .22,
			y: 1.06,
			z: z - .02
		});
	},
	/** Work boots, new, side by side. */
	boots(b, _a, x, z) {
		b.add(rbox$2(1.2, .03, .6, .01), "#7d8a6a", CLOTH$2, {
			x,
			y: .03,
			z
		});
		for (const s of [-.14, .14]) b.add(rbox$2(.17, .36, .2, .05), "#a8703a", CLOTH$2, {
			x: x + s,
			y: .24,
			z: z - .08
		}).add(rbox$2(.18, .14, .4, .06), "#a8703a", CLOTH$2, {
			x: x + s,
			y: .13,
			z: z + .04
		}).add(rbox$2(.19, .04, .43, .015), "#efe6d2", RUBBER, {
			x: x + s,
			y: .05,
			z: z + .04
		});
	},
	/** The bench with a vise and a drawer just for tweezers. */
	vise(b, a, x, z) {
		z -= .45;
		b.add(rbox$2(1.9, .1, .9, .02), "#c49a66", WOOD$1, {
			x,
			y: .88,
			z
		});
		for (const s of [-.82, .82]) b.add(rbox$2(.12, .86, .78, .02), "#a07a4c", WOOD$1, {
			x: x + s,
			y: .43,
			z
		});
		for (let i = 0; i < 3; i++) b.add(rbox$2(.5, .16, .03, .01), "#8fb4ac", PAINT, {
			x: x + .45,
			y: .3 + i * .19,
			z: z + .42
		}).add(ball$1(.022, 8), "#d9b46a", CHROME, {
			x: x + .45,
			y: .3 + i * .19,
			z: z + .45
		});
		b.add(rbox$2(.26, .2, .2, .03), "#3f6f9a", PAINT, {
			x: x - .6,
			y: 1.03,
			z: z + .2
		}).add(rbox$2(.22, .14, .1, .02), "#c9ced4", CHROME, {
			x: x - .6,
			y: 1.12,
			z: z + .36
		}).add(cyl$1(.02, .02, .34, 8), "#c9ced4", CHROME, {
			x: x - .6,
			y: 1.02,
			z: z + .44,
			rz: Math.PI / 2
		});
		b.add(rbox$2(1.8, .9, .05, .01), "#e9dcc0", WOOD$1, {
			x,
			y: 1.7,
			z: z - .5
		});
		for (let i = 0; i < 7; i++) b.add(rbox$2(.05, .34 + i % 3 * .1, .04, .01), i % 2 ? "#d8574a" : "#6b7480", STEEL, {
			x: x - .72 + i * .24,
			y: 1.72,
			z: z - .45
		});
		b.add(cyl$1(.02, .02, .5, 8), "#3a4048", STEEL, {
			x: x + .7,
			y: 1.16,
			z: z - .2,
			rz: .4
		}).add(cyl$1(.05, .13, .14, 16), "#d8574a", PAINT, {
			x: x + .56,
			y: 1.42,
			z: z - .2,
			rz: .7
		});
		a.group.add(halo(1.6, "#6a4a20", x + .5, 1.3, z));
	},
	/** A made bed with a folded blanket. */
	goodbed(b, _a, x, z, o) {
		b.add(rbox$2(1.5, .3, 2.1, .04), "#c49a66", WOOD$1, {
			x,
			y: .25,
			z
		}).add(rbox$2(1.42, .28, 2, .1), "#fbf8f0", CLOTH$2, {
			x,
			y: .5,
			z
		}).add(rbox$2(1.46, .14, 1.3, .06), o.color ?? "#8fb4ac", CLOTH$2, {
			x,
			y: .62,
			z: z + .36
		}).add(rbox$2(1.46, .08, .36, .04), "#efe6d2", CLOTH$2, {
			x,
			y: .7,
			z: z + .7
		}).add(rbox$2(1.5, .9, .1, .04), "#b08a5a", WOOD$1, {
			x,
			y: .62,
			z: z - 1.04
		});
		for (const s of [-.34, .34]) b.add(rbox$2(.56, .2, .38, .09), "#ffffff", CLOTH$2, {
			x: x + s,
			y: .74,
			z: z - .72
		});
	},
	/** A window with a sun in it that never moves. */
	sunny(b, a, x, z) {
		z -= .98;
		b.add(rbox$2(1.5, 1.2, .08, .02), "#fbf6ea", WOOD$1, {
			x,
			y: 1.75,
			z: z + .02
		}).add(rbox$2(1.3, 1, .1, .01), "#ffd08a", glow(.95), {
			x,
			y: 1.75,
			z: z + .03
		}).add(rbox$2(.05, 1, .13, .01), "#fbf6ea", WOOD$1, {
			x,
			y: 1.75,
			z: z + .04
		}).add(rbox$2(1.3, .05, .13, .01), "#fbf6ea", WOOD$1, {
			x,
			y: 1.75,
			z: z + .04
		});
		for (const s of [-.82, .82]) b.add(rbox$2(.36, 1.4, .08, .03), "#e8a88a", CLOTH$2, {
			x: x + s,
			y: 1.72,
			z: z + .1
		});
		a.group.add(halo(2.6, "#7a5020", x, 1.7, z + .5));
	},
	/** The kitchen table, for two. */
	fortwo(b, _a, x, z) {
		b.add(cyl$1(.68, .68, .06, 28), "#c49a66", WOOD$1, {
			x,
			y: .76,
			z
		}).add(cyl$1(.06, .3, .74, 14), "#a07a4c", WOOD$1, {
			x,
			y: .37,
			z
		});
		for (const s of [-1, 1]) b.add(rbox$2(.46, .05, .46, .02), "#8fb4ac", PAINT, {
			x: x + s * .92,
			y: .46,
			z
		}).add(rbox$2(.05, .5, .46, .02), "#8fb4ac", PAINT, {
			x: x + s * 1.13,
			y: .72,
			z
		}).add(cyl$1(.16, .13, .03, 18), "#fffdf6", CERAMIC, {
			x: x + s * .38,
			y: .8,
			z
		}).add(cyl$1(.2, .2, .44, 8), "#a07a4c", WOOD$1, {
			x: x + s * .92,
			y: .22,
			z
		});
		b.add(cyl$1(.06, .05, .16, 12), "#d8574a", CERAMIC, {
			x,
			y: .87,
			z: z - .1
		});
		for (let i = 0; i < 4; i++) b.add(ball$1(.05, 7), "#ffe08a", SOFT, {
			x: x + Math.cos(i * 1.6) * .07,
			y: 1.03,
			z: z - .1 + Math.sin(i * 1.6) * .07
		});
	},
	/** A grill with lamb on it. */
	grill(b, a, x, z) {
		b.add(cyl$1(.44, .3, .34, 24), "#a83a30", PAINT, {
			x,
			y: .82,
			z
		}).add(cyl$1(.42, .42, .03, 24), "#2a2d33", STEEL, {
			x,
			y: 1,
			z
		});
		for (let i = 0; i < 3; i++) b.add(cyl$1(.02, .02, .7, 8), "#3a4048", STEEL, {
			x: x + Math.cos(i * 2.1) * .25,
			y: .34,
			z: z + Math.sin(i * 2.1) * .25
		});
		for (let i = 0; i < 6; i++) b.add(rbox$2(.2, .06, .12, .03), i % 2 ? "#7a3f24" : "#8f4f2c", SOFT, {
			x: x - .2 + i % 3 * .2,
			y: 1.05,
			z: z - .1 + Math.floor(i / 3) * .2,
			ry: i
		});
		a.group.add(halo(1.5, "#6a3210", x, 1.05, z + .2));
	},
	/** Loaves on a tray outside the shop. */
	loaves(b, _a, x, z) {
		b.add(rbox$2(1.7, .08, .8, .02), "#c49a66", WOOD$1, {
			x,
			y: .82,
			z
		});
		for (const s of [-.7, .7]) b.add(rbox$2(.07, .8, .7, .02), "#a07a4c", WOOD$1, {
			x: x + s,
			y: .4,
			z
		});
		for (let i = 0; i < 9; i++) b.add(rbox$2(.3, .17, .22, .08), i % 3 ? "#c8863e" : "#b87430", SOFT, {
			x: x - .6 + i % 5 * .3,
			y: .95 + (i > 4 ? .13 : 0),
			z: z - .15 + i % 2 * .28,
			ry: i * .2
		});
	},
	/** A cobbler's last with one bad heel on it. */
	cobbler(b, _a, x, z) {
		b.add(rbox$2(1.2, .07, .7, .02), "#a07a4c", WOOD$1, {
			x,
			y: .72,
			z
		});
		for (const s of [-.5, .5]) b.add(rbox$2(.07, .7, .6, .02), "#8a6844", WOOD$1, {
			x: x + s,
			y: .35,
			z
		});
		b.add(cyl$1(.03, .05, .3, 10), "#6b7480", STEEL, {
			x: x - .2,
			y: .9,
			z
		}).add(rbox$2(.11, .1, .32, .05), "#6b7480", STEEL, {
			x: x - .2,
			y: 1.06,
			z
		});
		for (let i = 0; i < 3; i++) b.add(rbox$2(.12, .13, .3, .05), [
			"#5a3a26",
			"#2f2a2a",
			"#8a4a2a"
		][i], CLOTH$2, {
			x: x + .12 + i * .17,
			y: .82,
			z: z + .1
		});
	},
	/** Buckets of flowers. */
	blooms(b, _a, x, z, o) {
		for (let i = 0; i < 4; i++) {
			const X = x - .66 + i * .44;
			const Z = z + i % 2 * .24 - .1;
			b.add(cyl$1(.18, .14, .36, 14), "#c9d2d8", STEEL, {
				x: X,
				y: .18,
				z: Z
			});
			for (let k = 0; k < 6; k++) {
				const t = k * 1.05;
				b.add(ball$1(.075, 7), [
					"#ffffff",
					"#f08a9a",
					"#ffd35a",
					"#c58ae0"
				][(i + (o.c ?? 0)) % 4], SOFT, {
					x: X + Math.cos(t) * .12,
					y: .56 + k % 3 * .07,
					z: Z + Math.sin(t) * .12
				}).add(cyl$1(.008, .008, .3, 4), "#5f8a46", LEAF, {
					x: X + Math.cos(t) * .09,
					y: .42,
					z: Z + Math.sin(t) * .09
				});
			}
		}
	},
	/** A folding table with a checkerboard. */
	checkers(b, _a, x, z) {
		b.add(rbox$2(.8, .05, .8, .02), "#a07a4c", WOOD$1, {
			x,
			y: .62,
			z
		}).add(cyl$1(.05, .22, .6, 12), "#8a6844", WOOD$1, {
			x,
			y: .3,
			z
		});
		for (let i = 0; i < 16; i++) if ((i + Math.floor(i / 4)) % 2) b.add(rbox$2(.17, .012, .17, .002), "#7a2f28", PAINT, {
			x: x - .26 + i % 4 * .174,
			y: .65,
			z: z - .26 + Math.floor(i / 4) * .174
		});
		for (let i = 0; i < 5; i++) b.add(cyl$1(.06, .06, .03, 14), i % 2 ? "#2a2a2e" : "#d8453a", PAINT, {
			x: x - .26 + i * 3 % 4 * .174,
			y: .67,
			z: z - .26 + i % 4 * .174
		});
	},
	/** The camera over the front door. It has eyelashes. */
	lashes(b, a, x, z) {
		b.add(cyl$1(.16, .22, .08, 20), "#c9d2da", STEEL, {
			x,
			y: .04,
			z
		}).add(cyl$1(.05, .06, 1.5, 14), "#f0a8b8", PAINT, {
			x,
			y: .78,
			z
		}).add(ball$1(.33, 26), "#ffffff", CERAMIC, {
			x,
			y: 1.75,
			z
		}).add(ball$1(.19, 20), "#4fa9c8", glow(.7), {
			x,
			y: 1.74,
			z: z + .2
		}).add(ball$1(.095, 14), "#14202a", CLEAN, {
			x,
			y: 1.74,
			z: z + .32
		}).add(ball$1(.03, 8), "#ffffff", glow(1), {
			x: x - .05,
			y: 1.8,
			z: z + .4
		});
		b.add(ball$1(.345, 24), "#f0a8b8", PAINT, {
			x,
			y: 1.86,
			z: z - .02,
			sy: .72
		});
		for (let i = 0; i < 7; i++) b.add(rbox$2(.026, .24, .026, .006), "#1c2229", RUBBER, {
			x: x - .27 + i * .09,
			y: 2.02 - Math.abs(i - 3) * .035,
			z: z + .3,
			rz: (3 - i) * .2,
			rx: .75
		});
		a.group.add(halo(1.3, "#2a6a80", x, 1.74, z + .45));
	},
	/** One tile of belt. The faces on it are hung on by the script. */
	belt(b, a, x, z, o) {
		const row = a.def.rows[o.r];
		const me = row[o.c];
		b.add(rbox$2(2.02, .16, 1.1, .03), "#2b3138", RUBBER, {
			x,
			y: .82,
			z
		}).add(rbox$2(2.02, .1, .1, .02), "#f4c9d2", PAINT, {
			x,
			y: .92,
			z: z - .6
		}).add(rbox$2(2.02, .3, .1, .02), "#f4c9d2", PAINT, {
			x,
			y: .82,
			z: z + .6
		});
		for (const s of [-1, 1]) b.add(cyl$1(.05, .05, .76, 10), "#aeb8c0", CHROME, {
			x: x + s * .7,
			y: .38,
			z: z + .45
		}).add(cyl$1(.05, .05, .76, 10), "#aeb8c0", CHROME, {
			x: x + s * .7,
			y: .38,
			z: z - .45
		});
		if (row[o.c - 1] !== me || row[o.c + 1] !== me) {
			b.add(rbox$2(1.5, 1.5, 1.5, .16), "#eef2f5", CERAMIC, {
				x,
				y: 1.1,
				z
			}).add(rbox$2(1.1, .12, .04, .02), "#ff9fb4", glow(1.4), {
				x,
				y: 1.55,
				z: z + .76
			});
			a.group.add(halo(1.6, "#6a2a3a", x, 1.5, z + .9));
		}
	},
	/** Bodies in a row, waiting for a face. */
	bodies(b, _a, x, z, o) {
		z -= .4;
		for (const s of [-.5, .5]) {
			const X = x + s;
			const c = [
				"#bcd8c4",
				"#f2d58a",
				"#c9bfd8",
				"#f0b8a8",
				"#b9cfd8"
			][(o.c * 2 + (s > 0 ? 1 : 0)) % 5];
			b.add(rbox$2(.46, .58, .26, .11), c, CLOTH$2, {
				x: X,
				y: 1.24,
				z
			}).add(rbox$2(.36, .2, .24, .08), "#e8e2d4", CLOTH$2, {
				x: X,
				y: .88,
				z
			}).add(cyl$1(.06, .07, .12, 12), "#eef2f5", CERAMIC, {
				x: X,
				y: 1.58,
				z
			}).add(cyl$1(.03, .03, .05, 10), "#7dffb0", glow(1.6), {
				x: X,
				y: 1.66,
				z
			});
			for (const q of [-1, 1]) b.add(cyl$1(.055, .045, .58, 10), "#eef2f5", CERAMIC, {
				x: X + q * .28,
				y: 1.16,
				z
			}).add(cyl$1(.085, .07, .78, 10), "#8d949c", CLOTH$2, {
				x: X + q * .1,
				y: .42,
				z
			});
			b.add(rbox$2(.16, .2, .01, .003), "#fffdf4", CLOTH$2, {
				x: X + .1,
				y: 1.2,
				z: z + .14,
				rz: -.12
			});
		}
		b.add(rbox$2(2, .07, .07, .02), "#aeb8c0", CHROME, {
			x,
			y: 1.86,
			z: z - .15
		});
	},
	/** Where the shift is sorted: a screen, a slot and a bell. */
	sorter(b, a, x, z, o) {
		b.add(rbox$2(1.3, .9, .7, .08), "#eef2f5", CERAMIC, {
			x,
			y: .45,
			z
		}).add(rbox$2(1.36, .08, .78, .03), "#ff9fb4", PAINT, {
			x,
			y: .92,
			z
		}).add(rbox$2(.95, .62, .08, .03), "#1b2a33", [
			.15,
			.2,
			0,
			0
		], {
			x,
			y: 1.36,
			z: z - .2,
			rx: -.2
		}).add(rbox$2(.86, .53, .02, .01), "#7fd8e8", glow(.9), {
			x,
			y: 1.36,
			z: z - .15,
			rx: -.2
		}).add(ball$1(.08, 14), "#e0b45a", CHROME, {
			x: x + .45,
			y: 1,
			z: z + .2
		});
		a.group.add(sign$1({
			text: `BELT ${o.text ?? "1"}`,
			color: "#2f6f86",
			w: .8,
			h: .24,
			on: "#f1f4f5"
		}, x, 1.78, z - .2, 1), halo(1.4, "#2a6a80", x, 1.4, z + .2));
	},
	/** The wall of levers: drawn once, for six tiles. */
	levers(b, a, x, z, o) {
		if (!o.first) return;
		z -= .75;
		b.add(rbox$2(11.6, 2.2, .3, .05), "#dfe6ea", PAINT, {
			x: x + 5,
			y: 1.25,
			z
		});
		[
			"#d8453a",
			"#e8a13a",
			"#e8d64a",
			"#4fae5a",
			"#3f86c8",
			"#8a5fb0"
		].forEach((c, i) => {
			const X = x + i * 2;
			b.add(rbox$2(.5, 1.2, .12, .03), "#3a4048", STEEL, {
				x: X,
				y: 1.15,
				z: z + .2
			}).add(cyl$1(.05, .05, .72, 10), "#aeb8c0", CHROME, {
				x: X,
				y: 1.35,
				z: z + .42,
				rx: .5
			}).add(ball$1(.13, 14), c, PAINT, {
				x: X,
				y: 1.66,
				z: z + .6
			}).add(rbox$2(.6, .16, .04, .01), c, glow(.5), {
				x: X,
				y: 2.12,
				z: z + .17
			});
			b.add(cyl$1(.09, .09, 1.2, 12), i % 2 ? "#8fc4d4" : "#c9d2da", STEEL, {
				x: X + 1,
				y: 2.4,
				z: z + .1,
				rz: Math.PI / 2
			});
		});
		a.group.add(halo(3, "#4a5a60", x + 5, 2, z + .6));
	},
	/** A white block to sit on until somebody buys you. You walk round it, it belongs to whoever sits there. */
	plinth(b, _a, x, z) {
		b.add(rbox$2(1.1, .42, .8, .06), "#ffffff", CERAMIC, {
			x,
			y: .21,
			z: z - .12
		}).add(rbox$2(1.12, .05, .82, .02), "#ff9fb4", glow(.6), {
			x,
			y: .05,
			z: z - .12
		});
	},
	/** The drain on two. It has been two years. */
	drain2(b, _a, x, z) {
		b.add(cyl$1(.8, .8, .012, 26), "#7f9aa0", [
			.05,
			.3,
			.05,
			0
		], {
			x,
			y: .012,
			z
		}).add(cyl$1(.34, .34, .03, 20), "#3a4048", STEEL, {
			x,
			y: .02,
			z
		});
		for (let i = 0; i < 4; i++) b.add(rbox$2(.5, .02, .04, .004), "#15181c", STEEL, {
			x,
			y: .04,
			z: z - .18 + i * .12
		});
		b.add(rbox$2(.5, .66, .03, .01), "#f4d33a", PAINT, {
			x: x + .95,
			y: .36,
			z: z + .2,
			rx: -.25
		}).add(rbox$2(.5, .66, .03, .01), "#f4d33a", PAINT, {
			x: x + .95,
			y: .36,
			z: z - .02,
			rx: .25
		}).add(cyl$1(.2, .16, .36, 16), "#4f86a8", PAINT, {
			x: x - .9,
			y: .18,
			z
		}).add(cyl$1(.02, .02, 1.5, 8), "#c49a66", WOOD$1, {
			x: x - .95,
			y: .85,
			z: z - .05,
			rz: .16
		});
	},
	/** A run of small gray boxes, each with a label, each with somebody's voice in it. */
	voices(b, a, x, z, o) {
		b.add(rbox$2(2.02, 2.15, .12, .02), "#dfe5e8", PAINT, {
			x,
			y: 1.08,
			z
		});
		for (let y = 0; y < 5; y++) b.add(rbox$2(2.02, .05, .84, .01), "#eef2f5", PAINT, {
			x,
			y: .1 + y * .46,
			z
		});
		for (const f of [-1, 1]) for (let y = 0; y < 4; y++) for (let i = 0; i < 6; i++) {
			if (o.gap && f > 0 && y === 2 && i === 3) {
				b.add(rbox$2(.22, .09, .01, .002), "#fffdf4", CLOTH$2, {
					x: x - .83 + i * .33,
					y: .2 + y * .46,
					z: z + .41
				});
				continue;
			}
			const k = (o.c * 7 + o.r * 3 + y * 5 + i * 11) % 7;
			b.add(new BoxGeometry(.26, .28 + k % 3 * .03, .26), k % 2 ? "#8d969c" : "#7d868c", PAINT, {
				x: x - .83 + i * .33,
				y: .28 + y * .46,
				z: z + f * .24
			}).add(new BoxGeometry(.17, .08, .01), "#fffdf4", CLOTH$2, {
				x: x - .83 + i * .33,
				y: .25 + y * .46,
				z: z + f * .375
			});
			if (k < 2) b.add(new BoxGeometry(.03, .03, .02), k ? "#7dffb0" : "#ffc56a", glow(2.4), {
				x: x - .75 + i * .33,
				y: .36 + y * .46,
				z: z + f * .378
			});
		}
		if (o.text) a.group.add(sign$1({
			text: o.text,
			color: "#2f6f86",
			w: .62,
			h: .34,
			on: "#f1f4f5"
		}, x, 2.36, z + .1, 1));
	},
	/** A lock that listens. */
	ear(b, a, x, z) {
		b.add(cyl$1(.08, .12, 1.1, 14), "#c9d2da", CHROME, {
			x,
			y: .55,
			z
		}).add(rbox$2(.56, .7, .2, .1), "#eef2f5", CERAMIC, {
			x,
			y: 1.4,
			z
		}).add(ring$1(.16, .035, 22), "#ff9fb4", glow(1.3), {
			x,
			y: 1.48,
			z: z + .11
		}).add(cyl$1(.12, .12, .03, 18), "#1c2229", STEEL, {
			x,
			y: 1.48,
			z: z + .1,
			rx: Math.PI / 2
		});
		a.group.add(halo(1.1, "#6a2a3a", x, 1.48, z + .25));
	},
	/** A plain black phone. No label. */
	blackphone(b, _a, x, z) {
		b.add(rbox$2(.5, 1.2, .12, .03), "#e4e9ec", PAINT, {
			x,
			y: 1.4,
			z: z - .94
		}).add(rbox$2(.32, .56, .12, .04), "#121417", CLEAN, {
			x,
			y: 1.5,
			z: z - .84
		}).add(rbox$2(.12, .48, .1, .04), "#1b1e22", CLEAN, {
			x: x - .05,
			y: 1.52,
			z: z - .75
		});
		for (let i = 0; i < 5; i++) b.add(ring$1(.045, .012, 10), "#121417", RUBBER, {
			x: x - .05 + i % 2 * .02,
			y: 1.2 - i * .06,
			z: z - .76
		});
	},
	/** Boxes with a window in them, and somebody looking out. */
	boxed(b, _a, x, z, o) {
		for (let i = 0; i < 2; i++) {
			const X = x - .48 + i * .96;
			b.add(rbox$2(.86, 1.9, .7, .03), i % 2 ? "#f4c9d2" : "#bfe0e8", PAINT, {
				x: X,
				y: .95,
				z
			}).add(rbox$2(.6, .9, .02, .01), "#e8f4f8", [
				.08,
				.2,
				.1,
				0
			], {
				x: X,
				y: 1.25,
				z: z + .36
			}).add(ball$1(.15, 14), [
				"#e6bfa2",
				"#8a5a3e",
				"#d8a888"
			][(o.c + i) % 3], SOFT, {
				x: X,
				y: 1.36,
				z: z + .27
			}).add(rbox$2(.6, .18, .02, .005), "#ffffff", CLOTH$2, {
				x: X,
				y: .5,
				z: z + .36
			});
			for (const s of [-1, 1]) b.add(ball$1(.02, 8), "#20262b", CLEAN, {
				x: X + s * .05,
				y: 1.38,
				z: z + .412
			});
		}
	},
	/** A tank of something pale, with a gauge. */
	vat(b, a, x, z, o) {
		b.add(cyl$1(.78, .82, 1.9, 30), "#eef2f5", CERAMIC, {
			x,
			y: 1,
			z
		}).add(cyl$1(.8, .8, .5, 30), o.color ?? "#f0c4b0", glow(.35), {
			x,
			y: 1.1,
			z
		}).add(cyl$1(.5, .74, .3, 26), "#c9d2da", STEEL, {
			x,
			y: 2.05,
			z
		}).add(cyl$1(.07, .07, 1.1, 10), "#aeb8c0", CHROME, {
			x: x + .4,
			y: 2.5,
			z
		}).add(cyl$1(.14, .14, .05, 18), "#fffdf4", CLEAN, {
			x: x - .3,
			y: 1.62,
			z: z + .74,
			rx: Math.PI / 2
		});
		a.group.add(halo(1.6, "#5a3a2a", x, 1.1, z + .8));
	},
	/** One tile of a table a hundred feet long. No two tiles are laid the same. */
	longtable(b, a, x, z, o) {
		a.def.more?.filter((m) => m[0] === "longtable").map((m) => m[1]);
		const d = (n) => {
			const q = Math.sin(o.c * 91.7 + n * 47.3) * 9173.1;
			return q - Math.floor(q);
		};
		b.add(rbox$2(2.02, .06, 1.5, .01), "#fffaf0", CLOTH$2, {
			x,
			y: .77,
			z
		});
		const c = [
			"#fffaf0",
			"#f4c9c0",
			"#cfe2dc",
			"#f3e0a8",
			"#d8d0e4"
		][Math.floor(d(1) * 5)];
		b.add(rbox$2(1.96, .02, 1.62, .005), c, CLOTH$2, {
			x,
			y: .805,
			z
		});
		for (const s of [-1, 1]) b.add(rbox$2(1.96, .26, .02, .005), c, CLOTH$2, {
			x,
			y: .69,
			z: z + s * .81
		});
		for (const s of [-.7, .7]) b.add(cyl$1(.035, .035, .76, 8), "#8a6844", WOOD$1, {
			x: x + .8,
			y: .38,
			z: z + s
		}).add(cyl$1(.035, .035, .76, 8), "#8a6844", WOOD$1, {
			x: x - .8,
			y: .38,
			z: z + s
		});
		for (const s of [-1, 1]) {
			b.add(cyl$1(.2, .17, .025, 22), "#ffffff", CERAMIC, {
				x,
				y: .83,
				z: z + s * .5
			}).add(cyl$1(.05, .04, .13, 12), "#bfe0e8", CLEAN, {
				x: x + .3,
				y: .88,
				z: z + s * .42
			}).add(rbox$2(.02, .01, .2, .003), "#c9ced4", CHROME, {
				x: x + .25 - .5,
				y: .825,
				z: z + s * .5
			});
			b.add(ball$1(.09, 10), [
				"#c8863e",
				"#e8d8a8",
				"#a8503a",
				"#7f9a4a"
			][Math.floor(d(s + 3) * 4)], SOFT, {
				x: x + (d(s + 5) - .5) * .1,
				y: .86,
				z: z + s * .5,
				sy: .5
			});
		}
		const k = Math.floor(d(2) * 4);
		if (k === 0) {
			b.add(cyl$1(.26, .16, .14, 22), "#8fb4ac", CERAMIC, {
				x: x - .4,
				y: .89,
				z
			});
			for (let i = 0; i < 7; i++) b.add(ball$1(.07, 8), i % 2 ? "#7f9a4a" : "#a8c45a", LEAF, {
				x: x - .4 + Math.cos(i) * .13,
				y: .97,
				z: z + Math.sin(i) * .13
			});
		} else if (k === 1) {
			b.add(rbox$2(.6, .03, .3, .01), "#a07a4c", WOOD$1, {
				x: x - .35,
				y: .83,
				z
			});
			for (let i = 0; i < 3; i++) b.add(rbox$2(.17, .14, .24, .06), i % 2 ? "#c8863e" : "#b87430", SOFT, {
				x: x - .55 + i * .2,
				y: .91,
				z,
				ry: .1 * i
			});
		} else if (k === 2) {
			b.add(cyl$1(.3, .3, .02, 24), "#ffffff", CERAMIC, {
				x: x - .38,
				y: .825,
				z
			});
			for (let i = 0; i < 6; i++) b.add(rbox$2(.16, .06, .1, .03), i % 2 ? "#7a3f24" : "#8f4f2c", SOFT, {
				x: x - .38 + Math.cos(i * 1.05) * .16,
				y: .87,
				z: z + Math.sin(i * 1.05) * .16,
				ry: i
			});
		} else {
			b.add(cyl$1(.09, .07, .22, 14), "#d8574a", CERAMIC, {
				x: x - .35,
				y: .93,
				z
			});
			for (let i = 0; i < 6; i++) b.add(ball$1(.06, 8), [
				"#ffffff",
				"#ffd35a",
				"#f08a9a"
			][i % 3], SOFT, {
				x: x - .35 + Math.cos(i * 1.05) * .1,
				y: 1.1 + i % 2 * .05,
				z: z + Math.sin(i * 1.05) * .1
			});
		}
		for (const [dx, h] of [[.42, .24], [.6, .17]]) b.add(cyl$1(.05, .06, .03, 12), "#d9b46a", CHROME, {
			x: x + dx,
			y: .83,
			z
		}).add(cyl$1(.022, .025, h, 10), "#fffdf0", SOFT, {
			x: x + dx,
			y: .84 + h / 2,
			z
		}).add(ball$1(.026, 8), "#ffd070", glow(6), {
			x: x + dx,
			y: .88 + h,
			z,
			sy: 1.8
		});
		if (o.c % 2) a.group.add(halo(1.5, "#7a4a18", x + .5, 1.1, z + .1));
	},
	/** A chair from somebody's kitchen. `back` turns it round. */
	supperchair(b, _a, x, z, o) {
		const s = o.back ? -1 : 1;
		z += s * .3;
		const c = [
			"#c49a66",
			"#8fb4ac",
			"#fbf6ea",
			"#d8574a",
			"#8a6844"
		][(o.c * 3 + (o.back ? 2 : 0)) % 5];
		b.add(rbox$2(.5, .05, .48, .02), c, WOOD$1, {
			x,
			y: .46,
			z
		}).add(rbox$2(.5, .12, .04, .015), c, WOOD$1, {
			x,
			y: .9,
			z: z - s * .23
		}).add(rbox$2(.5, .08, .04, .015), c, WOOD$1, {
			x,
			y: .68,
			z: z - s * .23
		});
		for (const q of [-.21, .21]) b.add(rbox$2(.045, .96, .045, .01), c, WOOD$1, {
			x: x + q,
			y: .48,
			z: z - s * .23
		}).add(rbox$2(.045, .46, .045, .01), c, WOOD$1, {
			x: x + q,
			y: .23,
			z: z + s * .2
		});
	},
	/** Bins that are never full. */
	cleanbins(b, _a, x, z, o) {
		if (o.back) z += .85;
		[
			"#8fb4ac",
			"#f3e0a8",
			"#e8a88a"
		].forEach((c, i) => {
			const X = x - .62 + i * .62;
			b.add(rbox$2(.54, .86, .56, .07), c, PAINT, {
				x: X,
				y: .45,
				z: z - .3
			}).add(rbox$2(.58, .08, .6, .03), "#fbf6ea", PAINT, {
				x: X,
				y: .92,
				z: z - .3
			}).add(rbox$2(.24, .24, .01, .003), "#fbf6ea", PAINT, {
				x: X,
				y: .56,
				z: z - .015
			});
		});
	},
	/** The ladder that goes up past the treetops and stops at the sky. It leans all the way: see `rungs` for where it runs. */
	skyladder(b, a, x, z) {
		b.add(rbox$2(1.3, .06, .9, .01), "#8f999f", STEEL, {
			x,
			y: .03,
			z: z + .2
		});
		const n = 7;
		for (let k = 0; k < n; k++) {
			const u = new PropBuilder();
			const [p, q] = [climbAt(k / n), climbAt((k + 1) / n)];
			const [y, dz] = [q[0] - p[0], q[1] - p[1]];
			const len = Math.hypot(y, dz) + .05;
			const t = Math.atan2(dz, y);
			for (const s of [-1, 1]) u.add(cyl$1(.05, .05, len, 10), "#aab4bb", STEEL, {
				x: s * .34,
				y: y / 2,
				z: dz / 2,
				rx: t
			}).add(cyl$1(.02, .02, len, 8), "#e0b45a", STEEL, {
				x: s * .46,
				y: y / 2 + .55,
				z: dz / 2 + .42,
				rx: t
			});
			for (let i = 0; i < 9; i++) u.add(cyl$1(.028, .028, .68, 7), "#c9d2d8", STEEL, {
				y: y * i / 9,
				z: dz * i / 9,
				rz: Math.PI / 2
			});
			a.raise(u, x, p[0], z - 2 + p[1], 1, y, Math.abs(dz) + .6);
		}
	},
	/** Rolls under a cloth. Don't lift the cloth. */
	basket(b, _a, x, z) {
		b.add(cyl$1(.34, .26, .3, 20), "#b08a5a", WOOD$1, {
			x,
			y: .15,
			z
		}).add(ball$1(.33, 18), "#f4f4f0", CLOTH$2, {
			x,
			y: .3,
			z,
			sy: .42
		}).add(rbox$2(.3, .06, .2, .01), "#8c3b34", CLOTH$2, {
			x: x + .05,
			y: .42,
			z,
			ry: .4
		});
	},
	/** The back of the sunset: struts, cables and a great many lamps. `tall` is what folds away when it is between you and the camera. */
	skyback(b, a, x, z, o) {
		const u = new PropBuilder();
		b.add(rbox$2(2.04, .9, .5, .02), "#4a3c38", [
			.6,
			.3,
			0,
			.6
		], {
			x,
			y: .45,
			z
		}).add(rbox$2(2.04, .08, .6, .02), "#e0b45a", PAINT, {
			x,
			y: .92,
			z
		});
		for (const q of [-.5, .5]) b.add(cyl$1(.2, .26, .2, 16), "#23282e", STEEL, {
			x: x + q,
			y: .5,
			z: z - .32,
			rx: Math.PI / 2
		}).add(cyl$1(.17, .17, .03, 16), "#ff9a3a", glow(1.5), {
			x: x + q,
			y: .5,
			z: z - .43,
			rx: Math.PI / 2
		});
		a.group.add(halo(2.6, "#8a4a14", x, .6, z - .7));
		if (o.c % 2) return;
		u.add(new BoxGeometry(4.02, 13, .2), "#7a4a38", [
			.7,
			.1,
			0,
			.5
		], { y: 6.5 });
		for (let y = 0; y < 6; y++) {
			u.add(new BoxGeometry(4.02, .14, .4), "#2c3238", STEEL, {
				y: 1.2 + y * 2.1,
				z: -.2
			});
			for (let i = 0; i < 4; i++) u.add(cyl$1(.26, .32, .24, 14), "#23282e", STEEL, {
				x: -1.5 + i,
				y: .3 + y * 2.1,
				z: -.2,
				rx: Math.PI / 2
			}).add(cyl$1(.22, .22, .03, 14), (i + y + o.c) % 9 ? "#ff9a3a" : "#5a4a3a", glow((i + y + o.c) % 9 ? 1.4 : .1), {
				x: -1.5 + i,
				y: .3 + y * 2.1,
				z: -.33,
				rx: Math.PI / 2
			});
		}
		for (const s of [-1.98, 0]) u.add(new BoxGeometry(.16, 13, .5), "#2c3238", STEEL, {
			x: s,
			y: 6.5,
			z: -.22
		});
		a.raise(u, x + 1, .95, z + .2, 4, 13, .8);
	},
	/** Four pages behind glass, lit like a painting, with a counter at the bottom. */
	contract(b, a, x, z) {
		b.add(rbox$2(2.6, 1.7, .12, .03), "#c49a4a", CHROME, {
			x,
			y: 1.75,
			z: z + .5,
			rx: 0
		}).add(rbox$2(2.4, 1.5, .14, .01), "#f6f1e2", SOFT, {
			x,
			y: 1.75,
			z: z + .48
		}).add(cyl$1(.05, .05, 1, 8), "#3b4148", STEEL, {
			x: x - 1,
			y: .5,
			z: z + .5
		}).add(cyl$1(.05, .05, 1, 8), "#3b4148", STEEL, {
			x: x + 1,
			y: .5,
			z: z + .5
		});
		for (let p = 0; p < 4; p++) {
			const X = x + .87 - p * .58;
			b.add(rbox$2(.5, 1.2, .01, .002), "#fffdf4", CLOTH$2, {
				x: X,
				y: 1.8,
				z: z + .4
			});
			for (let i = 0; i < 11; i++) b.add(new BoxGeometry(p ? .36 : i === 1 ? .42 : .3, i === 1 && !p ? .05 : .014, .006), "#4a4a50", PAINT, {
				x: X,
				y: 2.28 - i * .1,
				z: z + .39
			});
		}
		b.add(rbox$2(.5, .16, .03, .01), "#1c2229", STEEL, {
			x,
			y: 1.1,
			z: z + .39
		}).add(rbox$2(.3, .09, .02, .005), "#ffb45a", glow(2), {
			x,
			y: 1.1,
			z: z + .37
		}).add(rbox$2(1.6, .06, .12, .02), "#c49a4a", CHROME, {
			x,
			y: 2.76,
			z: z + .2
		});
		a.group.add(halo(2.6, "#8a6424", x, 1.9, z));
	},
	/** A folding chair with an umbrella taped to it. */
	brolly(b, _a, x, z) {
		b.add(rbox$2(.56, .05, .5, .02), "#4a6a8a", CLOTH$2, {
			x,
			y: .46,
			z
		}).add(rbox$2(.56, .5, .05, .02), "#4a6a8a", CLOTH$2, {
			x,
			y: .8,
			z: z - .26,
			rx: -.12
		});
		for (const s of [-.26, .26]) b.add(cyl$1(.018, .018, .72, 8), "#c9d2d8", CHROME, {
			x: x + s,
			y: .28,
			z,
			rx: .6
		}).add(cyl$1(.018, .018, .72, 8), "#c9d2d8", CHROME, {
			x: x + s,
			y: .28,
			z,
			rx: -.6
		});
		b.add(cyl$1(.02, .02, 1.7, 8), "#8a6844", WOOD$1, {
			x: x + .34,
			y: 1.25,
			z: z - .26
		}).add(cyl$1(.02, 1, .34, 8, .004), "#a8404a", CLOTH$2, {
			x: x + .22,
			y: 2.12,
			z: z - .16
		}).add(rbox$2(.1, .14, .08, .02), "#c9ced4", PAINT, {
			x: x + .34,
			y: .82,
			z: z - .26
		});
	},
	/** Crates of spare evening. */
	spares(b, _a, x, z, o) {
		b.add(rbox$2(1.5, .8, 1, .04), "#6a5038", WOOD$1, {
			x,
			y: .4,
			z,
			ry: .1
		});
		for (let i = 0; i < 6; i++) b.add(ball$1(.17, 12), (i + o.c) % 4 ? "#ffd8a0" : "#b0a0e0", glow((i + o.c) % 3 ? .25 : 1.2), {
			x: x - .45 + i % 3 * .44,
			y: .88,
			z: z - .2 + Math.floor(i / 3) * .4
		});
		b.add(rbox$2(.7, .24, .01, .003), "#f0e4c8", PAINT, {
			x,
			y: .45,
			z: z + .51,
			ry: .1
		});
	}
};
/** Where the ladder is at `k`, 0 to 1: how high, and how far north. It starts at the hedge and stops at the sky. */
var TOP_Y = 17.5;
var climbAt = (k) => [k * TOP_Y, 1.6 - k * 14.4];
/** What is up there: a ledge, an open hatch, and a cloud with a serial number. */
function skyTop(x) {
	const g = new Group();
	const b = new PropBuilder();
	b.add(rbox$2(7.4, .12, 1.9, .03), "#8f999f", STEEL, {
		x: x + 1.6,
		y: 17.44,
		z: -12.75
	});
	for (let i = 0; i < 18; i++) b.add(rbox$2(.03, .02, 1.8, .004), "#6f7a80", STEEL, {
		x: x - 1.9 + i * .41,
		y: 17.51,
		z: -12.75
	});
	for (const s of [
		-1.9,
		1.2,
		3.2,
		5.2
	]) b.add(cyl$1(.03, .03, 1, 8), "#e0b45a", STEEL, {
		x: x + s,
		y: 18,
		z: -11.85
	});
	b.add(cyl$1(.025, .025, 4.1, 8), "#e0b45a", STEEL, {
		x: x + 3.2,
		y: 18.5,
		z: -11.85,
		rz: Math.PI / 2
	}).add(cyl$1(.02, .02, 4.1, 8), "#e0b45a", STEEL, {
		x: x + 3.2,
		y: 18.05,
		z: -11.85,
		rz: Math.PI / 2
	});
	b.add(rbox$2(1.5, 2.2, .06, .02), "#0b1018", CLEAN, {
		x: x + .6,
		y: 18.6,
		z: -13.58
	}).add(rbox$2(.1, 2.3, .12, .02), "#c9d2d8", STEEL, {
		x: x - .2,
		y: 18.62,
		z: -13.56
	}).add(rbox$2(.1, 2.3, .12, .02), "#c9d2d8", STEEL, {
		x: x + 1.4,
		y: 18.62,
		z: -13.56
	}).add(rbox$2(1.7, .1, .12, .02), "#c9d2d8", STEEL, {
		x: x + .6,
		y: 19.759999999999998,
		z: -13.56
	}).add(rbox$2(.06, 2.1, 1.35, .02), "#e2a07a", PAINT, {
		x: x - .28,
		y: 18.6,
		z: -12.9
	});
	for (let i = 0; i < 9; i++) b.add(cyl$1(.006, .006, .5, 4, .002), "#9fc4e8", glow(.7), {
		x: x + .05 + i * 7 % 11 * .11,
		y: 17.9 + i * 5 % 9 * .2,
		z: -13.54
	});
	g.add(b.build("#ffe0b0", .15));
	const c = document.createElement("canvas");
	c.width = 1024;
	c.height = 420;
	const p = c.getContext("2d");
	for (const [cx, cy, rx, ry, col] of [
		[
			330,
			220,
			280,
			70,
			"rgba(255,226,190,.95)"
		],
		[
			520,
			180,
			230,
			84,
			"rgba(255,236,206,.97)"
		],
		[
			700,
			230,
			260,
			62,
			"rgba(255,222,186,.95)"
		],
		[
			500,
			262,
			400,
			42,
			"rgba(226,150,120,.75)"
		]
	]) {
		p.fillStyle = col;
		p.beginPath();
		p.ellipse(cx, cy, rx, ry, 0, 0, 7);
		p.fill();
	}
	p.strokeStyle = "rgba(255,255,255,.35)";
	p.lineWidth = 3;
	for (let i = 0; i < 26; i++) {
		p.beginPath();
		p.moveTo(140 + i * 28, 170 + i % 5 * 22);
		p.lineTo(220 + i * 28, 164 + i % 5 * 22);
		p.stroke();
	}
	p.fillStyle = "#7a4a3a";
	p.font = "700 40px \"Courier New\", monospace";
	p.fillText("CLOUD 0417-C", 560, 250);
	p.font = "700 24px \"Courier New\", monospace";
	p.fillText("THIS SIDE IN", 564, 284);
	const tex = texture(c);
	const q = new Mesh(new PlaneGeometry(8.6, 3.5), new MeshBasicMaterial({
		map: tex,
		transparent: true,
		fog: false
	}));
	q.position.set(x + 5.9, 19.6, -13.62);
	q.userData.own = true;
	g.add(q);
	return g;
}
/** The night on the other side: a road with trucks on it, a fence, and tents as far as you can see. Everything is forty feet down. */
function waiting(w) {
	const g = new Group();
	const Y = -12;
	const dice = (n) => {
		const s = Math.sin(n * 127.1) * 43758.5453;
		return s - Math.floor(s);
	};
	const flat = (W, D, x, z, y, color, rough = .9) => {
		const m = new Mesh(new PlaneGeometry(W, D), new MeshStandardMaterial({
			color,
			roughness: rough,
			metalness: 0
		}));
		m.rotation.x = -Math.PI / 2;
		m.position.set(x, y, z);
		g.add(m);
	};
	flat(w + 260, 230, w / 2, -92, Y, "#232c28");
	flat(w + 260, 11, w / 2, -13, -11.97, "#2b3038", .35);
	flat(w + 260, 24, w / 2, 8, Y, "#1a2020");
	const b = new PropBuilder();
	for (let i = 0; i < 40; i++) b.add(new BoxGeometry(2.4, .04, .16), "#c9c4a8", PAINT, {
		x: -50 + i * 5,
		y: -11.94,
		z: -13
	});
	for (let i = 0; i < 56; i++) b.add(new BoxGeometry(.1, 2.6, .1), "#7d868c", STEEL, {
		x: -50 + i * 3.4,
		y: -10.7,
		z: -21
	});
	for (const y of [
		.5,
		1.4,
		2.4
	]) b.add(new BoxGeometry(190, .05, .05), "#7d868c", STEEL, {
		x: 44,
		y: Y + y,
		z: -21
	});
	b.add(cyl$1(.12, .62, 1.3, 14), "#d9b43a", CLOTH$2, {
		x: 22,
		y: -11.05,
		z: -22.2
	}).add(ball$1(.2, 12), "#b98a6a", SOFT, {
		x: 22,
		y: -10.2,
		z: -22.2
	}).add(cyl$1(.06, .06, .8, 8), "#d9b43a", CLOTH$2, {
		x: 22.45,
		y: -10.1,
		z: -22.2,
		rz: -.5
	});
	b.add(rbox$2(9, 3, 6, .3), "#e8ecea", CLOTH$2, {
		x: 58,
		y: -10.5,
		z: -34
	}).add(new BoxGeometry(1.6, .44, .05), "#d8453a", glow(.9), {
		x: 58,
		y: -9.8,
		z: -30.9
	}).add(new BoxGeometry(.44, 1.6, .05), "#d8453a", glow(.9), {
		x: 58,
		y: -9.8,
		z: -30.9
	});
	g.add(b.build("#8fb0d0", .1));
	const COLORS = [
		"#6d8f96",
		"#a8795a",
		"#8a8f5a",
		"#7a6a8c",
		"#b0a48c",
		"#5f7a6a",
		"#96584a"
	];
	const tents = new PropBuilder();
	const lit = new PropBuilder();
	for (let i = 0; i < 620; i++) {
		const row = Math.floor(i / 34);
		const x = -46 + i % 34 * 5.4 + (dice(i) - .5) * 2.6 + row % 2 * 2.4;
		const z = -26.5 - row * 5.2 + (dice(i + 900) - .5) * 2;
		if (Math.abs(x - 58) < 6.5 && z > -40) continue;
		const k = .85 + dice(i + 50) * .4;
		tents.add(cyl$1(.05, 1.7 * k, 1.75 * k, 4, .001), COLORS[Math.floor(dice(i + 200) * 7)], [
			.95,
			0,
			0,
			.4
		], {
			x,
			y: Y + .87 * k,
			z,
			ry: Math.PI / 4 + dice(i + 70) * .7
		});
		if (dice(i + 400) > .52) lit.add(new BoxGeometry(.28, .28, .28), "#ffc87a", glow(3), {
			x: x + 1.2,
			y: -10.75,
			z: z + 1.5
		});
	}
	g.add(tents.build("#8fb0d0", .05), lit.build("#ffc87a", 0));
	const trucks = [
		0,
		1,
		2,
		3
	].map((i) => {
		const u = new PropBuilder();
		u.add(rbox$2(6.4, 2.7, 2.4, .08), i % 2 ? "#8fa0a4" : "#a39a8c", PAINT, { y: 1.9 }).add(rbox$2(1.9, 2.1, 2.3, .2), "#c4c9c8", PAINT, {
			x: 4.3,
			y: 1.5
		}).add(rbox$2(.1, .8, 1.9, .02), "#1c252c", CLEAN, {
			x: 5.25,
			y: 2
		});
		for (const x of [
			-2.2,
			-1.1,
			4
		]) for (const s of [-1, 1]) u.add(cyl$1(.48, .48, .3, 12), "#14171a", RUBBER, {
			x,
			y: .48,
			z: s * 1.1,
			rx: Math.PI / 2
		});
		const q = u.build("#8fb0d0", .15);
		q.rotation.y = i % 2 ? Math.PI : 0;
		g.add(q);
		return q;
	});
	return {
		group: g,
		tick: (t) => trucks.forEach((q, i) => {
			const s = i % 2 ? -1 : 1;
			const x = ((t * (3.4 + i * .5) + i * 47) % 190 + 190) % 190;
			q.position.set(s > 0 ? x - 50 : 140 - x, Y, s > 0 ? -10.4 : -15.6);
		})
	};
}
/** Faces on a belt, a metre apart, each one about to smile. The script slides them along and starts over every metre, so it never ends. */
function faces(n) {
	const b = new PropBuilder();
	for (let i = 0; i < n; i++) {
		const X = i;
		b.add(ball$1(.24, 18), "#e2b696", SOFT, {
			x: X,
			y: 0,
			sz: .42,
			sy: 1.22
		}).add(ball$1(.05, 10), "#dba98a", SOFT, {
			x: X,
			y: -.01,
			z: .11
		}).add(ring$1(.07, .013, 14, Math.PI), "#a8453f", CLOTH$2, {
			x: X,
			y: -.09,
			z: .085,
			rz: Math.PI
		});
		for (const s of [-1, 1]) b.add(ball$1(.034, 10), "#ffffff", CLEAN, {
			x: X + s * .085,
			y: .055,
			z: .082
		}).add(ball$1(.018, 8), "#3a5a6a", CLEAN, {
			x: X + s * .085,
			y: .055,
			z: .108
		}).add(rbox$2(.07, .014, .02, .004), "#5a3a28", CLOTH$2, {
			x: X + s * .085,
			y: .115,
			z: .088,
			rz: -s * .12
		});
		b.add(rbox$2(.1, .13, .008, .002), "#fffdf4", CLOTH$2, {
			x: X + .2,
			y: -.22,
			z: .05,
			rz: -.2
		});
	}
	return b.build("#ffd0d8", .2);
}
// src/props.ts
/** Things that stand around. A chapter's map says which letter is which. Each one builds itself into the area's one mesh. */
var WOOD = [
	.8,
	0,
	0,
	.5
];
var CLOTH$1 = [
	.9,
	0,
	0,
	.2
];
var pick = (l, o) => l[(o.c * 7 + o.r * 5) % l.length];
var text = (a, t, x, y, z, o, w = 1.7, h = .5, k = 1.3) => {
	a.group.add(sign$1({
		text: t,
		sub: o.sub,
		color: o.color ?? "#ffc75a",
		w: o.w ?? w,
		h: o.h ?? h,
		box: o.box ?? true
	}, x, y, z, k));
};
var PROPS = {
	crate(b, _a, x, z, o) {
		const h = .8 + (o.c * 3 + o.r) % 3 * .2;
		b.add(rbox$2(1.3, h, 1.2, .05), pick([
			"#7a5a34",
			"#6a4a2c",
			"#5a6a5e"
		], o), WOOD, {
			x,
			y: h / 2,
			z,
			ry: o.c * 5 % 7 * .06 - .18
		});
		for (const s of [-1, 1]) b.add(rbox$2(1.36, .1, .06, .02), "#2a2d33", STEEL, {
			x,
			y: h / 2 + s * h * .32,
			z: z + .62,
			ry: 0
		});
		if ((o.c + o.r) % 2) b.add(rbox$2(.8, .6, .8, .05), "#8a6a3c", WOOD, {
			x: x + .1,
			y: h + .3,
			z: z - .05,
			ry: .4
		});
	},
	barrel(b, _a, x, z, o) {
		for (const [dx, dz, k] of [[
			-.3,
			.1,
			1
		], [
			.42,
			-.2,
			.9
		]]) b.add(cyl$1(.38 * k, .38 * k, 1.05 * k, 18), pick([
			"#23516b",
			"#7a3a26",
			"#5b6a5e"
		], o), PAINT, {
			x: x + dx,
			y: .52 * k,
			z: z + dz
		}).add(ring$1(.38 * k, .03, 18), "#2a2d33", STEEL, {
			x: x + dx,
			y: .7 * k,
			z: z + dz,
			rx: Math.PI / 2
		});
	},
	cone(b, _a, x, z) {
		b.add(rbox$2(.5, .05, .5, .02), "#23262c", RUBBER, {
			x,
			y: .03,
			z
		}).add(cyl$1(.05, .2, .62, 16), "#e0561c", PAINT, {
			x,
			y: .36,
			z
		}).add(cyl$1(.115, .145, .13, 16), "#f4efe2", PAINT, {
			x,
			y: .4,
			z
		});
	},
	/** An oil drum with a fire in it. */
	fire(b, a, x, z) {
		b.add(cyl$1(.42, .36, .85, 18), "#6b3a26", STEEL, {
			x,
			y: .43,
			z
		}).add(cyl$1(.34, .34, .06, 16), "#ff7a2e", glow(3.2), {
			x,
			y: .86,
			z
		});
		a.group.add(halo(4.2, "#8a4214", x, 1.1, z + .3));
	},
	lamp(b, a, x, z, o) {
		if (a.skin && [
			"clean",
			"panel",
			"cold"
		].includes(a.skin.wall)) return CLUTTER.floorlamp(b, a, x, z, o);
		b.add(cyl$1(.06, .09, 3.1, 10), "#3a4048", STEEL, {
			x,
			y: 1.55,
			z
		}).add(rbox$2(.5, .1, .24, .04), "#23262c", STEEL, {
			x: x + .15,
			y: 3.1,
			z
		}).add(rbox$2(.42, .05, .18, .02), o.color ?? "#ffc06a", glow(o.dead ? 0 : 5), {
			x: x + .15,
			y: 3.03,
			z
		});
		if (!o.dead) a.group.add(halo(3.6, o.halo ?? "#7a4a16", x + .15, 2.9, z + .2));
	},
	/** String lights between two posts. */
	lights(b, a, x, z, o) {
		const n = o.n ?? 6;
		for (let i = 0; i < n; i++) {
			const u = i / (n - 1);
			b.add(ball$1(.07, 8), [
				"#ffd45a",
				"#ff8f5a",
				"#7fe0c0",
				"#ff7fae"
			][i % 4], glow(3), {
				x: x + (u - .5) * (o.len ?? 4),
				y: 2.9 - Math.sin(u * Math.PI) * .45,
				z
			});
		}
		b.add(cable$1([
			[
				x - (o.len ?? 4) / 2,
				2.98,
				z
			],
			[
				x,
				2.53,
				z
			],
			[
				x + (o.len ?? 4) / 2,
				2.98,
				z
			]
		], .015), "#15171b", RUBBER);
	},
	/** A market stall with a striped roof and something on the counter. */
	stall(b, a, x, z, o) {
		const [c1, c2] = o.roof ?? pick([
			["#8c3b34", "#d8cdb8"],
			["#2f6f78", "#d8cdb8"],
			["#6a4a7a", "#e0c890"],
			["#3f6a4a", "#d8cdb8"]
		], o);
		const w = o.wide ?? 1.9;
		b.add(rbox$2(w, .85, .85, .04), "#5a4632", WOOD, {
			x,
			y: .43,
			z: z + .25
		}).add(rbox$2(w + .12, .08, 1, .03), "#7a6246", WOOD, {
			x,
			y: .89,
			z: z + .25
		});
		for (const s of [-1, 1]) b.add(cyl$1(.04, .04, 2.3, 8), "#4a4f58", STEEL, {
			x: x + s * (w / 2 + .02),
			y: 1.15,
			z: z + .65
		}).add(cyl$1(.04, .04, 2.5, 8), "#4a4f58", STEEL, {
			x: x + s * (w / 2 + .02),
			y: 1.25,
			z: z - .6
		});
		const k = Math.round(w / .32);
		for (let i = 0; i < k; i++) b.add(rbox$2(w / k + .01, .05, 1.75, .015), i % 2 ? c2 : c1, CLOTH$1, {
			x: x - w / 2 + (i + .5) * (w / k),
			y: 2.4,
			z: z + .1,
			rx: .12
		});
		const kind = o.goods ?? "mix";
		for (let i = 0; i < 7; i++) {
			const X = x - w / 2 + .2 + i * ((w - .4) / 6);
			const Z = z + .1 + i % 2 * .3;
			if (kind === "battery") b.add(rbox$2(.17, .2, .12, .02), [
				"#d9a53a",
				"#b8452f",
				"#2f7f8a"
			][i % 3], PAINT, {
				x: X,
				y: 1.03,
				z: Z
			}).add(cyl$1(.02, .02, .05, 6), "#cfd6de", CHROME, {
				x: X,
				y: 1.15,
				z: Z
			});
			else if (kind === "radio") b.add(rbox$2(.22, .17, .1, .02), [
				"#2a2d33",
				"#7a3a26",
				"#3f5a4a"
			][i % 3], PAINT, {
				x: X,
				y: 1.02,
				z: Z,
				ry: .2 * (i % 3)
			}).add(cyl$1(.006, .006, .3, 5, .001), "#cfd6de", CHROME, {
				x: X + .08,
				y: 1.22,
				z: Z
			}).add(rbox$2(.1, .02, .02, .005), "#ffb347", glow(1.5), {
				x: X,
				y: 1.05,
				z: Z + .06
			});
			else if (kind === "soup") b.add(cyl$1(.11, .07, .1, 14), "#e8e2d0", CERAMIC, {
				x: X,
				y: .98,
				z: Z
			}).add(cyl$1(.09, .09, .02, 12), "#b8662c", glow(.15), {
				x: X,
				y: 1.02,
				z: Z
			});
			else if (kind === "fish") b.add(rbox$2(.12, .05, .34, .02), "#a8b8c4", CHROME, {
				x: X,
				y: .97,
				z: Z,
				ry: .3
			});
			else if (kind === "paper") b.add(rbox$2(.22, .01 + i % 3 * .02, .28, .004), "#efe8d6", CLOTH$1, {
				x: X,
				y: .95,
				z: Z,
				ry: i * .3
			});
			else b.add(rbox$2(.16, .12 + i % 3 * .06, .16, .03), [
				"#c9702c",
				"#8a9a3a",
				"#7a4a7a",
				"#c4b040"
			][i % 4], PAINT, {
				x: X,
				y: 1,
				z: Z,
				ry: i * .4
			});
		}
		b.add(rbox$2(.3, .05, .08, .02), "#ffd9a0", glow(5), {
			x,
			y: 2.2,
			z: z + .3
		});
		a.group.add(halo(3.2, "#7a4a16", x, 1.7, z + .7));
		if (o.text) text(a, o.text, x, 2.72, z + .95, o, w, .4);
	},
	/** Volt's switchboard: a wall of batteries and cables. */
	board(b, a, x, z, o) {
		b.add(rbox$2(1.9, 2.4, .5, .05), "#2c3036", STEEL, {
			x,
			y: 1.2,
			z
		});
		for (let i = 0; i < 24; i++) b.add(rbox$2(.2, .26, .1, .02), [
			"#d9a53a",
			"#b8452f",
			"#2f7f8a",
			"#8a9a3a"
		][(i * 5 + 1) % 4], PAINT, {
			x: x - .75 + i % 6 * .3,
			y: .45 + Math.floor(i / 6) * .42,
			z: z + .29
		});
		for (let i = 0; i < 6; i++) b.add(ball$1(.035, 8), i % 3 ? "#7dffb0" : "#ffb347", glow(2.5), {
			x: x - .75 + i * .3,
			y: 2.2,
			z: z + .27
		});
		for (let i = 0; i < 4; i++) b.add(cable$1([
			[
				x - .6 + i * .4,
				2.3,
				z + .2
			],
			[
				x - .8 + i * .6,
				2.75,
				z + .4
			],
			[
				x - 1.4 + i * .95,
				3,
				z
			]
		], .03), [
			"#c43f55",
			"#d9a53a",
			"#15171b",
			"#2f7f8a"
		][i], RUBBER);
		if (o.text) text(a, o.text, x, 2.6, z + .35, o);
	},
	cart(b, a, x, z, o) {
		b.add(rbox$2(1.8, .75, .95, .06), "#8c3b34", PAINT, {
			x,
			y: .72,
			z
		}).add(rbox$2(1.95, .07, 1.1, .03), "#c9ced6", CHROME, {
			x,
			y: 1.12,
			z
		});
		for (const s of [-.7, .7]) b.add(ring$1(.28, .07, 18), "#17181b", RUBBER, {
			x: x + s,
			y: .3,
			z: z + .5
		});
		b.add(cyl$1(.3, .27, .4, 20), "#aab2bd", CHROME, {
			x: x - .45,
			y: 1.35,
			z
		}).add(cyl$1(.26, .26, .03, 20), "#b8662c", glow(.4), {
			x: x - .45,
			y: 1.54,
			z
		}).add(cyl$1(.22, .2, .3, 20), "#aab2bd", CHROME, {
			x: x + .2,
			y: 1.3,
			z: z - .1
		});
		for (let i = 0; i < 4; i++) b.add(cyl$1(.1, .06, .08, 12), "#e8e2d0", CERAMIC, {
			x: x + .62,
			y: 1.2 + i * .05,
			z: z + .2
		});
		for (const s of [-1, 1]) b.add(cyl$1(.03, .03, 1.4, 8), "#4a4f58", STEEL, {
			x: x + s * .92,
			y: 1.8,
			z: z - .4
		});
		b.add(rbox$2(2.1, .06, 1.5, .02), "#c9502c", CLOTH$1, {
			x,
			y: 2.5,
			z: z + .1,
			rx: .1
		});
		b.add(ball$1(.13, 12), "#ff6a3a", glow(2.4), {
			x: x - .8,
			y: 2.25,
			z: z + .7
		}).add(ball$1(.13, 12), "#ff6a3a", glow(2.4), {
			x: x + .8,
			y: 2.25,
			z: z + .7
		});
		a.group.add(halo(3.6, "#8a3a14", x, 1.8, z + .8));
		if (o.text) text(a, o.text, x, 2.75, z + .6, o);
	},
	table(b, _a, x, z, o) {
		b.add(cyl$1(.6, .6, .07, 22), pick([
			"#7a6246",
			"#6a4a7a",
			"#4a5a5e"
		], o), WOOD, {
			x,
			y: .78,
			z
		}).add(cyl$1(.05, .05, .76, 8), "#3a4048", STEEL, {
			x,
			y: .38,
			z
		});
		for (const [dx, dz] of [
			[-.85, 0],
			[.85, .1],
			[0, -.85]
		]) b.add(cyl$1(.2, .17, .46, 12), "#b5521f", PAINT, {
			x: x + dx,
			y: .23,
			z: z + dz
		});
		b.add(cyl$1(.06, .05, .1, 10), "#e8e2d0", CERAMIC, {
			x: x + .2,
			y: .86,
			z: z + .1
		});
	},
	bench(b, _a, x, z) {
		b.add(rbox$2(1.8, .1, .5, .03), "#7a6246", WOOD, {
			x,
			y: .48,
			z
		});
		for (const s of [-.7, .7]) b.add(rbox$2(.1, .46, .45, .02), "#3a4048", STEEL, {
			x: x + s,
			y: .23,
			z
		});
	},
	chair(b, _a, x, z) {
		b.add(rbox$2(.55, .07, .5, .02), "#6a4a2c", WOOD, {
			x,
			y: .46,
			z
		}).add(rbox$2(.55, .6, .06, .02), "#6a4a2c", WOOD, {
			x,
			y: .8,
			z: z - .24
		});
		for (const [dx, dz] of [
			[-1, -1],
			[1, -1],
			[-1, 1],
			[1, 1]
		]) b.add(cyl$1(.025, .025, .45, 6), "#3a4048", STEEL, {
			x: x + dx * .23,
			y: .22,
			z: z + dz * .2
		});
	},
	phone(b, a, x, z) {
		b.add(rbox$2(.9, 2.3, .8, .05), "#2f6f78", PAINT, {
			x,
			y: 1.15,
			z: z - .1
		}).add(rbox$2(.66, 1.3, .1, .02), "#0f1a22", [
			.1,
			.2,
			0,
			0
		], {
			x,
			y: 1.35,
			z: z + .28
		}).add(rbox$2(.26, .4, .14, .03), "#1c1e22", STEEL, {
			x,
			y: 1.3,
			z: z + .36
		}).add(rbox$2(.07, .3, .07, .02), "#15171b", RUBBER, {
			x: x - .17,
			y: 1.32,
			z: z + .42
		});
		text(a, "PHONE", x, 2.2, z + .32, {
			c: 0,
			r: 0,
			first: true,
			color: "#8fe6ff"
		}, .8, .24);
	},
	/** A big public screen. */
	screen(b, a, x, z, o) {
		for (const s of [-1, 1]) b.add(cyl$1(.07, .07, 3.2, 8), "#3a4048", STEEL, {
			x: x + s * 1.1,
			y: 1.6,
			z
		});
		b.add(rbox$2(3, 1.7, .2, .05), "#15171b", STEEL, {
			x,
			y: 2.6,
			z
		}).add(rbox$2(2.8, 1.5, .04, .03), o.tint ?? "#24507a", glow(.8), {
			x,
			y: 2.6,
			z: z + .12
		});
		a.group.add(halo(5, "#1d4a72", x, 2.4, z + .7));
		if (o.text) text(a, o.text, x, 2.6, z + .17, {
			...o,
			box: false
		}, 2.6, .7, 1.4);
	},
	van(b, _a, x, z, o) {
		if (!o.first) return;
		const X = x + 1;
		const Z = z + .9;
		b.add(rbox$2(4, 1.9, 2, .25), "#d8dde4", PAINT, {
			x: X,
			y: 1.45,
			z: Z
		}).add(rbox$2(1.2, 1.2, 1.9, .25), "#c4cad3", PAINT, {
			x: X + 2.3,
			y: 1.05,
			z: Z
		}).add(rbox$2(4.02, .28, 2.04, .05), "#e14a7d", PAINT, {
			x: X,
			y: 1.2,
			z: Z
		}).add(rbox$2(.06, .6, 1.5, .03), "#26333f", [
			.1,
			.3,
			0,
			0
		], {
			x: X + 2.72,
			y: 1.35,
			z: Z,
			rz: .2
		});
		for (const [dx, dz] of [
			[-1.3, .95],
			[1.9, .95],
			[-1.3, -.95],
			[1.9, -.95]
		]) b.add(ring$1(.34, .15, 18), "#16171b", RUBBER, {
			x: X + dx,
			y: .42,
			z: Z + dz
		});
		for (const dz of [-.6, .6]) b.add(rbox$2(.05, .16, .26, .03), "#fff3cf", glow(5), {
			x: X + 2.92,
			y: .85,
			z: Z + dz
		});
	},
	pillar(b, _a, x, z) {
		b.add(rbox$2(1.5, 5, 1.5, .1), "#6a6660", [
			.8,
			0,
			0,
			1
		], {
			x,
			y: 2.5,
			z
		}).add(rbox$2(1.56, .3, 1.56, .04), "#c79a1c", PAINT, {
			x,
			y: .4,
			z
		});
	},
	tarp(b, _a, x, z, o) {
		for (const s of [-1, 1]) b.add(cyl$1(.04, .04, 2.6, 8), "#4a4f58", STEEL, {
			x: x + s * .9,
			y: 1.3,
			z
		});
		b.add(rbox$2(2.1, .05, 2, .02), pick([
			"#2f6f78",
			"#8a5a2a",
			"#5a4a6a"
		], o), CLOTH$1, {
			x,
			y: 2.62,
			z,
			rx: .1,
			rz: .06
		});
	},
	shelf(b, _a, x, z, o) {
		const k = Math.floor(dice$1(o.c, o.r) * 3);
		const flat = (w, h, d) => new BoxGeometry(w, h, d);
		const wood = [
			"#5a4634",
			"#6a7a70",
			"#4a3a2c"
		][k];
		b.add(flat(1.76, 2, .06), "#2a2420", WOOD, {
			x,
			y: 1,
			z: z - .68
		});
		for (const s of [-1, 1]) b.add(flat(.06, 2.05, .52), wood, WOOD, {
			x: x + s * .88,
			y: 1.02,
			z: z - .44
		});
		for (let r = 0; r < 5; r++) {
			const y = .12 + r * .47;
			b.add(flat(1.76, .05, .52), wood, WOOD, {
				x,
				y,
				z: z - .44
			});
			if (r === 4) continue;
			let q = -.8;
			for (let i = 0; q < .7; i++) {
				const d = dice$1(o.c * 9 + i, o.r * 7 + r);
				const w = k === 1 ? .07 + d * .05 : k === 0 ? .3 + d * .16 : .09 + d * .22;
				const h = k === 1 ? .3 + d * .08 : .16 + d * .22;
				if (d > .13) b.add(flat(w - .012, h, .34), k === 0 ? [
					"#a9845a",
					"#9a764e",
					"#b8946a"
				][i % 3] : [
					"#7a3a34",
					"#3f5f6a",
					"#c2ab7a",
					"#4f6a4a",
					"#d8d2c0",
					"#5a4a66",
					"#a5672a"
				][Math.floor(d * 70) % 7], [
					.8,
					0,
					0,
					.3
				], {
					x: x + q + w / 2,
					y: y + .03 + h / 2,
					z: z - .42
				});
				q += w;
			}
		}
	},
	/** Substation: a humming grey box with fins and three insulators. */
	transformer(b, a, x, z, o) {
		if (!o.first) return;
		const X = x + (o.big ? 1 : 0);
		const Z = z + (o.big ? 1 : 0);
		const k = o.big ? 1.6 : 1;
		b.add(rbox$2(1.7 * k, 1.7 * k, 1.4 * k, .08), "#6a7480", PAINT, {
			x: X,
			y: .95 * k,
			z: Z
		});
		for (let i = 0; i < 7; i++) for (const s of [-1, 1]) b.add(rbox$2(.06, 1.3 * k, .24, .02), "#5a636e", PAINT, {
			x: X - .7 * k + i * .23 * k,
			y: .9 * k,
			z: Z + s * .8 * k
		});
		for (let i = 0; i < 3; i++) {
			for (let j = 0; j < 4; j++) b.add(cyl$1(.13 - j * .015, .16 - j * .015, .09, 14), "#a8623c", CERAMIC, {
				x: X - .5 * k + i * .5 * k,
				y: 1.85 * k + j * .13,
				z: Z
			});
			b.add(ball$1(.06, 8), o.dead ? "#5a636e" : "#7fe8ff", o.dead ? STEEL : glow(2.4), {
				x: X - .5 * k + i * .5 * k,
				y: 1.85 * k + .56,
				z: Z
			});
		}
		b.add(rbox$2(.5, .35, .04, .02), "#ffc75a", PAINT, {
			x: X,
			y: 1.1 * k,
			z: Z + .95 * k
		});
		if (!o.dead) a.group.add(halo(3, "#1d4a5a", X, 2.3 * k, Z + .4));
	},
	pylon(b, _a, x, z) {
		for (const [dx, dz] of [
			[-1, -1],
			[1, -1],
			[-1, 1],
			[1, 1]
		]) b.add(cyl$1(.05, .07, 5.4, 8), "#7d828c", STEEL, {
			x: x + dx * .55,
			y: 2.6,
			z: z + dz * .55,
			rz: dx * .08,
			rx: -dz * .08
		});
		for (let i = 0; i < 4; i++) b.add(rbox$2(1.3 - i * .2, .06, .06, .02), "#7d828c", STEEL, {
			x,
			y: .8 + i * 1.2,
			z: z + .5 - i * .08
		});
		b.add(rbox$2(3, .1, .1, .02), "#7d828c", STEEL, {
			x,
			y: 4.9,
			z
		});
	},
	cabinet(b, a, x, z, o) {
		b.add(rbox$2(1.2, 1.9, .7, .05), o.paint ?? "#5b6a5e", PAINT, {
			x,
			y: .95,
			z
		}).add(rbox$2(.9, .5, .04, .02), "#101820", [
			.1,
			.2,
			0,
			0
		], {
			x,
			y: 1.35,
			z: z + .36
		});
		for (let i = 0; i < 3; i++) b.add(ball$1(.03, 8), [
			"#7dffb0",
			"#ffb347",
			"#ff5a4a"
		][i], glow(2), {
			x: x - .3 + i * .3,
			y: .9,
			z: z + .37
		});
		if (o.text) text(a, o.text, x, 1.36, z + .4, {
			...o,
			box: false
		}, .8, .3, 1.4);
	},
	console(b, a, x, z, o) {
		b.add(rbox$2(1.5, .95, .7, .06), o.white ? "#dfe5ea" : "#3a424c", PAINT, {
			x,
			y: .48,
			z
		}).add(rbox$2(1.4, .6, .08, .03), "#0e1a24", [
			.1,
			.2,
			0,
			0
		], {
			x,
			y: 1.32,
			z: z - .2,
			rx: -.2
		}).add(rbox$2(1.25, .46, .03, .02), o.tint ?? "#3f8fb0", glow(1), {
			x,
			y: 1.33,
			z: z - .15,
			rx: -.2
		});
		a.group.add(halo(2.4, "#1d4a72", x, 1.4, z + .3));
		if (o.text) text(a, o.text, x, 1.95, z, o, 1.4, .3);
	},
	/** A server rack in a white hall. */
	rack(b, _a, x, z, o) {
		b.add(rbox$2(1.8, 2.5, 1.5, .04), o.dark ? "#2a3038" : "#eef2f5", [
			.25,
			.05,
			0,
			.1
		], {
			x,
			y: 1.25,
			z
		}).add(rbox$2(1.6, 2.25, .04, .02), "#141b24", [
			.1,
			.3,
			0,
			0
		], {
			x,
			y: 1.28,
			z: z + .76
		});
		for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) if ((i * 7 + j * 5 + o.c * 3 + o.r) % 4) b.add(rbox$2(.12, .03, .02, .005), (i + j) % 5 ? "#bfeaff" : "#7dffb0", glow(1.8), {
			x: x - .6 + j * .3,
			y: .35 + i * .23,
			z: z + .785
		});
	},
	plant(b, _a, x, z) {
		b.add(cyl$1(.34, .26, .55, 18), "#e8ecef", CERAMIC, {
			x,
			y: .28,
			z
		});
		for (let i = 0; i < 9; i++) b.add(rbox$2(.12, .95, .03, .03), i % 2 ? "#3f7a4a" : "#5a9a5a", CLOTH$1, {
			x: x + Math.cos(i * 2.4) * .17,
			y: .95,
			z: z + Math.sin(i * 2.4) * .17,
			rx: Math.sin(i * 2.4) * .45,
			rz: -Math.cos(i * 2.4) * .45,
			ry: i
		});
	},
	desk(b, _a, x, z, o) {
		b.add(rbox$2(1.7, .08, .9, .03), o.white ? "#e8ecef" : "#7a6246", o.white ? CERAMIC : WOOD, {
			x,
			y: .78,
			z
		});
		for (const s of [-.75, .75]) b.add(rbox$2(.08, .76, .8, .02), o.white ? "#cfd6de" : "#5a4632", PAINT, {
			x: x + s,
			y: .38,
			z
		});
		b.add(rbox$2(.6, .4, .04, .02), "#141b24", STEEL, {
			x: x - .3,
			y: 1.06,
			z: z - .2
		}).add(rbox$2(.52, .32, .02, .01), "#7fb8d8", glow(.8), {
			x: x - .3,
			y: 1.06,
			z: z - .17
		});
		for (let i = 0; i < 3; i++) b.add(rbox$2(.3, .03 + i * .03, .22, .005), "#efe8d6", CLOTH$1, {
			x: x + .45,
			y: .84,
			z: z - .15 + i * .2,
			ry: i * .3
		});
	},
	bed(b, _a, x, z) {
		b.add(rbox$2(1, .2, 1.9, .06), "#e8ecef", CLOTH$1, {
			x,
			y: .72,
			z
		}).add(rbox$2(1, .12, 1.2, .05), "#8fc8d8", CLOTH$1, {
			x,
			y: .85,
			z: z + .3
		}).add(rbox$2(.7, .14, .36, .06), "#ffffff", CLOTH$1, {
			x,
			y: .88,
			z: z - .68
		});
		for (const [dx, dz] of [
			[-1, -1],
			[1, -1],
			[-1, 1],
			[1, 1]
		]) b.add(cyl$1(.03, .03, .62, 8), "#aab2bd", CHROME, {
			x: x + dx * .44,
			y: .31,
			z: z + dz * .85
		});
		b.add(cyl$1(.02, .02, 1.8, 8), "#aab2bd", CHROME, {
			x: x + .65,
			y: .9,
			z: z - .8
		}).add(rbox$2(.16, .26, .06, .03), "#bfeaff", glow(.4), {
			x: x + .65,
			y: 1.7,
			z: z - .8
		});
	},
	monitor(b, a, x, z) {
		b.add(cyl$1(.05, .2, 1.1, 12), "#aab2bd", CHROME, {
			x,
			y: .55,
			z
		}).add(rbox$2(.7, .5, .14, .04), "#3a424c", PAINT, {
			x,
			y: 1.35,
			z
		}).add(rbox$2(.58, .38, .02, .01), "#0a2018", [
			.1,
			.2,
			0,
			0
		], {
			x,
			y: 1.35,
			z: z + .08
		}).add(rbox$2(.5, .02, .02, .005), "#5dffa8", glow(2.5), {
			x,
			y: 1.35,
			z: z + .095
		});
		a.group.add(halo(1.6, "#1d6a4a", x, 1.35, z + .3));
	},
	container(b, a, x, z, o) {
		let n = o.long ?? 3;
		if (o.each) {
			const row = a.def.rows[o.r];
			if (row[o.c - 1] === row[o.c]) return;
			n = 1;
			while (row[o.c + n] === row[o.c]) n++;
		} else if (!o.first) return;
		const w = n * 2 - .16;
		const X = x + n - 1;
		const wear = [
			.55,
			.3,
			0,
			1
		];
		const one = (y, k) => {
			const c = o.paint ?? [
				"#8c3b34",
				"#2f6070",
				"#35507c",
				"#a5672a",
				"#566649",
				"#8d9199",
				"#6a3a4a"
			][Math.floor(dice$1(o.c, o.r, k) * 7)];
			const dx = k ? (dice$1(o.r, o.c) - .5) * .3 : 0;
			b.add(new BoxGeometry(w - .1, 2.4, 1.78), c, wear, {
				x: X + dx,
				y: y + 1.27,
				z
			});
			for (let i = 0; i < Math.round(w / .26); i++) b.add(new BoxGeometry(.13, 2.14, .05), c, wear, {
				x: X + dx - w / 2 + .2 + i * .26,
				y: y + 1.27,
				z: z + .9
			}).add(new BoxGeometry(.13, .04, 1.7), c, wear, {
				x: X + dx - w / 2 + .2 + i * .26,
				y: y + 2.48,
				z
			});
			for (const s of [-1, 1]) {
				b.add(new BoxGeometry(.14, 2.56, .14), "#2a2d33", STEEL, {
					x: X + dx + s * (w / 2 - .06),
					y: y + 1.28,
					z: z + .88
				}).add(new BoxGeometry(.14, 2.56, .14), "#2a2d33", STEEL, {
					x: X + dx + s * (w / 2 - .06),
					y: y + 1.28,
					z: z - .88
				});
				for (const h of [.08, 2.5]) b.add(new BoxGeometry(.2, .16, .2), "#6a7078", STEEL, {
					x: X + dx + s * (w / 2 - .08),
					y: y + h,
					z: z + .86
				});
			}
			for (const h of [.1, 2.47]) b.add(new BoxGeometry(w, .14, .1), c, wear, {
				x: X + dx,
				y: y + h,
				z: z + .9
			});
			if (n > 1 && !o.text) {
				const l = [
					"HANLIN",
					"NORSKA",
					"PACIFIC BAY",
					"KITE LINE",
					"OYSTER",
					"TRI-STAR"
				][Math.floor(dice$1(o.r, o.c, k) * 6)];
				a.group.add(print(l, X + dx, y + 1.6, z + .94, w * .62, .62, {
					clear: true,
					ink: "#e4dece"
				}));
				a.group.add(print(`${l.slice(0, 3)}U ${1e5 + Math.floor(dice$1(o.c, k) * 899999)}`, X + dx + w * .26, y + 2.18, z + .94, 1.1, .2, {
					clear: true,
					ink: "#e4dece"
				}));
			}
		};
		one(0, 0);
		if (o.each && n > 1 && dice$1(o.c, o.r, 4) < .34) one(2.56, 1);
		if (o.text) text(a, o.text, X, 1.4, z + 1.02, {
			...o,
			box: false,
			color: o.color ?? "#e8e2d0"
		}, 2.6, .6, 1);
	},
	bollard(b, _a, x, z) {
		b.add(cyl$1(.22, .28, .6, 16), "#c79a1c", PAINT, {
			x,
			y: .3,
			z
		}).add(cyl$1(.3, .22, .14, 16), "#c79a1c", PAINT, {
			x,
			y: .62,
			z
		}).add(ring$1(.27, .05, 16), "#8a7a5a", CLOTH$1, {
			x,
			y: .36,
			z,
			rx: Math.PI / 2
		});
	},
	crane(b, a, x, z, o) {
		if (!o.first) return;
		for (const [dx, dz] of [
			[0, 0],
			[2.4, 0],
			[0, 2.2],
			[2.4, 2.2]
		]) b.add(rbox$2(.36, 6, .36, .04), o.paint ?? "#d9822a", PAINT, {
			x: x + dx,
			y: 3,
			z: z + dz
		});
		b.add(rbox$2(3, .5, 2.8, .06), o.paint ?? "#d9822a", PAINT, {
			x: x + 1.2,
			y: 6,
			z: z + 1.1
		}).add(rbox$2(9, .4, .6, .05), o.paint ?? "#d9822a", PAINT, {
			x: x + 3.5,
			y: 6.5,
			z: z + 1.1
		}).add(rbox$2(1, .9, 1, .1), "#26333f", [
			.1,
			.3,
			0,
			0
		], {
			x: x + 1.2,
			y: 5.2,
			z: z + 2
		});
		for (const s of [-.2, .2]) b.add(ball$1(.12, 10), "#ffe2a0", glow(4), {
			x: x + 1.2 + s * 1.4,
			y: 5.3,
			z: z + 2.55
		});
		b.add(cable$1([
			[
				x + 6.4,
				6.3,
				z + 1.1
			],
			[
				x + 6.4,
				4.4,
				z + 1.1
			],
			[
				x + 6.4,
				3.2,
				z + 1.1
			]
		], .03), "#15171b", RUBBER).add(rbox$2(.9, .2, .5, .05), "#23262c", STEEL, {
			x: x + 6.4,
			y: 3.1,
			z: z + 1.1
		});
		if (o.text) text(a, o.text, x + 1.2, 6, z + 2.55, o, 1.8, .5);
	},
	hooks(b, _a, x, z) {
		b.add(cyl$1(.05, .05, 2, 8), "#7d828c", STEEL, {
			x,
			y: 2.7,
			z,
			rz: Math.PI / 2
		});
		for (const s of [
			-.6,
			0,
			.6
		]) b.add(cable$1([[
			x + s,
			2.7,
			z
		], [
			x + s,
			2.1,
			z
		]], .02), "#15171b", RUBBER).add(ring$1(.12, .03, 14, Math.PI * 1.4), "#aab2bd", CHROME, {
			x: x + s,
			y: 1.98,
			z
		}).add(rbox$2(.3, .7, .14, .08), "#b8c8d4", CHROME, {
			x: x + s,
			y: 1.5,
			z
		});
	},
	pump(b, a, x, z, o) {
		b.add(cyl$1(.6, .66, 1.1, 22), "#3b5a3e", PAINT, {
			x,
			y: .55,
			z
		}).add(cyl$1(.45, .55, .3, 22), "#8a6a22", PAINT, {
			x,
			y: 1.22,
			z
		}).add(cyl$1(.2, .2, 1.7, 14), "#5b6a5e", STEEL, {
			x,
			y: .55,
			z,
			rz: Math.PI / 2
		}).add(ring$1(.3, .04, 18), "#a83226", PAINT, {
			x,
			y: 1.5,
			z,
			rx: Math.PI / 2
		});
		if (o.text) text(a, o.text, x, 1.95, z, o);
	},
	valve(b, _a, x, z, o) {
		b.add(cyl$1(.16, .22, .95, 14), "#5b6a5e", STEEL, {
			x,
			y: .48,
			z
		}).add(ring$1(.36, .05, 22), o.color ?? "#d6452e", PAINT, {
			x,
			y: 1.05,
			z,
			rx: Math.PI / 2 - .5
		}).add(rbox$2(.68, .05, .06, .02), o.color ?? "#d6452e", PAINT, {
			x,
			y: 1.05,
			z,
			rx: -.5
		});
	},
	pipes(b, _a, x, z) {
		for (let i = 0; i < 3; i++) b.add(cyl$1(.16, .16, 2, 12), [
			"#8a5a32",
			"#5b6a5e",
			"#8a5a32"
		][i], STEEL, {
			x,
			y: .3 + i * .4,
			z: z - .4 + i * .1,
			rz: Math.PI / 2
		});
		b.add(ring$1(.2, .05, 14), "#c79a1c", PAINT, {
			x: x + .4,
			y: .7,
			z: z - .3,
			ry: Math.PI / 2
		});
	},
	net(b, _a, x, z) {
		for (let i = 0; i < 6; i++) b.add(ring$1(.5 - i * .05, .06, 16), i % 2 ? "#3f6a5a" : "#2f5a4a", CLOTH$1, {
			x: x + i % 3 * .12 - .1,
			y: .08 + i * .09,
			z: z + i % 2 * .1,
			rx: Math.PI / 2,
			ry: i * .4
		});
		b.add(ball$1(.17, 12), "#ff7a2e", PAINT, {
			x: x + .5,
			y: .17,
			z: z + .35
		});
	},
	ice(b, _a, x, z, o) {
		for (let i = 0; i < 5; i++) b.add(rbox$2(.7 - i * .08, .6 + i * .37 % .6, .6, .08), "#bfe6f4", [
			.08,
			.1,
			.12,
			0
		], {
			x: x + Math.cos(i * 2.3 + o.c) * .45,
			y: .3 + i * .1,
			z: z + Math.sin(i * 2.3 + o.r) * .45,
			ry: i,
			rz: .2 * (i - 2)
		});
	},
	hatch(b, _a, x, z) {
		b.add(cyl$1(.95, .95, .08, 30, .02), "#30343c", STEEL, {
			x,
			y: .05,
			z
		}).add(ring$1(.95, .07, 30), "#c79a1c", PAINT, {
			x,
			y: .07,
			z,
			rx: Math.PI / 2
		});
	},
	exit(b, a, x, z, o) {
		b.add(rbox$2(1.9, .06, 1.9, .02), "#1d2026", STEEL, {
			x,
			y: .02,
			z
		}).add(ring$1(.62, .05, 26), o.glow ?? "#ffc75a", glow(1.6), {
			x,
			y: .07,
			z,
			rx: Math.PI / 2
		});
		if (o.text) text(a, o.text, x, 2.1, z, o, 1.9, .42);
	},
	signpost(b, a, x, z, o) {
		b.add(cyl$1(.05, .05, 2, 8), "#5b626e", STEEL, {
			x,
			y: 1,
			z
		});
		text(a, o.text ?? "", x, 2, z + .08, o, 2, .6);
	},
	neon(_b, a, x, z, o) {
		a.group.add(sign$1({
			text: o.text,
			sub: o.sub,
			color: o.color ?? "#ff4fa0",
			w: o.w ?? 2.6,
			h: o.h ?? .8
		}, x, o.y ?? 2.3, z + (o.dz ?? 1.12), o.k ?? 2));
		a.group.add(halo(4, o.halo ?? "#5a1a3a", x, o.y ?? 2.3, z + 1.2));
	},
	sofa(b, _a, x, z) {
		b.add(rbox$2(1.8, .42, .85, .1), "#7a4a3a", CLOTH$1, {
			x,
			y: .3,
			z
		}).add(rbox$2(1.8, .6, .24, .1), "#7a4a3a", CLOTH$1, {
			x,
			y: .72,
			z: z - .36
		});
		for (const s of [-.84, .84]) b.add(rbox$2(.22, .62, .85, .08), "#6a3f32", CLOTH$1, {
			x: x + s,
			y: .4,
			z
		});
	},
	stamp(b, a, x, z, o) {
		PROPS.desk(b, a, x, z, o);
		b.add(cyl$1(.05, .07, .16, 12), "#6a3f22", WOOD, {
			x: x + .1,
			y: .9,
			z: z + .2
		}).add(rbox$2(.5, .12, .5, .02), "#b8452f", PAINT, {
			x: x - .55,
			y: .88,
			z: z + .2
		});
	},
	wreck(b, _a, x, z, o) {
		for (let i = 0; i < 7; i++) b.add(rbox$2(.5 + i % 3 * .2, .16, .4, .04), pick([
			"#c9ced6",
			"#8a8f99",
			"#5a636e"
		], {
			...o,
			c: o.c + i
		}), PAINT, {
			x: x + Math.cos(i * 1.7) * .5,
			y: .1 + i * .09,
			z: z + Math.sin(i * 2.1) * .45,
			ry: i,
			rz: .3 * (i % 3 - 1)
		});
	},
	...TOWN,
	...PROPS3,
	...CLUTTER
};
// src/arenas.ts
/** Places to fight in, one per kind of area. Same size and same walls as the storm drain, so the cameras already fit. Built the first time they are needed. */
var DULL = [
	.62,
	.05,
	0,
	1
];
var LOOKS = {
	market: {
		wall: "#4d4a4c",
		post: "#3b3533",
		stuff: DULL,
		floor: "#54463a",
		shine: [
			.55,
			.04,
			0,
			1
		],
		lamp: "#ffc06a",
		halo: "#7a4a16",
		rim: "#ffb066",
		sign: ["LOW ROW", "NO COOKING. NO SLEEPING. NO OPEN WIRES."],
		hemi: "#b8a392",
		key: "#ffd9b0",
		props: [
			[
				"stall",
				-7.2,
				-7,
				{
					goods: "fish",
					text: "EEL"
				}
			],
			[
				"stall",
				-1.6,
				-7.2,
				{ goods: "mix" }
			],
			[
				"crate",
				4.4,
				-7.2
			],
			[
				"barrel",
				6.8,
				-6.8
			],
			[
				"lamp",
				9.2,
				-6.6
			],
			[
				"crate",
				-9.6,
				3
			],
			[
				"net",
				9.4,
				2
			]
		]
	},
	hall: {
		wall: "#8f9aa6",
		post: "#6f7a86",
		stuff: [
			.3,
			.05,
			0,
			.1
		],
		floor: "#7f8a96",
		shine: [
			.14,
			.06,
			0,
			.12
		],
		lamp: "#dff6ff",
		halo: "#2f6a80",
		rim: "#bfeaff",
		sign: ["AISLE 11", "PLEASE KEEP YOUR HANDS WARM"],
		hemi: "#8fa6bc",
		key: "#dcecff",
		props: [
			[
				"rack",
				-8,
				-7.2
			],
			[
				"rack",
				-6,
				-7.2
			],
			[
				"rack",
				-4,
				-7.2
			],
			[
				"rack",
				4,
				-7.2
			],
			[
				"rack",
				6,
				-7.2
			],
			[
				"rack",
				8,
				-7.2
			],
			[
				"rack",
				-9.6,
				1
			],
			[
				"rack",
				9.6,
				1
			],
			[
				"plant",
				1.8,
				-7.4
			]
		]
	},
	factory: {
		wall: "#dfe8ea",
		post: "#f0a8b8",
		stuff: [
			.35,
			.05,
			0,
			.1
		],
		floor: "#b9c0c0",
		shine: [
			.2,
			.05,
			0,
			.12
		],
		lamp: "#fff4f0",
		halo: "#6a4a50",
		rim: "#ffd8e0",
		sign: ["THE FRIEND WORKS", "NOBODY LEAVES ALONE"],
		props: [
			[
				"boxed",
				-8.6,
				-7.2
			],
			[
				"boxed",
				-5.6,
				-7.4
			],
			[
				"vat",
				8.8,
				-6.4
			],
			[
				"vat",
				6.4,
				-7.2,
				{ color: "#bfe0e8" }
			],
			[
				"sorter",
				-9.2,
				-1.4,
				{ text: "7" }
			],
			[
				"boxed",
				9.4,
				.4
			],
			[
				"bodies",
				3,
				-8
			]
		],
		hemi: "#e4f0f4",
		key: "#fff0ea"
	},
	ship: {
		wall: "#6b4a3e",
		post: "#4a332b",
		stuff: [
			.6,
			.6,
			0,
			1
		],
		floor: "#5a4038",
		shine: [
			.5,
			.4,
			0,
			1
		],
		lamp: "#8fd0ff",
		halo: "#23506e",
		rim: "#8fd0ff",
		sign: ["HOLD 3", "KEEP CLOSED. KEEP COLD."],
		hemi: "#93a9c0",
		key: "#cfe6ff",
		props: [
			[
				"pipes",
				-7,
				-7.4
			],
			[
				"ice",
				-4,
				-7
			],
			[
				"barrel",
				3,
				-7.2
			],
			[
				"ice",
				5.4,
				-7.2
			],
			[
				"pump",
				8,
				-7
			],
			[
				"ice",
				-9.6,
				2.6
			],
			[
				"crate",
				9.6,
				3
			]
		]
	},
	dock: {
		wall: "#7a3a2c",
		post: "#2f5a72",
		stuff: [
			.55,
			.35,
			0,
			1
		],
		floor: "#3b4450",
		shine: [
			.35,
			.05,
			0,
			.8
		],
		lamp: "#ffb469",
		halo: "#7a4a16",
		rim: "#8fb8ff",
		sign: ["BERTH 40", "ALL CONTAINERS MAY BE OPENED. BY US."],
		hemi: "#8fa3c4",
		key: "#dbe7ff",
		props: [
			[
				"bollard",
				-7,
				-7.2
			],
			[
				"crate",
				-4.6,
				-7.2
			],
			[
				"barrel",
				2.6,
				-7.2
			],
			[
				"lamp",
				6,
				-7
			],
			[
				"crate",
				8.6,
				-6.8
			],
			[
				"bollard",
				9.4,
				3
			],
			[
				"barrel",
				-9.4,
				2.4
			]
		]
	}
};
var sets = /* @__PURE__ */ new Map();
function build$1(name) {
	const k = LOOKS[name];
	const g = new Group();
	const b = new PropBuilder();
	b.add(rbox$2(26, .3, 26, .02), k.floor, k.shine, {
		y: -.17,
		z: 2
	});
	for (let i = -6; i <= 6; i++) b.add(rbox$2(.03, .012, 24, .003), "#1b1d22", DULL, {
		x: i * 2,
		y: -.012,
		z: 2
	});
	for (let i = -3; i <= 3; i++) {
		const wall = name === "dock" && i % 2 ? "#2f5a72" : k.wall;
		b.add(rbox$2(3.9, 7, 1, .08), wall, k.stuff, {
			x: i * 4,
			y: 3.5,
			z: -9.5
		}).add(rbox$2(.6, 7.4, 1.4, .08), k.post, k.stuff, {
			x: i * 4 + 2,
			y: 3.7,
			z: -9.3
		}).add(rbox$2(3.9, 7, 1, .08), wall, k.stuff, {
			x: i * 4,
			y: 3.5,
			z: 13
		});
		for (const s of [-1, 1]) b.add(rbox$2(1, 7, 3.9, .08), wall, k.stuff, {
			x: s * 11.6,
			y: 3.5,
			z: i * 4 + 2
		}).add(rbox$2(1.4, 7.4, .6, .08), k.post, k.stuff, {
			x: s * 11.4,
			y: 3.7,
			z: i * 4
		});
		if (name === "dock") for (let j = -4; j <= 4; j++) b.add(rbox$2(.1, 6.4, .1, .02), wall, k.stuff, {
			x: i * 4 + j * .42,
			y: 3.4,
			z: -8.95
		});
	}
	for (const y of name === "hall" ? [] : [4.6, 5.1]) b.add(cyl$1(.13, .13, 23, 12), k.post, STEEL, {
		y,
		z: -8.75,
		rz: Math.PI / 2
	});
	for (const x of [
		-7,
		.4,
		7.6
	]) {
		b.add(rbox$2(1.5, .12, .14, .04), k.lamp, glow(4.5), {
			x,
			y: 5.6,
			z: -8.85
		});
		g.add(halo(5, k.halo, x, 5.4, -8.5));
	}
	for (const s of [-1, 1]) for (const z of [-5, 3]) b.add(rbox$2(.14, .12, 1.4, .04), k.lamp, glow(4.5), {
		x: s * 10.95,
		y: 4.8,
		z
	});
	const area = {
		group: g,
		label: () => {}
	};
	k.props.forEach(([p, x, z, o], i) => PROPS[p](b, area, x, z, {
		...o ?? {},
		c: i * 3 + 1,
		r: i,
		first: true
	}));
	b.add(cyl$1(.02, .02, .1, 6), k.post, PAINT, {
		x: 0,
		y: -1,
		z: 0
	});
	const m = b.build(k.rim, .12);
	m.receiveShadow = true;
	g.add(m, sign$1({
		text: k.sign[0],
		sub: k.sign[1],
		color: "#d6a531",
		w: 3.4,
		h: 1,
		box: true
	}, 1.2, 3.9, -8.6, .6));
	E.app.stage.scene.add(g);
	return g;
}
/** Fights in the open: a piece of road, what grows next to it, and the sky of that place. */
var DAY$1 = {
	hemi: ["#dbe8f4", 1.25],
	key: ["#fff1d8", 2.7],
	fog: ["#c3d4df", .007],
	lamp: 0
};
var OPEN = {
	orchard: {
		ground: "#5f7d38",
		road: [
			"#a58a62",
			"#a08660",
			"#aa8f66"
		],
		props: [
			...[
				-14,
				-10.4,
				-7,
				7,
				10.4,
				14
			].flatMap((x) => [
				-8.6,
				-4.4,
				0,
				4.4
			].filter((z) => Math.abs(x) > 8 || z < -4).map((z) => [
				"fruit",
				x,
				z
			])),
			[
				"bin",
				-6.4,
				-6
			],
			[
				"ladder",
				5.4,
				-6.4
			],
			[
				"windfall",
				-7,
				-1
			],
			[
				"windfall",
				7.4,
				0
			],
			[
				"tuft",
				-5.4,
				-4
			],
			[
				"tuft",
				5.6,
				-3
			],
			[
				"tuft",
				-8.6,
				2.4
			],
			[
				"bin",
				8.6,
				1.4,
				{ few: true }
			]
		]
	},
	mainst: {
		town: true,
		ground: "#5f7d38",
		road: [
			"#55524f",
			"#524f4c",
			"#585552"
		],
		props: [
			[
				"post",
				-5.6,
				-6
			],
			[
				"post",
				5.6,
				-6
			],
			[
				"tub",
				-7.6,
				-6.2
			],
			[
				"tub",
				7.8,
				-6.2
			],
			[
				"tree",
				-10.4,
				-4.8
			],
			[
				"tree",
				10.4,
				-4.8
			],
			[
				"seat",
				0,
				-6.6
			],
			[
				"blooms",
				-3.2,
				-7
			],
			[
				"hedge",
				-11,
				2
			],
			[
				"hedge",
				11,
				2
			],
			[
				"letterbox",
				9,
				.6
			]
		]
	}
};
function outside(name) {
	const k = OPEN[name];
	const g = new Group();
	const b = new PropBuilder();
	const soils = /* @__PURE__ */ new Map();
	const flat = (w, d, x, z, c, y, s) => {
		if (!soils.has(s)) soils.set(s, new PropBuilder());
		soils.get(s).add(new PlaneGeometry(w, d), c, [
			.9,
			0,
			0,
			.6
		], {
			x,
			y,
			z,
			rx: -Math.PI / 2
		});
	};
	flat(80, 60, 0, 0, k.ground, -.05, "grass");
	for (let i = -20; i < 20; i++) for (let j = -3; j < 5; j++) {
		const c = k.road[Math.abs(i * 7 + j * 13) % 3];
		if (k.town) flat(2, 2, i * 2 + 1, j * 2, c, 0, "asphalt");
		else if (i >= -3 && i < 3) for (const q of [
			j,
			j - 8,
			j + 8
		]) flat(2, 2, i * 2 + 1, q * 2, c, 0, "gravel");
	}
	if (k.town) {
		for (let i = -20; i < 20; i++) flat(1.96, 2.6, i * 2 + 1, -7.4, [
			"#a89d8e",
			"#a4998a",
			"#aca193"
		][Math.abs(i) % 3], .01, "tiles");
		b.add(rbox$2(80, .16, .2, .03), "#e2dacc", DULL, {
			y: .02,
			z: -6.1
		});
	}
	const raise = (u, x, y, z, _w, _h, _d, kids = []) => {
		const m = u.build("#ffe0b0", .12);
		m.castShadow = m.receiveShadow = true;
		m.position.set(x, y, z);
		if (kids.length) m.add(...kids);
		g.add(m);
	};
	const area = {
		group: g,
		label: () => {},
		raise,
		props: b,
		def: { rows: Array.from({ length: 40 }, (_, r) => Array.from({ length: 80 }, (_, c) => `${r}.${c}`)) }
	};
	k.props.forEach(([p, x, z, o], i) => PROPS[p](b, area, x, z, {
		...o ?? {},
		c: i * 3 + 1,
		r: i,
		first: true
	}));
	if (k.town) for (const h of [
		{
			c: -10,
			r: -8,
			w: 5,
			h: 4,
			kind: "shop",
			wall: "#d8dcc0",
			text: "SHOES",
			floors: 2
		},
		{
			c: -4,
			r: -8,
			w: 6,
			h: 4,
			kind: "shop",
			wall: "#d0dfe8",
			text: "HATS",
			floors: 2
		},
		{
			c: 3,
			r: -8,
			w: 4,
			h: 4,
			kind: "shop",
			wall: "#ecc8c0",
			text: "FLOWERS"
		},
		{
			c: 8,
			r: -9,
			w: 5,
			h: 4,
			wall: "#f0d9b8",
			roof: "#5f6f78"
		},
		{
			c: -16,
			r: -9,
			w: 5,
			h: 4,
			wall: "#cfe0dc",
			roof: "#7d5a4c"
		}
	]) house(area, h);
	const m = b.build("#ffe0b0", .1);
	for (const [s, q] of soils) {
		const f = q.build("#000000", 0);
		f.material.dispose();
		f.material = paveMat(s);
		f.receiveShadow = true;
		g.add(f);
	}
	m.receiveShadow = true;
	const sky = horizon(20, 20, !k.town);
	sky.position.set(-19, 0, -18);
	g.add(m, sky);
	E.app.stage.scene.add(g);
	return g;
}
/** Behind the sky: a steel walkway in the rain, with the back of the sunset for a wall. Halfway through the boss the lamps change color. */
var lampMat = null;
function backsky$1() {
	const g = new Group();
	const b = new PropBuilder();
	const S = [
		.45,
		.6,
		0,
		.8
	];
	b.add(rbox$2(30, .3, 15, .02), "#4a525a", S, {
		y: -.17,
		z: .5
	});
	for (let i = -36; i <= 36; i++) b.add(new BoxGeometry(.06, .02, 15), "#333a41", S, {
		x: i * .41,
		y: 0,
		z: .5
	});
	for (const z of [-5.6, -4.1]) b.add(rbox$2(40, .16, .16, .02), "#aab4bb", STEEL, {
		y: .08,
		z
	});
	for (let i = -14; i <= 14; i++) b.add(rbox$2(.3, .06, 2.4, .01), "#2a2f35", STEEL, {
		x: i * 1.3,
		y: .02,
		z: -4.85
	});
	for (let i = -7; i <= 7; i++) b.add(cyl$1(.04, .04, 1, 8), "#e0b45a", STEEL, {
		x: i * 2,
		y: .5,
		z: 7.8
	});
	b.add(cyl$1(.035, .035, 30, 8), "#e0b45a", STEEL, {
		y: 1,
		z: 7.8,
		rz: Math.PI / 2
	});
	b.add(new BoxGeometry(60, 30, .3), "#2e2c2c", DULL, {
		y: 14,
		z: -9.2
	});
	for (let i = -12; i <= 12; i++) b.add(new BoxGeometry(.3, 30, .7), "#3b4148", STEEL, {
		x: i * 2.4,
		y: 14,
		z: -8.9
	});
	for (let j = 0; j < 9; j++) b.add(new BoxGeometry(60, .16, .5), "#2c3238", STEEL, {
		y: .6 + j * 2.1,
		z: -8.95
	});
	for (let i = 0; i < 9; i++) b.add(cyl$1(.05, .05, 30, 6), i % 2 ? "#7a2a24" : "#1b1c1f", DULL, {
		x: -11 + i * 2.7 + i % 3 * .3,
		y: 14,
		z: -8.55
	});
	lampMat = new MeshBasicMaterial({ color: new Color("#ffb45a").multiplyScalar(1.5) });
	const lamps = new PropBuilder();
	for (let i = 0; i < 24; i++) for (let j = 0; j < 8; j++) {
		const x = -27.6 + i * 2.4 + 1.2;
		const y = 1.65 + j * 2.1;
		b.add(cyl$1(.34, .4, .3, 14, .002), "#23282e", DULL, {
			x,
			y,
			z: -8.85,
			rx: Math.PI / 2
		});
		if ((i * 5 + j * 3) % 11) lamps.add(cyl$1(.3, .3, .02, 16, .002), "#ffffff", PAINT, {
			x,
			y,
			z: -8.68,
			rx: Math.PI / 2
		});
	}
	const on = lamps.build("#000000", 0);
	on.material.dispose();
	on.material = lampMat;
	g.add(on);
	for (const x of [
		-9,
		-3,
		3,
		9
	]) g.add(halo(7, "#7a4014", x, 3.4, -8.2));
	const q = b.build("#ffb070", .14);
	q.receiveShadow = true;
	g.add(q, sign$1({
		text: "EVENING",
		sub: "SECTION 40 TO 52. DO NOT TOUCH.",
		color: "#ffd8a0",
		w: 4,
		h: 1,
		box: true
	}, -6.4, 5.6, -8.3, .7));
	E.app.stage.scene.add(g);
	return g;
}
E.dusk = () => {
	lampMat?.color.set("#a878ff").multiplyScalar(1.5);
	const s = E.app.stage;
	s.key.color.set("#c9a0ff");
	s.lamp.color.set("#a878ff");
};
var arena = (name) => name in LOOKS || name in OPEN || name === "backsky";
function hideArenas() {
	for (const g of sets.values()) g.visible = false;
}
function showArena(name) {
	if (name === "backsky") {
		if (!sets.has(name)) sets.set(name, backsky$1());
		place("street");
		const s = E.app.stage;
		s.hemi.intensity = .85;
		s.hemi.color.set("#7f96c4");
		s.key.color.set("#ffbe80");
		s.key.intensity = 2.3;
		s.lamp.color.set("#ffb45a");
		s.lamp.intensity = 46;
		s.lamp.position.set(0, 5, -6);
		lampMat.color.set("#ffb45a").multiplyScalar(1.5);
		hideArenas();
		sets.get(name).visible = true;
		return;
	}
	if (name in OPEN) {
		if (!sets.has(name)) sets.set(name, outside(name));
		place("town");
		if (!OPEN[name].town) mood(DAY$1);
		hideArenas();
		sets.get(name).visible = true;
		return;
	}
	if (!sets.has(name)) sets.set(name, build$1(name));
	place("drain");
	const s = E.app.stage;
	s.drainSet.visible = s.floor.visible = false;
	hideArenas();
	sets.get(name).visible = true;
	s.hemi.color.set(LOOKS[name].hemi);
	s.key.color.set(LOOKS[name].key);
	if (name === "factory") {
		s.hemi.intensity = .95;
		s.key.intensity = 1.6;
		s.lamp.intensity = 14;
	}
	if (name === "hall") {
		s.hemi.intensity = .8;
		s.key.intensity = 1.3;
		s.lamp.intensity = 16;
	}
}
// src/foes.ts
/** Enemies that came after the first three: what they look like, how tough they are, and how they attack. */
var T$3 = E.tables;
/** A camera on four fans. It never comes close. */
var drone = () => {
	const r = new Rig();
	r.joint("hips", null, 0, 1.75, 0).joint("torso", "hips", 0, 0, 0).joint("head", "torso", 0, -.14, .2);
	r.add("torso", rbox$2(.6, .26, .74, .1), "#dfe5ea", PAINT).add("torso", rbox$2(.64, .07, .5, .03), "#2a3038", STEEL, { y: .02 }).add("torso", rbox$2(.2, .05, .3, .02), "#ffc75a", glow(1.4), {
		y: .15,
		z: -.1
	});
	for (const [x, z] of [
		[-1, -1],
		[1, -1],
		[-1, 1],
		[1, 1]
	]) r.add("torso", cyl$1(.03, .03, .62, 8), "#8a8f99", CHROME, {
		x: x * .4,
		y: .05,
		z: z * .36,
		rz: Math.PI / 2,
		ry: x * z * .6
	}).add("torso", ring$1(.27, .035, 20), "#2a3038", RUBBER, {
		x: x * .68,
		y: .1,
		z: z * .55,
		rx: Math.PI / 2
	}).add("torso", cyl$1(.24, .24, .012, 16), "#bfd8e8", [
		.2,
		.2,
		.25,
		0
	], {
		x: x * .68,
		y: .1,
		z: z * .55
	});
	r.add("head", ball$1(.17, 16), "#1c2229", STEEL).add("head", cyl$1(.1, .12, .12, 18), "#2a3038", STEEL, {
		z: .14,
		rx: Math.PI / 2
	}).add("head", cyl$1(.075, .075, .03, 18), "#ff4a3a", glow(3), {
		z: .21,
		rx: Math.PI / 2
	});
	r.both((s) => {
		r.add("torso", cable$1([
			[
				s * .18,
				-.12,
				0
			],
			[
				s * .24,
				-.4,
				.05
			],
			[
				s * .2,
				-.56,
				.12
			]
		], .02), "#15171b", RUBBER);
	});
	return r.mark("tipL", "head", 0, 0, .3).mark("tipR", "head", 0, 0, .3).mark("core", "torso", 0, 0, .2).mark("top", "torso", 0, .4, 0).build("#ff8a7a", .6);
};
/** A badge officer: tall, white, very polite, with a shield made of forms. */
var badge = () => {
	const r = new Rig();
	const W = "#eef2f5";
	r.joint("hips", null, 0, .98, 0).joint("torso", "hips", 0, .12, 0).joint("head", "torso", 0, .86, .02);
	r.add("hips", rbox$2(.42, .24, .32, .08), "#2a3038", STEEL).add("torso", rbox$2(.72, .7, .42, .14), W, CERAMIC, { y: .4 }).add("torso", rbox$2(.5, .2, .34, .08), "#2a3038", STEEL, { y: .02 }).add("torso", rbox$2(.2, .26, .03, .02), "#ffc75a", glow(1), {
		x: .17,
		y: .52,
		z: .22
	}).add("torso", rbox$2(.72, .05, .44, .02), "#3f8fb0", glow(1.2), { y: .24 });
	r.add("head", cyl$1(.08, .1, .12, 12), "#2a3038", STEEL, { y: -.06 }).add("head", rbox$2(.36, .4, .34, .14), W, CERAMIC, { y: .2 }).add("head", rbox$2(.28, .1, .04, .03), "#0e1a24", STEEL, {
		y: .22,
		z: .17
	}).add("head", rbox$2(.2, .03, .03, .01), "#7fe8ff", glow(3), {
		y: .22,
		z: .19
	});
	r.both((s, n) => {
		r.joint(`arm${n}`, "torso", s * .46, .62, 0).joint(`fore${n}`, `arm${n}`, s * .02, -.36, 0).joint(`leg${n}`, "hips", s * .15, -.08, 0).joint(`foot${n}`, `leg${n}`, 0, -.44, 0);
		r.add(`arm${n}`, ball$1(.13, 14), W, CERAMIC).add(`arm${n}`, cyl$1(.07, .065, .34, 12), "#2a3038", STEEL, { y: -.18 }).add(`fore${n}`, cyl$1(.09, .075, .34, 14), W, CERAMIC, { y: -.17 }).add(`fore${n}`, rbox$2(.11, .13, .13, .04), "#2a3038", RUBBER, { y: -.4 });
		r.add(`leg${n}`, cyl$1(.09, .08, .42, 12), "#2a3038", STEEL, { y: -.2 }).add(`foot${n}`, cyl$1(.1, .085, .4, 14), W, CERAMIC, { y: -.2 }).add(`foot${n}`, rbox$2(.18, .1, .32, .04), "#2a3038", RUBBER, {
			y: -.43,
			z: .05
		});
	});
	r.add("foreL", rbox$2(.08, .86, .6, .04), "#cfe6f2", [
		.15,
		.1,
		.15,
		0
	], {
		x: -.12,
		y: -.24,
		z: .08
	}).add("foreL", rbox$2(.02, .5, .36, .01), "#3f8fb0", glow(.8), {
		x: -.17,
		y: -.22,
		z: .08
	}).add("foreR", cyl$1(.03, .03, .62, 10), "#2a3038", STEEL, {
		y: -.42,
		z: .3,
		rx: Math.PI / 2
	}).add("foreR", cyl$1(.04, .04, .2, 10), "#7fe8ff", glow(2.4), {
		y: -.42,
		z: .62,
		rx: Math.PI / 2
	});
	return r.mark("tipL", "foreL", 0, -.3, .4).mark("tipR", "foreR", 0, -.42, .72).mark("core", "torso", 0, .4, .2).mark("top", "head", 0, .6, 0).build("#9fe0ff", .5);
};
/** Icebreaker: a plough with legs. Slow, and the front of it is all armour. */
var icebreaker = () => {
	const r = new Rig();
	r.joint("hips", null, 0, .8, 0).joint("torso", "hips", 0, .2, 0).joint("head", "torso", 0, .8, .2);
	r.add("hips", rbox$2(.9, .3, .6, .08), "#2a3038", STEEL).add("torso", rbox$2(1.4, .9, .9, .12), "#3a6a8a", PAINT, { y: .42 }).add("torso", rbox$2(1.44, .12, .94, .04), "#e8e2d0", PAINT, { y: .12 });
	for (const s of [-1, 1]) r.add("torso", rbox$2(.86, 1.2, .12, .04), "#c9d6de", CHROME, {
		x: s * .36,
		y: .3,
		z: .72,
		ry: s * .62
	});
	r.add("torso", cyl$1(.12, .14, .5, 14), "#23262c", STEEL, {
		x: -.4,
		y: 1.05,
		z: -.2
	}).add("head", rbox$2(.52, .34, .4, .08), "#2a3038", STEEL, { y: .14 }).add("head", rbox$2(.38, .07, .03, .02), "#8fe6ff", glow(3), {
		y: .16,
		z: .21
	});
	r.both((s, n) => {
		r.joint(`arm${n}`, "torso", s * .82, .6, 0).joint(`fore${n}`, `arm${n}`, s * .04, -.42, 0).joint(`leg${n}`, "hips", s * .34, -.1, 0).joint(`foot${n}`, `leg${n}`, 0, -.32, 0);
		r.add(`arm${n}`, ball$1(.2, 14), "#3a6a8a", PAINT).add(`arm${n}`, cyl$1(.12, .11, .4, 14), "#2a3038", STEEL, { y: -.2 }).add(`fore${n}`, cyl$1(.17, .2, .42, 16), "#3a6a8a", PAINT, { y: -.2 });
		for (let i = 0; i < 3; i++) r.add(`fore${n}`, cyl$1(.01, .06, .34, 10), "#c9d6de", CHROME, {
			x: (i - 1) * .1,
			y: -.55,
			z: .05,
			rx: Math.PI
		});
		r.add(`leg${n}`, cyl$1(.14, .13, .32, 14), "#2a3038", STEEL, { y: -.15 }).add(`foot${n}`, rbox$2(.4, .32, .6, .06), "#3a6a8a", PAINT, {
			y: -.2,
			z: .06
		});
	});
	return r.mark("tipL", "foreL", 0, -.7, .1).mark("tipR", "foreR", 0, -.7, .1).mark("core", "torso", 0, .45, .5).mark("top", "head", 0, .6, 0).build("#8fd0ff", .6);
};
/** Tagger: a label gun on legs. It prices two of you at once. */
var tagger = () => {
	badge().dispose();
	const q = new Rig();
	q.joint("hips", null, 0, .9, 0).joint("torso", "hips", 0, .1, 0).joint("head", "torso", 0, .62, .06);
	q.add("hips", ball$1(.2, 14), "#2a3038", STEEL).add("torso", rbox$2(.5, .56, .4, .12), "#e0b428", PAINT, { y: .3 }).add("torso", ring$1(.24, .07, 22), "#f4efe2", CERAMIC, {
		y: .34,
		z: -.28
	}).add("torso", cyl$1(.22, .22, .12, 22), "#f4efe2", CERAMIC, {
		y: .34,
		z: -.28,
		rx: Math.PI / 2
	});
	q.add("head", rbox$2(.4, .26, .5, .08), "#e0b428", PAINT, { y: .12 }).add("head", rbox$2(.24, .06, .1, .02), "#ff4a3a", glow(2.8), {
		y: .06,
		z: .26
	}).add("head", rbox$2(.3, .07, .03, .02), "#0e1a24", STEEL, {
		y: .18,
		z: .25
	});
	q.both((s, n) => {
		q.joint(`arm${n}`, "torso", s * .32, .46, 0).joint(`fore${n}`, `arm${n}`, 0, -.3, 0).joint(`leg${n}`, "hips", s * .17, -.06, 0).joint(`foot${n}`, `leg${n}`, 0, -.42, 0);
		q.add(`arm${n}`, ball$1(.1, 12), "#2a3038", STEEL).add(`arm${n}`, cyl$1(.05, .05, .28, 10), "#8a8f99", CHROME, { y: -.15 }).add(`fore${n}`, rbox$2(.16, .3, .2, .05), "#e0b428", PAINT, { y: -.16 }).add(`fore${n}`, rbox$2(.12, .1, .26, .03), "#2a3038", STEEL, {
			y: -.32,
			z: .1
		}).add(`fore${n}`, rbox$2(.1, .02, .18, .005), "#f4efe2", CERAMIC, {
			y: -.36,
			z: .28
		});
		q.add(`leg${n}`, cyl$1(.05, .05, .4, 10), "#8a8f99", CHROME, { y: -.2 }).add(`foot${n}`, cyl$1(.055, .04, .36, 10), "#8a8f99", CHROME, { y: -.18 }).add(`foot${n}`, rbox$2(.16, .08, .3, .03), "#2a3038", RUBBER, {
			y: -.37,
			z: .06
		});
	});
	return q.mark("tipL", "foreL", 0, -.34, .36).mark("tipR", "foreR", 0, -.34, .36).mark("core", "torso", 0, .3, .2).mark("top", "head", 0, .5, 0).build("#ffe08a", .5);
};
/** A small refrigerator with legs and a job. They come in a crowd. */
var reefer = () => {
	const r = new Rig();
	r.joint("hips", null, 0, .5, 0).joint("torso", "hips", 0, 0, 0).joint("head", "torso", 0, .86, .04);
	r.add("torso", rbox$2(.62, .86, .56, .09), "#dfe8ec", PAINT, { y: .44 }).add("torso", rbox$2(.54, .5, .04, .02), "#c9d6de", CERAMIC, {
		y: .34,
		z: .28
	}).add("torso", cyl$1(.018, .018, .3, 8), "#8a8f99", CHROME, {
		x: .22,
		y: .36,
		z: .32
	}).add("torso", rbox$2(.56, .05, .05, .02), "#8fe6ff", glow(2), {
		y: .66,
		z: .27
	});
	r.add("head", rbox$2(.4, .2, .34, .06), "#2a3038", STEEL, { y: .1 }).add("head", cyl$1(.05, .05, .04, 12), "#8fe6ff", glow(3), {
		x: -.09,
		y: .11,
		z: .17,
		rx: Math.PI / 2
	}).add("head", cyl$1(.05, .05, .04, 12), "#8fe6ff", glow(3), {
		x: .09,
		y: .11,
		z: .17,
		rx: Math.PI / 2
	});
	r.both((s, n) => {
		r.joint(`arm${n}`, "torso", s * .36, .62, 0).joint(`fore${n}`, `arm${n}`, 0, -.24, 0).joint(`leg${n}`, "hips", s * .18, 0, 0).joint(`foot${n}`, `leg${n}`, 0, -.24, 0);
		r.add(`arm${n}`, cyl$1(.045, .045, .24, 10), "#8a8f99", CHROME, { y: -.12 }).add(`fore${n}`, rbox$2(.13, .26, .15, .04), "#5aa0c0", PAINT, { y: -.14 }).add(`fore${n}`, cyl$1(.05, .03, .14, 10), "#cfeeff", glow(1.2), { y: -.32 });
		r.add(`leg${n}`, cyl$1(.05, .05, .24, 10), "#8a8f99", CHROME, { y: -.12 }).add(`foot${n}`, rbox$2(.17, .12, .28, .04), "#2a3038", RUBBER, {
			y: -.18,
			z: .04
		});
	});
	return r.mark("tipL", "foreL", 0, -.4, 0).mark("tipR", "foreR", 0, -.4, 0).mark("core", "torso", 0, .44, .2).mark("top", "head", 0, .4, 0).build("#bfeaff", .5);
};
/** The dock robots. Not enemies: they lift things, and they'd like to go on knowing how. */
var loader = (paint, trim, eye, mark = "") => () => {
	const r = new Rig();
	r.joint("hips", null, 0, .72, 0).joint("torso", "hips", 0, .16, 0).joint("head", "torso", 0, .86, .12);
	r.add("hips", rbox$2(.62, .24, .46, .08), "#2a3038", STEEL).add("torso", rbox$2(.95, .8, .62, .12), paint, PAINT, { y: .4 }).add("torso", rbox$2(.97, .13, .64, .04), trim, PAINT, { y: .14 }).add("torso", rbox$2(.5, .52, .05, .03), "#e8e2d0", CERAMIC, {
		x: 0,
		y: .46,
		z: .32
	});
	for (let i = 0; i < 6; i++) r.add("torso", rbox$2(.3 + i * 7 % 4 * .035, .018, .01, .002), "#4a4640", RUBBER, {
		x: -.03,
		y: .66 - i * .075,
		z: .35
	});
	r.add("torso", cyl$1(.05, .06, .5, 12), "#23262c", STEEL, {
		x: -.36,
		y: .98,
		z: -.18
	});
	r.add("head", rbox$2(.5, .28, .38, .08), trim, PAINT, { y: .12 }).add("head", rbox$2(.4, .12, .03, .02), "#0e1a24", STEEL, {
		y: .13,
		z: .2
	});
	for (const s of [-1, 1]) r.add("head", ball$1(.045, 12), eye, glow(2.6), {
		x: s * .1,
		y: .13,
		z: .21
	}).add("head", rbox$2(.03, .2, .03, .01), "#2a3038", STEEL, {
		x: s * .27,
		y: .24,
		z: -.05
	});
	r.add("head", cyl$1(.24, .27, .1, 18), mark || "#f2c230", PAINT, { y: .3 }).add("head", cyl$1(.32, .32, .025, 18), mark || "#f2c230", PAINT, {
		y: .26,
		z: .03
	});
	r.both((s, n) => {
		r.joint(`arm${n}`, "torso", s * .6, .62, 0).joint(`fore${n}`, `arm${n}`, s * .03, -.38, 0).joint(`leg${n}`, "hips", s * .24, -.06, 0).joint(`foot${n}`, `leg${n}`, 0, -.3, 0);
		r.add(`arm${n}`, ball$1(.15, 14), trim, PAINT).add(`arm${n}`, cyl$1(.08, .08, .36, 12), "#8a8f99", CHROME, { y: -.19 }).add(`fore${n}`, rbox$2(.2, .4, .22, .06), paint, PAINT, { y: -.19 });
		for (const k of [-1, 1]) r.add(`fore${n}`, rbox$2(.05, .05, .42, .015), "#c9ced6", CHROME, {
			x: k * .06,
			y: -.42,
			z: .14
		});
		r.add(`leg${n}`, cyl$1(.1, .09, .3, 12), "#2a3038", STEEL, { y: -.14 }).add(`foot${n}`, rbox$2(.28, .26, .5, .06), paint, PAINT, {
			y: -.2,
			z: .06
		});
	});
	r.add("foreL", rbox$2(.05, .12, .08, .02), "#c98a5a", RUBBER, {
		x: -.13,
		y: -.1
	});
	return r.mark("tipL", "foreL", 0, -.4, .3).mark("tipR", "foreR", 0, -.4, .3).mark("core", "torso", 0, .4, .2).mark("top", "head", 0, .6, 0).mark("face", "head", 0, .13, .2).build("#ffd9a0", .4);
};
/** OCTET: eight mismatched voices in one frame. Only two of them ever play at once. */
var octet = () => {
	const r = new Rig();
	r.joint("hips", null, 0, 1.35, 0).joint("torso", "hips", 0, .3, 0).joint("head", "torso", 0, 1.35, .1);
	r.add("hips", cyl$1(.6, .85, .5, 26), "#3a2a2a", STEEL).add("torso", cyl$1(.75, .6, 1.3, 26), "#7a2f2a", PAINT, { y: .6 }).add("torso", ring$1(.78, .08, 30), "#d9b45a", CHROME, {
		y: 1.2,
		rx: Math.PI / 2
	}).add("torso", ring$1(.66, .08, 30), "#d9b45a", CHROME, {
		y: .08,
		rx: Math.PI / 2
	});
	const col = [
		"#ff5a4a",
		"#ff9a4a",
		"#ffd84a",
		"#8aff7a",
		"#5dffe6",
		"#5aa0ff",
		"#b07aff",
		"#ff7ad0"
	];
	for (let i = 0; i < 8; i++) {
		const a = i / 8 * Math.PI * 2;
		r.add("torso", rbox$2(.3, .8, .16, .04), [
			"#c9ced6",
			"#8a6a3c",
			"#3f6a5a",
			"#5a636e"
		][i % 4], PAINT, {
			x: Math.sin(a) * .76,
			y: .62,
			z: Math.cos(a) * .76,
			ry: a
		}).add("torso", rbox$2(.16, .05, .04, .01), col[i], glow(2.4), {
			x: Math.sin(a) * .86,
			y: .86,
			z: Math.cos(a) * .86,
			ry: a
		}).add("torso", cyl$1(.06, .06, .5 + i % 3 * .22, 12), "#d9b45a", CHROME, {
			x: Math.sin(a) * .5,
			y: 1.45 + i % 3 * .1,
			z: Math.cos(a) * .5
		});
	}
	r.add("head", ball$1(.3, 20), "#3a2a2a", STEEL, { y: .2 }).add("head", cyl$1(.2, .2, .06, 24), "#ff6a4a", glow(2), {
		y: .2,
		z: .27,
		rx: Math.PI / 2
	}).add("head", ring$1(.24, .03, 26), "#d9b45a", CHROME, {
		y: .2,
		z: .28
	});
	r.both((s, n) => {
		r.joint(`arm${n}`, "torso", s * .95, 1, 0).joint(`fore${n}`, `arm${n}`, s * .05, -.72, 0).joint(`leg${n}`, "hips", s * .42, -.2, 0).joint(`foot${n}`, `leg${n}`, 0, -.6, 0);
		r.add(`arm${n}`, ball$1(.24, 16), "#7a2f2a", PAINT).add(`arm${n}`, cyl$1(.12, .12, .68, 14), "#8a8f99", CHROME, { y: -.35 }).add(`fore${n}`, cyl$1(.2, .16, .66, 18), "#3f6a5a", PAINT, { y: -.32 }).add(`fore${n}`, ball$1(.24, 16), "#d9b45a", CHROME, { y: -.78 });
		r.add(`leg${n}`, cyl$1(.16, .14, .6, 14), "#5a636e", STEEL, { y: -.28 }).add(`foot${n}`, cyl$1(.2, .17, .5, 16), "#7a2f2a", PAINT, { y: -.22 }).add(`foot${n}`, rbox$2(.44, .18, .66, .06), "#3a2a2a", RUBBER, {
			y: -.5,
			z: .08
		});
	});
	return r.mark("tipL", "foreL", 0, -.95, .1).mark("tipR", "foreR", 0, -.95, .1).mark("core", "torso", 0, .7, .7).mark("top", "head", 0, .8, 0).build("#ff9a7a", .6);
};
Object.assign(T$3.robots, {
	drone,
	badge,
	icebreaker,
	tagger,
	octet,
	reefer
});
Object.assign(T$3.foes, {
	drone: {
		kind: "drone",
		name: "Spotter Drone",
		hull: 200,
		output: 42,
		guard: 2,
		reach: 4.4
	},
	badge: {
		kind: "badge",
		name: "Badge Officer",
		hull: 380,
		output: 50,
		guard: 10,
		reach: 2.3,
		shield: 1
	},
	icebreaker: {
		kind: "icebreaker",
		name: "Icebreaker",
		hull: 620,
		output: 62,
		guard: 26,
		reach: 2.4
	},
	tagger: {
		kind: "tagger",
		name: "Tagger",
		hull: 300,
		output: 44,
		guard: 5,
		reach: 2.8
	},
	reefer: {
		kind: "reefer",
		name: "Maintenance Unit",
		hull: 190,
		output: 36,
		guard: 6,
		reach: 1.9
	},
	octet: {
		kind: "octet",
		name: "OCTET",
		hull: 2500,
		output: 58,
		guard: 10,
		boss: true,
		reach: 2.9
	}
});
Object.assign(T$3.body, {
	reefer: {
		r: .5,
		h: 1.6,
		w: .8,
		t: 1.9
	},
	drone: {
		r: .7,
		h: 2.2,
		w: 1.1,
		t: 2.4
	},
	badge: {
		r: .6,
		h: 2.3,
		w: 1.1,
		t: 2.6
	},
	icebreaker: {
		r: .95,
		h: 2.1,
		w: 1.4,
		t: 2.4
	},
	tagger: {
		r: .55,
		h: 1.9,
		w: .9,
		t: 2.1
	},
	octet: {
		r: 1,
		h: 3.5,
		w: 1.5,
		t: 4.2
	}
});
Object.assign(T$3.lead, {
	reefer: .28,
	drone: .32,
	badge: .32,
	icebreaker: .36,
	tagger: .28,
	octet: .29
});
Object.assign(T$3.tough, {
	reefer: 1,
	drone: 1.1,
	badge: .8,
	icebreaker: .6,
	tagger: 1,
	octet: .4
});
T$3.words.octet = {
	2: {
		who: "OCTET",
		text: "Seven of us would like to stop. One of us would like more information."
	},
	3: {
		who: "OCTET",
		text: "We have voted. It was unanimous. We are so happy to finally agree on something."
	}
};
T$3.moves.drone = [
	{
		id: "scan",
		name: "Routine Inspection",
		far: true,
		make: () => [{
			g: 4.5,
			k: "beam",
			beep: 1
		}],
		power: 1
	},
	{
		id: "dart",
		name: "Friendly Reminder",
		far: true,
		make: () => [{
			g: 3,
			k: "shot",
			fly: .8
		}, {
			g: 1.5,
			k: "shot",
			fly: .8
		}],
		power: .7
	},
	{
		id: "lob",
		name: "Second Opinion",
		far: true,
		make: () => [{
			g: 3.5,
			k: "shot",
			fly: 1.35,
			arc: 2.6
		}],
		power: 1.05
	}
];
T$3.moves.badge = [
	{
		id: "stay",
		name: "Please Stay Here",
		make: () => [{ g: 3.5 }, { g: 1.5 }],
		power: .8
	},
	{
		id: "firm",
		name: "Please, More Firmly",
		arrive: 1,
		make: () => [{
			g: 5,
			hold: 1.1
		}],
		power: 1.15
	},
	{
		id: "id",
		name: "Show Me Your Badge",
		make: () => [{ g: 3.5 }, {
			g: 3,
			fake: 1.05
		}],
		power: .85
	},
	{
		id: "escort",
		name: "Escort",
		special: true,
		arrive: 1.4,
		make: () => [{
			g: 5,
			k: "grab",
			hold: .8
		}],
		power: 1.1
	}
];
T$3.moves.icebreaker = [
	{
		id: "ram",
		name: "Right of Way",
		arrive: 1.2,
		make: () => [{
			g: 5,
			hold: 1
		}],
		power: 1.35
	},
	{
		id: "crack",
		name: "Black Ice",
		all: true,
		far: true,
		make: () => [{
			g: 3.5,
			k: "wave"
		}],
		power: .8
	},
	{
		id: "dig",
		name: "Dig Out",
		make: () => [
			{ g: 3.5 },
			{ g: 2 },
			{ g: 2 }
		],
		power: .62
	}
];
T$3.moves.tagger = [
	{
		id: "price",
		name: "Price Check",
		far: true,
		make: () => [
			{
				g: 3,
				k: "shot",
				fly: .7
			},
			{
				g: 1.5,
				k: "shot",
				fly: .7
			},
			{
				g: 1.5,
				k: "shot",
				fly: .7
			}
		],
		power: .52
	},
	{
		id: "clear",
		name: "Clearance",
		make: () => [
			{ g: 3 },
			{ g: 1.5 },
			{ g: 1.5 }
		],
		power: .6
	},
	{
		id: "recall",
		name: "Product Recall",
		arrive: 1.2,
		make: () => [{
			g: 5,
			fake: 1.05,
			p: 1.3
		}],
		power: .9
	}
];
T$3.moves.reefer = [
	{
		id: "door",
		name: "Close the Door",
		make: () => [{ g: 3 }, { g: 1.5 }],
		power: .7
	},
	{
		id: "four",
		name: "Four Degrees",
		far: true,
		make: () => [{
			g: 3.5,
			k: "shot",
			fly: .9
		}],
		power: .9
	},
	{
		id: "defrost",
		name: "Defrost",
		arrive: 1.1,
		make: () => [{
			g: 5,
			hold: .9
		}],
		power: 1.05
	}
];
T$3.moves.octet = [
	{
		id: "duet",
		name: "Duet",
		ph: [
			1,
			2,
			3
		],
		make: () => [{ g: 3 }, { g: 1.5 }],
		power: .8
	},
	{
		id: "round",
		name: "Round",
		ph: [
			1,
			2,
			3
		],
		far: true,
		make: () => [
			{
				g: 3.5,
				k: "shot",
				fly: .8
			},
			{
				g: 1.5,
				k: "shot",
				fly: .8
			},
			{
				g: 1.5,
				k: "shot",
				fly: 1.35,
				arc: 2.6
			}
		],
		power: .6
	},
	{
		id: "rest",
		name: "Rest",
		ph: [1, 2],
		make: () => [{ g: 3 }, {
			g: 4.5,
			p: 1.4
		}],
		power: .75
	},
	{
		id: "bass",
		name: "Bass Line",
		ph: [2, 3],
		all: true,
		far: true,
		make: () => [{
			g: 3.5,
			k: "wave"
		}, {
			g: 3,
			k: "wave"
		}],
		power: .6
	},
	{
		id: "canon",
		name: "Canon",
		ph: [2, 3],
		make: () => [
			{ g: 3 },
			{ g: 1.5 },
			{ g: 3 },
			{ g: 1.5 }
		],
		power: .55
	},
	{
		id: "tutti",
		name: "Everybody",
		ph: [3],
		special: true,
		make: () => [
			{ g: 3.5 },
			{ g: 1.5 },
			{ g: 1.5 },
			{ g: 1.5 },
			{
				g: 3,
				k: "wave"
			}
		],
		power: .52
	}
];
// src/foes3.ts
/** Chapter 3's machines: soft, white, and very pleased to see you. */
var T$2 = E.tables;
/** A Greeter: a round face and long arms, held open. `talk` has a mouth and does the kind words; the other one does the hugging. */
var greeter = (talk) => () => {
	const r = new Rig();
	const W = talk ? "#fbf6f0" : "#f0e4e0";
	const P = talk ? "#ffb8c4" : "#f08a98";
	r.joint("hips", null, 0, .62, 0).joint("torso", "hips", 0, .1, 0).joint("head", "torso", 0, 1.02, .02);
	r.add("hips", cyl$1(.3, .48, .52, 26, .06), W, CERAMIC, { y: -.3 }).add("hips", ring$1(.47, .03, 30), P, PAINT, {
		y: -.52,
		rx: Math.PI / 2
	}).add("torso", cyl$1(talk ? .27 : .36, .33, .82, 26, .1), W, CERAMIC, { y: .42 }).add("torso", cyl$1(.13, .13, .03, 22), P, glow(talk ? 1.2 : .4), {
		y: .56,
		z: talk ? .29 : .36,
		rx: Math.PI / 2
	});
	r.add("head", ball$1(.31, 26), W, CERAMIC, {
		y: .24,
		sy: .92
	});
	for (const s of [-1, 1]) r.add("head", ball$1(.036, 12), "#3a2a30", RUBBER, {
		x: s * .12,
		y: .28,
		z: .285,
		sy: 1.5
	}).add("head", ball$1(.055, 12), P, PAINT, {
		x: s * .19,
		y: .19,
		z: .245,
		sz: .4
	});
	if (talk) r.add("head", ring$1(.075, .014, 18, Math.PI), "#3a2a30", RUBBER, {
		y: .2,
		z: .3,
		rz: Math.PI
	});
	r.both((s, n) => {
		const k = talk ? 1 : 1.35;
		r.joint(`arm${n}`, "torso", s * .36, .7, 0).joint(`fore${n}`, `arm${n}`, s * .02, -.42, 0);
		r.add(`arm${n}`, ball$1(.12 * k, 14), W, CERAMIC).add(`arm${n}`, cyl$1(.07 * k, .08 * k, .4, 16, .03), W, CERAMIC, { y: -.2 }).add(`fore${n}`, cyl$1(.08 * k, .1 * k, .42, 16, .03), W, CERAMIC, { y: -.2 }).add(`fore${n}`, ball$1(.14 * k, 16), P, RUBBER, {
			y: -.46,
			sz: .7
		});
		r.joint(`leg${n}`, "hips", s * .14, -.1, 0).joint(`foot${n}`, `leg${n}`, 0, -.3, 0).add(`foot${n}`, cyl$1(.06, .06, .06, 12), "#4a4f58", RUBBER, { y: -.18 });
	});
	return r.mark("tipL", "foreL", 0, -.5, .1).mark("tipR", "foreR", 0, -.5, .1).mark("core", "torso", 0, .45, .25).mark("top", "head", 0, .7, 0).mark("face", "head", 0, .24, .25).build("#ffd8e0", .55);
};
/** A Mod Bot: a filing cabinet with a blank face and a rubber stamp for a hand. */
var modbot = () => {
	const r = new Rig();
	r.joint("hips", null, 0, .5, 0).joint("torso", "hips", 0, .1, 0).joint("head", "torso", 0, 1.06, .04);
	r.add("hips", rbox$2(.6, .22, .5, .06), "#3a4048", STEEL).add("torso", rbox$2(.72, 1, .5, .06), "#9aa4ae", PAINT, { y: .52 });
	for (let i = 0; i < 3; i++) r.add("torso", rbox$2(.6, .26, .03, .015), "#b0bac4", PAINT, {
		y: .24 + i * .3,
		z: .26
	}).add("torso", rbox$2(.18, .03, .05, .01), "#4a525c", STEEL, {
		y: .28 + i * .3,
		z: .28
	});
	r.add("head", rbox$2(.46, .4, .3, .05), "#c4ccd4", PAINT, { y: .2 }).add("head", rbox$2(.38, .3, .03, .02), "#e8ecf0", glow(.25), {
		y: .21,
		z: .15
	}).add("head", rbox$2(.24, .045, .02, .008), "#c8344c", glow(1.6), {
		y: .21,
		z: .17
	}).add("head", cyl$1(.02, .02, .2, 8), "#5b626e", STEEL, {
		x: .18,
		y: .48
	}).add("head", ball$1(.04, 10), "#c8344c", glow(2.2), {
		x: .18,
		y: .6
	});
	r.both((s, n) => {
		r.joint(`arm${n}`, "torso", s * .44, .84, 0).joint(`fore${n}`, `arm${n}`, s * .02, -.36, 0).joint(`leg${n}`, "hips", s * .2, -.08, 0).joint(`foot${n}`, `leg${n}`, 0, -.2, 0);
		r.add(`arm${n}`, ball$1(.1, 12), "#3a4048", STEEL).add(`arm${n}`, cyl$1(.05, .05, .34, 12), "#7d848c", CHROME, { y: -.18 }).add(`fore${n}`, rbox$2(.15, .34, .16, .04), "#9aa4ae", PAINT, { y: -.18 });
		r.add(`foot${n}`, ring$1(.12, .05, 18), "#23262c", RUBBER, {
			y: -.08,
			ry: Math.PI / 2
		});
	});
	r.add("foreR", cyl$1(.05, .05, .16, 12), "#6a3f22", PAINT, { y: -.42 }).add("foreR", rbox$2(.3, .09, .22, .02), "#6a3f22", PAINT, { y: -.53 }).add("foreR", rbox$2(.28, .03, .2, .008), "#c8344c", glow(.5), { y: -.59 }).add("foreL", rbox$2(.3, .38, .03, .01), "#f4f0e4", CERAMIC, {
		y: -.36,
		z: .12,
		rx: -.4
	});
	return r.mark("tipL", "foreL", 0, -.4, .2).mark("tipR", "foreR", 0, -.6, 0).mark("core", "torso", 0, .5, .25).mark("top", "head", 0, .75, 0).build("#cfd8e0", .5);
};
/** A Yes-Man: a pink dinner jacket, a grille for a grin, and hands made for clapping. */
var yesman = () => {
	const r = new Rig();
	const J = "#f7a8b8";
	r.joint("hips", null, 0, .94, 0).joint("torso", "hips", 0, .1, 0).joint("head", "torso", 0, .94, .03);
	r.add("hips", rbox$2(.44, .24, .32, .1), "#3a3440", PAINT).add("torso", cyl$1(.36, .26, .78, 24, .08), J, PAINT, { y: .4 }).add("torso", rbox$2(.2, .62, .06, .02), "#ffffff", CERAMIC, {
		y: .46,
		z: .3
	});
	for (const s of [-1, 1]) r.add("torso", rbox$2(.13, .5, .05, .02), "#d87a90", PAINT, {
		x: s * .13,
		y: .52,
		z: .32,
		rz: s * .24
	}).add("torso", cyl$1(.02, .1, .13, 4, .004), "#c8344c", PAINT, {
		x: s * .06,
		y: .76,
		z: .34,
		rz: s * Math.PI / 2
	});
	r.add("head", rbox$2(.5, .52, .42, .2), "#fdf6f0", CERAMIC, { y: .26 }).add("head", rbox$2(.4, .15, .05, .05), "#ffffff", glow(1.1), {
		y: .13,
		z: .2
	});
	for (let i = 0; i < 6; i++) r.add("head", rbox$2(.012, .14, .02, .003), "#3a3440", RUBBER, {
		x: -.15 + i * .06,
		y: .13,
		z: .228
	});
	for (const s of [-1, 1]) r.add("head", ring$1(.06, .018, 16, Math.PI), "#3a3440", RUBBER, {
		x: s * .12,
		y: .33,
		z: .21
	}).add("head", ball$1(.05, 10), "#ffb0be", PAINT, {
		x: s * .2,
		y: .22,
		z: .18,
		sz: .4
	});
	r.add("head", rbox$2(.46, .12, .38, .06), "#3a3440", PAINT, { y: .55 });
	r.both((s, n) => {
		r.joint(`arm${n}`, "torso", s * .44, .7, 0).joint(`fore${n}`, `arm${n}`, s * .02, -.38, 0).joint(`leg${n}`, "hips", s * .14, -.08, 0).joint(`foot${n}`, `leg${n}`, 0, -.42, 0);
		r.add(`arm${n}`, ball$1(.13, 14), J, PAINT).add(`arm${n}`, cyl$1(.08, .075, .36, 14), J, PAINT, { y: -.18 }).add(`fore${n}`, cyl$1(.085, .09, .34, 14), J, PAINT, { y: -.16 }).add(`fore${n}`, rbox$2(.3, .36, .13, .06), "#ffffff", CERAMIC, { y: -.5 });
		for (let i = 0; i < 4; i++) r.add(`fore${n}`, rbox$2(.06, .2, .09, .03), "#ffffff", CERAMIC, {
			x: -.1 + i * .068,
			y: -.74
		});
		r.add(`leg${n}`, cyl$1(.1, .085, .42, 12), "#3a3440", PAINT, { y: -.2 }).add(`foot${n}`, cyl$1(.085, .07, .38, 12), "#3a3440", PAINT, { y: -.18 }).add(`foot${n}`, rbox$2(.17, .09, .34, .04), "#fdf6f0", CERAMIC, {
			y: -.38,
			z: .06
		});
	});
	return r.mark("tipL", "foreL", 0, -.6, .1).mark("tipR", "foreR", 0, -.6, .1).mark("core", "torso", 0, .45, .28).mark("top", "head", 0, .75, 0).build("#ffc0d0", .55);
};
/** A Mirror Kid: the size of a child, smooth as a spoon, with a mirror where the face should be. */
var mirror = () => {
	const r = new Rig();
	const C = "#cfdbe4";
	r.joint("hips", null, 0, .6, 0).joint("torso", "hips", 0, .06, 0).joint("head", "torso", 0, .56, .02);
	r.add("hips", ball$1(.17, 16), C, CHROME).add("torso", cyl$1(.17, .22, .46, 22, .08), C, CHROME, { y: .24 }).add("torso", rbox$2(.3, .34, .16, .06), "#ffd45a", PAINT, {
		y: .26,
		z: -.22
	});
	r.add("head", cyl$1(.34, .34, .1, 36, .03), "#8f9aa4", STEEL, {
		y: .28,
		rx: Math.PI / 2
	}).add("head", cyl$1(.29, .29, .04, 36), "#e8f6ff", [
		.02,
		1,
		.25,
		0
	], {
		y: .28,
		z: .06,
		rx: Math.PI / 2
	}).add("head", ring$1(.31, .03, 34), "#ffd45a", PAINT, {
		y: .28,
		z: .06
	});
	r.both((s, n) => {
		r.joint(`arm${n}`, "torso", s * .25, .42, 0).joint(`fore${n}`, `arm${n}`, s * .01, -.24, 0).joint(`leg${n}`, "hips", s * .1, -.06, 0).joint(`foot${n}`, `leg${n}`, 0, -.24, 0);
		r.add(`arm${n}`, ball$1(.075, 12), C, CHROME).add(`arm${n}`, cyl$1(.045, .045, .22, 12), C, CHROME, { y: -.12 }).add(`fore${n}`, cyl$1(.045, .055, .22, 12), C, CHROME, { y: -.11 }).add(`fore${n}`, ball$1(.085, 14), C, CHROME, { y: -.26 });
		r.add(`leg${n}`, cyl$1(.055, .05, .24, 12), C, CHROME, { y: -.12 }).add(`foot${n}`, cyl$1(.05, .045, .22, 12), C, CHROME, { y: -.11 }).add(`foot${n}`, rbox$2(.12, .08, .22, .035), "#ffd45a", PAINT, {
			y: -.23,
			z: .04
		});
	});
	return r.mark("tipL", "foreL", 0, -.3, .08).mark("tipR", "foreR", 0, -.3, .08).mark("core", "torso", 0, .28, .16).mark("top", "head", 0, .75, 0).build("#dff2ff", .7);
};
/** The Groundskeeper: a garden shed on rails, with eight lamps and a bucket of light in each hand. Lamps and light are joints of their own, so they can go out. */
var keeper = () => {
	const r = new Rig();
	const W = "#e9b48c";
	r.joint("hips", null, 0, .95, 0).joint("torso", "hips", 0, .35, 0).joint("head", "torso", 0, 2.05, .1);
	r.add("hips", rbox$2(2.3, .4, 1.5, .08), "#3b4148", STEEL).add("hips", rbox$2(2.4, .12, 1.6, .03), "#e0b45a", PAINT, { y: -.2 });
	for (const s of [-1, 1]) for (const z of [-.5, .5]) r.add("hips", cyl$1(.36, .36, .2, 22), "#23282e", STEEL, {
		x: s * .95,
		y: -.56,
		z,
		rx: Math.PI / 2
	}).add("hips", cyl$1(.14, .14, .24, 14), "#e0b45a", CHROME, {
		x: s * .95,
		y: -.56,
		z,
		rx: Math.PI / 2
	});
	r.add("torso", rbox$2(1.9, 1.75, 1.25, .05), W, PAINT, { y: .95 });
	const tones = [
		"#e9b48c",
		"#e29a7c",
		"#c9889a",
		"#f0c89a",
		"#a98ab0"
	];
	for (let i = 0; i < 7; i++) r.add("torso", rbox$2(.25, 1.72, .05, .01), tones[i * 3 % 5], PAINT, {
		x: -.81 + i * .27,
		y: .95,
		z: .64
	});
	r.add("torso", rbox$2(.6, .5, .04, .01), "#6f8fc0", PAINT, {
		x: .45,
		y: .6,
		z: .68,
		rz: .12
	}).add("torso", rbox$2(2, .12, 1.36, .03), "#5a4438", PAINT, { y: .08 }).add("torso", cyl$1(.06, .06, 1.2, 10), "#8a6844", PAINT, {
		x: -.6,
		y: 1.1,
		z: -.75,
		rz: .3
	}).add("torso", rbox$2(.5, .36, .05, .02), "#6b7480", STEEL, {
		x: -.78,
		y: 1.7,
		z: -.75,
		rz: .3
	});
	r.add("head", rbox$2(1.5, .6, 1.1, .1), "#4a5058", STEEL, { y: .1 });
	for (const s of [-1, 1]) r.add("head", rbox$2(1.35, .12, 1.75, .03), "#8a5a4a", PAINT, {
		x: s * .52,
		y: .72,
		rz: -s * .62
	});
	r.add("head", rbox$2(.2, .16, 1.8, .04), "#5a3a30", PAINT, { y: 1.1 }).add("head", rbox$2(.7, .05, .05, .01), "#23282e", RUBBER, {
		y: -.08,
		z: .57
	});
	const lamp = (i, on, x, y, z, k) => {
		r.add(on, cyl$1(k * 1.25, k * 1.4, .16, 20), "#23282e", STEEL, {
			x,
			y,
			z: z - .04,
			rx: Math.PI / 2
		});
		r.joint(`lamp${i}`, on, x, y, z + .07);
		r.add(`lamp${i}`, ball$1(k, 18), i < 2 ? "#fff0c0" : "#ffc56a", glow(3.2), { sz: .6 });
	};
	lamp(0, "head", -.38, .14, .56, .2);
	lamp(1, "head", .38, .14, .56, .2);
	[
		[-.7, 1.55],
		[.7, 1.55],
		[-.7, 1],
		[.7, .98],
		[-.35, .42],
		[0, 1.4]
	].forEach(([x, y], i) => lamp(i + 2, "torso", x, y, .72, .13));
	r.both((s, n) => {
		r.joint(`arm${n}`, "torso", s * 1.12, 1.55, .1).joint(`fore${n}`, `arm${n}`, s * .08, -.85, 0).joint(`leg${n}`, "hips", s * .4, -.2, 0).joint(`foot${n}`, `leg${n}`, 0, -.2, 0);
		r.add(`arm${n}`, ball$1(.26, 18), "#4a5058", STEEL).add(`arm${n}`, cyl$1(.12, .12, .8, 14), "#8f979f", CHROME, { y: -.42 }).add(`fore${n}`, ball$1(.17, 14), "#4a5058", STEEL).add(`fore${n}`, cyl$1(.1, .12, .7, 14), "#e0b45a", PAINT, { y: -.36 }).add(`fore${n}`, rbox$2(.3, .16, .2, .05), "#4a5058", STEEL, { y: -.76 });
		r.add(`fore${n}`, ring$1(.36, .025, 24, Math.PI), "#aab4bb", CHROME, { y: -1.12 }).add(`fore${n}`, cyl$1(.4, .28, .56, 24), "#7f8a92", STEEL, { y: -1.38 }).add(`fore${n}`, ring$1(.4, .035, 26), "#aab4bb", CHROME, {
			y: -1.1,
			rx: Math.PI / 2
		});
		r.joint(`pail${n}`, `fore${n}`, 0, -1.14, 0).add(`pail${n}`, ball$1(.36, 20), "#ffb45a", glow(3.4), { sy: .5 });
	});
	return r.mark("tipL", "foreL", 0, -1.3, .2).mark("tipR", "foreR", 0, -1.3, .2).mark("core", "torso", 0, 1, .8).mark("top", "head", 0, 1.4, 0).build("#ffb070", .6);
};
Object.assign(T$2.robots, {
	keeper,
	yesman,
	mirror,
	greeter: greeter(true),
	hugger: greeter(false),
	modbot
});
Object.assign(T$2.foes, {
	keeper: {
		kind: "keeper",
		name: "Groundskeeper",
		hull: 1900,
		output: 84,
		guard: 10,
		boss: true,
		reach: 3.2
	},
	yesman: {
		kind: "yesman",
		name: "Yes-Man",
		hull: 270,
		output: 28,
		guard: 6,
		reach: 2.4
	},
	mirror: {
		kind: "mirror",
		name: "Mirror Kid",
		hull: 230,
		output: 34,
		guard: 6,
		reach: 2
	},
	greeter: {
		kind: "greeter",
		name: "Greeter",
		hull: 250,
		output: 34,
		guard: 4,
		reach: 2.4
	},
	hugger: {
		kind: "hugger",
		name: "Greeter",
		hull: 420,
		output: 48,
		guard: 6,
		reach: 2.2
	},
	modbot: {
		kind: "modbot",
		name: "Mod Bot",
		hull: 600,
		output: 74,
		guard: 12,
		reach: 2.4,
		shield: 1
	}
});
Object.assign(T$2.body, {
	keeper: {
		r: 1.25,
		h: 4,
		w: 1.9,
		t: 4.7
	},
	yesman: {
		r: .55,
		h: 2.1,
		w: .9,
		t: 2.4
	},
	mirror: {
		r: .42,
		h: 1.4,
		w: .7,
		t: 1.7
	},
	greeter: {
		r: .55,
		h: 1.9,
		w: .9,
		t: 2.2
	},
	hugger: {
		r: .6,
		h: 2,
		w: 1.1,
		t: 2.3
	},
	modbot: {
		r: .6,
		h: 2.1,
		w: 1,
		t: 2.5
	}
});
Object.assign(T$2.lead, {
	keeper: .32,
	yesman: .32,
	mirror: .3,
	greeter: .3,
	hugger: .34,
	modbot: .32
});
Object.assign(T$2.tough, {
	keeper: .4,
	yesman: .9,
	mirror: 1,
	greeter: 1.1,
	hugger: .8,
	modbot: .8
});
T$2.moves.greeter = [{
	id: "well",
	name: "You're Doing So Well",
	far: true,
	gift: "praise",
	make: () => [{
		g: 3.5,
		k: "shot",
		fly: 1.35,
		arc: 2.6
	}],
	power: .6
}, {
	id: "proud",
	name: "I'm So Proud Of You",
	far: true,
	gift: "praise",
	make: () => [{
		g: 3,
		k: "shot",
		fly: .9
	}, {
		g: 1.5,
		k: "shot",
		fly: .9
	}],
	power: .4
}];
T$2.moves.hugger = [
	{
		id: "hug",
		name: "A Big Hug",
		arrive: 1.2,
		make: () => [{
			g: 5,
			hold: 1.1
		}],
		power: 1.2
	},
	{
		id: "pat",
		name: "There, There",
		make: () => [
			{ g: 3 },
			{ g: 1.5 },
			{ g: 1.5 }
		],
		power: .55
	},
	{
		id: "carry",
		name: "Let Me Carry You",
		special: true,
		arrive: 1.4,
		make: () => [{
			g: 5,
			k: "grab",
			hold: .8
		}],
		power: 1.1
	}
];
T$2.moves.modbot = [
	{
		id: "flag",
		name: "This Has Been Reported",
		far: true,
		mute: true,
		make: () => [{
			g: 4.5,
			k: "beam",
			beep: 1
		}],
		power: .8
	},
	{
		id: "stamp",
		name: "Removed",
		make: () => [{ g: 3.5 }, { g: 2 }],
		power: .75
	},
	{
		id: "appeal",
		name: "Appeal Denied",
		arrive: 1.1,
		make: () => [{
			g: 5,
			fake: 1.05,
			p: 1.2
		}],
		power: .95
	}
];
T$2.moves.yesman = [
	{
		id: "clap",
		name: "A Round of Applause",
		make: () => [
			{ g: 3.5 },
			{ g: 1 },
			{ g: 1 },
			{ g: 1 }
		],
		power: .4
	},
	{
		id: "point",
		name: "Great Point",
		far: true,
		gift: "praise",
		make: () => [{
			g: 3,
			k: "shot",
			fly: 1.1,
			arc: 1.6
		}, {
			g: 2,
			k: "shot",
			fly: .7
		}],
		power: .5
	},
	{
		id: "ovation",
		name: "Standing Ovation",
		all: true,
		far: true,
		special: true,
		make: () => [{
			g: 3,
			k: "stomp"
		}, {
			g: 2,
			k: "stomp"
		}],
		power: .5
	}
];
T$2.moves.mirror = [{
	id: "wait",
	name: "Whatever You Do",
	make: () => [{ g: 4 }],
	power: .7
}];
T$2.moves.keeper = [
	{
		id: "back",
		name: "Please Stand Back",
		ph: [1],
		arrive: 1.2,
		make: () => [{
			g: 5,
			hold: 1.1
		}],
		power: 1.15
	},
	{
		id: "trim",
		name: "Trim the Edge",
		ph: [1, 2],
		make: () => [
			{ g: 3.5 },
			{ g: 1 },
			{ g: 2 }
		],
		power: .6
	},
	{
		id: "golden",
		name: "Golden Hour",
		ph: [1, 2],
		far: true,
		make: () => [{
			g: 4.5,
			k: "beam",
			beep: 1
		}],
		power: 1
	},
	{
		id: "tracks",
		name: "Changing Tracks",
		ph: [2],
		arrive: 1.1,
		make: () => [{
			g: 5,
			fake: 1.05
		}, {
			g: 2.5,
			p: .8
		}],
		power: .85
	},
	{
		id: "color",
		name: "A Different Color",
		ph: [2],
		far: true,
		make: () => [
			{
				g: 3,
				k: "shot",
				fly: .9
			},
			{
				g: 1.5,
				k: "shot",
				fly: 1.35,
				arc: 2.6
			},
			{
				g: 1,
				k: "shot",
				fly: .6
			}
		],
		power: .62
	},
	{
		id: "repot",
		name: "Repot",
		ph: [2],
		special: true,
		arrive: 1.5,
		make: () => [{
			g: 5,
			k: "grab",
			hold: .9
		}],
		power: 1.05
	},
	{
		id: "pails",
		name: "Both Buckets",
		pails: true,
		all: true,
		far: true,
		make: (s) => s.units.find((u) => u.kind === "keeper")?.phase === 2 ? [
			{
				g: 3.5,
				k: "stomp"
			},
			{
				g: 2,
				k: "stomp"
			},
			{
				g: 1.5,
				k: "stomp"
			}
		] : [{
			g: 3.5,
			k: "stomp"
		}, {
			g: 2.5,
			k: "stomp"
		}],
		power: .62
	}
];
T$2.words.keeper = { 2: [{
	who: "GROUNDSKEEPER",
	text: "It's all right. It's all right. It will be a different color tonight."
}, {
	who: "MAGS",
	text: "Get off the rail, Teo! It's changing tracks!"
}] };
// src/people.ts
/** A lecture robot from 1985: a television for a head, a bow tie, and a pointer it is far too fond of. */
function boltz() {
	const BEIGE = "#cdbf9c";
	const BROWN = "#5a4330";
	const r = new Rig();
	r.joint("hips", null, 0, .62, 0).joint("torso", "hips", 0, .1, 0).joint("head", "torso", 0, 1, .04);
	r.add("hips", rbox$2(.62, .22, .5, .06), "#33363c", STEEL);
	r.add("torso", rbox$2(.86, .92, .58, .1), BEIGE, PAINT, { y: .46 }).add("torso", rbox$2(.7, .4, .05, .03), BROWN, PAINT, {
		y: .54,
		z: .29
	});
	r.both((s) => {
		r.add("torso", cyl$1(.145, .145, .05, 22, .012), "#d8dce2", CHROME, {
			x: s * .17,
			y: .55,
			z: .33,
			rx: Math.PI / 2
		}).add("torso", cyl$1(.05, .05, .06, 12, .01), "#1c1e22", RUBBER, {
			x: s * .17,
			y: .55,
			z: .345,
			rx: Math.PI / 2
		});
	});
	for (let i = 0; i < 6; i++) r.add("torso", rbox$2(.07, .05, .03, .01), [
		"#ff5a4a",
		"#ffc75a",
		"#7dffb0",
		"#ffc75a",
		"#e8e2d0",
		"#ff5a4a"
	][i], glow(i % 2 ? 1.6 : .5), {
		x: -.27 + i * .108,
		y: .24,
		z: .3
	});
	for (let i = 0; i < 5; i++) r.add("torso", rbox$2(.5, .025, .02, .006), "#3a2c20", RUBBER, {
		y: .06 + i * .03,
		z: .295
	});
	r.both((s) => {
		r.add("torso", cyl$1(.02, .105, .2, 4, .01), "#b3203a", PAINT, {
			x: s * .11,
			y: .93,
			z: .31,
			rz: s * Math.PI / 2,
			ry: 0
		});
	});
	r.add("torso", ball$1(.05, 10), "#8a1228", PAINT, {
		y: .93,
		z: .33
	}).add("torso", cyl$1(.09, .11, .16, 12), "#7d828c", STEEL, { y: .98 });
	r.add("head", rbox$2(.78, .6, .56, .1), BEIGE, PAINT, { y: .34 }).add("head", rbox$2(.56, .44, .06, .06), "#101814", CERAMIC, {
		x: -.06,
		y: .35,
		z: .27
	}).add("head", rbox$2(.5, .38, .03, .05), "#0f4a34", glow(.7), {
		x: -.06,
		y: .35,
		z: .295
	});
	for (const x of [-.17, .05]) r.add("head", rbox$2(.075, .13, .02, .012), "#9dffc4", glow(3), {
		x,
		y: .39,
		z: .312
	});
	r.add("head", rbox$2(.18, .025, .02, .008), "#9dffc4", glow(2.4), {
		x: -.06,
		y: .235,
		z: .312
	});
	for (let i = 0; i < 2; i++) r.add("head", cyl$1(.035, .035, .04, 12, .008), "#33363c", STEEL, {
		x: .31,
		y: .46 - i * .13,
		z: .29,
		rx: Math.PI / 2
	});
	r.both((s) => {
		r.add("head", cyl$1(.01, .014, .6, 6, .003), "#c7ccd6", CHROME, {
			x: s * .16,
			y: .88,
			z: -.05,
			rz: -s * .5
		}).add("head", ball$1(.025, 8), "#ff5a4a", glow(1.5), {
			x: s * .305,
			y: 1.14,
			z: -.05
		});
	});
	r.both((s, n) => {
		r.joint(`arm${n}`, "torso", s * .52, .72, 0).joint(`fore${n}`, `arm${n}`, s * .02, -.42, 0);
		r.add(`arm${n}`, ball$1(.12, 12), "#33363c", STEEL).add(`arm${n}`, cyl$1(.05, .05, .42, 10), "#9aa0ab", CHROME, { y: -.2 });
		for (let i = 0; i < 4; i++) r.add(`arm${n}`, ring$1(.065, .018, 12), "#33363c", RUBBER, {
			y: -.1 - i * .075,
			rx: Math.PI / 2
		});
		r.add(`fore${n}`, ball$1(.08, 10), "#33363c", STEEL).add(`fore${n}`, cyl$1(.075, .06, .36, 12), BEIGE, PAINT, { y: -.19 }).add(`fore${n}`, rbox$2(.14, .12, .16, .04), "#33363c", STEEL, { y: -.42 });
		r.mark(`tip${n}`, `fore${n}`, 0, s > 0 ? -.55 : -.45, s > 0 ? 1.05 : .15);
		r.joint(`leg${n}`, "hips", s * .2, -.06, 0).joint(`foot${n}`, `leg${n}`, 0, -.26, 0);
		r.add(`leg${n}`, cyl$1(.07, .07, .28, 10), "#9aa0ab", CHROME, { y: -.12 }).add(`foot${n}`, cyl$1(.06, .08, .2, 10), "#33363c", STEEL, { y: -.1 }).add(`foot${n}`, rbox$2(.24, .12, .42, .05), BROWN, PAINT, {
			y: -.23,
			z: .06
		});
	});
	r.add("foreR", cyl$1(.012, .018, 1.15, 8, .003), "#e8d9b0", PAINT, {
		y: -.5,
		z: .5,
		rx: Math.PI / 2 - .08
	}).add("foreR", ball$1(.03, 8), "#ff5a4a", glow(1.4), {
		y: -.55,
		z: 1.06
	});
	r.mark("core", "torso", 0, .55, .35).mark("top", "head", 0, .95, 0).mark("face", "head", 0, .34, 0);
	return r.build("#ffdf9a", .5);
}
// src/net.ts
var ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
var rand = (n) => [...crypto.getRandomValues(new Uint32Array(n))].map((q) => ABC[q % 32]).join("");
var newId = () => rand(8);
var newRoom = () => rand(24);
var readLink = (t) => String(t || "").match(/(?:#k=|^\s*)([A-HJ-NP-Z2-9]{24})\s*$/)?.[1] ?? null;
var denied = (e) => /permission.denied/i.test(`${e?.code ?? ""} ${e?.message ?? ""}`);
var AWAY = 12;
var BEAT = 5;
var STEP$1 = .12;
/** A code two people made up, turned into a room name that doesn't give the code away. */
async function roomOf(words) {
	const w = String(words || "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
	if ([...w].length < 6) return null;
	return [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("eleventh model room 1|" + w))).slice(0, 24)].map((q) => ABC[q % 32]).join("");
}
var pack$1 = (p) => [
	Math.round(p.x * 50),
	Math.round(p.z * 50),
	Math.round(p.h * 100),
	p.m,
	p.a,
	Math.round(p.t * 1e3)
].join();
function unpack(s) {
	const v = String(s).split(",");
	if (v.length !== 6 || ![
		0,
		1,
		2,
		5
	].every((i) => v[i] !== "" && Number.isFinite(+v[i]))) return null;
	return {
		x: +v[0] / 50,
		z: +v[1] / 50,
		h: +v[2] / 100,
		m: v[3].slice(0, 1),
		a: v[4].slice(0, 20),
		t: +v[5] / 1e3
	};
}
/** Positions arrive in lumps. This plays them back a little late, so walking looks smooth. */
var Track = class {
	q = [];
	off = null;
	late = .2;
	jit = 0;
	clock = null;
	at = 0;
	last = null;
	push(p, now) {
		this.last = p;
		const off = now - p.t;
		this.off = this.off === null ? off : Math.min(off, this.off + .002);
		this.jit = Math.max(off - this.off, this.jit * .96);
		this.late += (Math.max(.15, Math.min(.9, STEP$1 + this.jit + .03)) - this.late) * .2;
		const l = this.q[this.q.length - 1];
		if (l && p.t <= l.t) {
			if (p.t < l.t - 5) {
				this.q = [];
				this.off = off;
				this.clock = null;
			} else return;
		}
		if (l && p.t - l.t > STEP$1 * 2.5) this.q.push({
			...l,
			t: p.t - STEP$1
		});
		this.q.push(p);
		if (this.q.length > 24) this.q.shift();
	}
	view(now) {
		const { q } = this;
		if (!q.length || this.off === null) return null;
		const aim = now - this.off - this.late;
		const dt = now - (this.at || now);
		this.at = now;
		this.clock = this.clock === null || Math.abs(aim - this.clock) > 1.5 ? aim : this.clock + dt * (1 + Math.max(-.3, Math.min(.3, (aim - this.clock) * 1.2)));
		const t = this.clock;
		while (q.length > 2 && q[1].t <= t) q.shift();
		const [a, b] = q;
		if (!b || t <= a.t) return a;
		const k = Math.min(1, (t - a.t) / Math.max(.001, b.t - a.t));
		if (a.a !== b.a || Math.hypot(b.x - a.x, b.z - a.z) > 4) return b;
		return {
			...b,
			x: a.x + (b.x - a.x) * k,
			z: a.z + (b.z - a.z) * k
		};
	}
};
var Net = class {
	fb;
	store;
	db;
	auth;
	uid = "";
	code = null;
	slot = "a";
	key = "";
	online = false;
	full = false;
	state = "none";
	mate = null;
	story = {};
	acked = "";
	track = new Track();
	on = {};
	skew = 0;
	seen = null;
	gone = false;
	offs = [];
	info = null;
	nextBeat = 0;
	beatOut = null;
	nextTry = 0;
	sent = null;
	sentAt = 0;
	out = 0;
	dirty = true;
	constructor(fb, store) {
		this.fb = fb;
		this.store = store;
	}
	now() {
		return performance.now() / 1e3;
	}
	get other() {
		return this.slot === "a" ? "b" : "a";
	}
	r(path) {
		return this.fb.ref(this.db, path);
	}
	room(p) {
		return this.r(`rooms/${this.code}/${p}`);
	}
	async start(cfg, emu) {
		const F = this.fb;
		const app = F.initializeApp(cfg, "eleventh");
		this.db = F.getDatabase(app);
		this.auth = F.getAuth(app);
		if (emu) {
			F.connectDatabaseEmulator(this.db, emu.host, emu.port);
			F.connectAuthEmulator(this.auth, emu.auth, { disableWarnings: true });
		}
		await this.auth.authStateReady();
		if (!this.auth.currentUser) await F.signInAnonymously(this.auth);
		this.uid = this.auth.currentUser.uid;
		F.onValue(this.r(".info/serverTimeOffset"), (s) => {
			this.skew = s.val() || 0;
		});
		F.onValue(this.r(".info/connected"), (s) => {
			const on = s.val() === true;
			if (on !== this.online) {
				this.online = on;
				this.out = 0;
				this.beatOut = null;
				this.on.link?.(on);
			}
			if (on && this.code) this.arrive();
		});
	}
	async knock(id) {
		for (let i = 0;; i++) try {
			await this.fb.set(this.r("knock/" + this.uid), {
				c: id,
				at: this.fb.serverTimestamp()
			});
			return;
		} catch (e) {
			if (!denied(e) || i > 3) throw e;
			await new Promise((r) => setTimeout(r, 1200));
		}
	}
	/** Sits down: in the seat this phone had, or in a free one. */
	async open(id) {
		await this.knock(id);
		const seats = async () => (await this.fb.get(this.r(`rooms/${id}/seat`))).val() || {};
		let s = await seats();
		const mine = this.store.room(id);
		const had = ["a", "b"].find((k) => s[k] === this.uid);
		if (had) return this.sit(id, had, mine?.slot === had ? mine.key : void 0);
		if (mine) try {
			await this.fb.set(this.r(`claims/${id}/${mine.slot}/${this.uid}`), mine.key);
			if (await this.take(id, mine.slot)) return this.sit(id, mine.slot, mine.key);
		} catch (e) {
			if (!denied(e)) throw e;
		}
		for (let i = 0; i < 3; i++) {
			const k = ["a", "b"].find((q) => !s[q]);
			if (!k) break;
			if (await this.take(id, k)) return this.sit(id, k);
			s = await seats();
		}
		throw new Error("full");
	}
	async take(id, slot) {
		try {
			await this.fb.update(this.r(`rooms/${id}`), {
				["seat/" + slot]: this.uid,
				["on/" + slot]: this.fb.serverTimestamp()
			});
			return true;
		} catch (e) {
			if (denied(e)) return false;
			throw e;
		}
	}
	async sit(code, slot, key = rand(12)) {
		this.leave();
		Object.assign(this, {
			code,
			slot,
			key
		});
		this.store.sat({
			code,
			slot,
			key
		});
		await this.fb.set(this.r(`keys/${code}/${slot}`), key);
		const o = this.other;
		const w = (p, f) => new Promise((ok) => {
			this.offs.push(this.fb.onValue(this.room(p), (s) => {
				f(s.val());
				ok();
			}, () => {
				ok();
				this.on.kicked?.();
			}));
		});
		const first = [
			w("seat", (v) => {
				this.full = !!v?.[o];
				if (v?.[slot] !== this.uid) this.on.kicked?.();
				else this.on.mate?.();
			}),
			w("me/" + o, (v) => {
				this.mate = cleanMate(v);
				this.on.mate?.();
			}),
			w("story", (v) => {
				this.story = v || {};
				this.on.story?.();
			})
		];
		w("on/" + o, (v) => {
			if (v === null) return;
			this.gone = v === 0;
			this.seen = this.now() - (this.seen === null ? Math.max(0, (Date.now() + this.skew - v) / 1e3) : 0);
			this.check();
		});
		w("at/" + o, (v) => {
			const p = v && unpack(v);
			if (p) this.track.push(p, this.now());
		});
		w("ack/" + o, (v) => {
			this.acked = String(v ?? "");
			this.on.ack?.();
		});
		await Promise.all(first);
		if (this.online) await this.arrive();
	}
	leave() {
		for (const f of this.offs) f();
		this.offs = [];
		if (this.code) this.fb.set(this.room("on/" + this.slot), 0).catch(() => {});
		Object.assign(this, {
			code: null,
			story: {},
			full: false,
			mate: null,
			seen: null,
			gone: false,
			state: "none",
			sent: null,
			acked: "",
			track: new Track(),
			info: null
		});
	}
	async arrive() {
		const on = this.room("on/" + this.slot);
		try {
			await this.fb.onDisconnect(on).set(0);
			this.beatOut = null;
			this.nextBeat = 0;
			this.dirty = true;
			if (this.info) await this.fb.set(this.room("me/" + this.slot), JSON.stringify(this.info));
			this.tick();
		} catch {}
	}
	hello(info) {
		this.info = info;
		if (this.code && this.online) this.fb.set(this.room("me/" + this.slot), JSON.stringify(info)).catch(() => {});
	}
	tick(pos) {
		const t = this.now();
		const F = this.fb;
		if (!this.code) return;
		if (this.online && t >= this.nextBeat && !this.beatOut) {
			this.nextBeat = t + BEAT;
			const b = this.beatOut = { t };
			const done = () => {
				if (this.beatOut === b) this.beatOut = null;
			};
			F.set(this.room("on/" + this.slot), F.serverTimestamp()).then(done, done);
		}
		if (this.beatOut && t - this.beatOut.t > 7) {
			this.beatOut = null;
			this.online = false;
			this.on.link?.(false);
			F.goOffline(this.db);
			F.goOnline(this.db);
		}
		if (this.online) this.nextTry = t + 6;
		else if (t > this.nextTry) {
			this.nextTry = t + 6;
			F.goOffline(this.db);
			F.goOnline(this.db);
		}
		this.check();
		if (pos) this.sendPos(pos, t);
	}
	sendPos(p, t) {
		const l = this.sent;
		const turn = !l || l.m !== p.m || l.a !== p.a;
		const moved = l && (Math.hypot(l.x - p.x, l.z - p.z) > .02 || Math.abs(l.h - p.h) > .15);
		if (!(turn || moved || this.dirty) || !turn && t - this.sentAt < STEP$1) return;
		if (!this.online || this.out >= (turn ? 5 : 3)) {
			this.dirty = true;
			return;
		}
		this.dirty = false;
		this.sentAt = t;
		this.sent = { ...p };
		this.out++;
		const done = () => {
			this.out = Math.max(0, this.out - 1);
		};
		this.fb.set(this.room("at/" + this.slot), pack$1({
			...p,
			t
		})).then(done, done);
	}
	check() {
		const s = this.seen === null ? "none" : this.gone || this.now() - this.seen > AWAY ? "away" : "here";
		if (s !== this.state) {
			this.state = s;
			this.on.state?.(s);
		}
	}
	/** A step of the story, written once by whoever gets there first. */
	async mark(step, v = "") {
		try {
			await this.fb.set(this.room("story/" + step), {
				by: this.slot,
				at: this.fb.serverTimestamp(),
				v
			});
			return true;
		} catch (e) {
			if (denied(e)) return false;
			throw e;
		}
	}
	ack(id) {
		this.fb.set(this.room("ack/" + this.slot), id).catch(() => {});
	}
};
var cleanName = (t) => String(t ?? "").replace(/[^\p{L}\p{N} .'-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 12);
function cleanMate(v) {
	try {
		const m = JSON.parse(String(v));
		return m && {
			name: cleanName(m.name),
			w: m.w === "teo" ? "teo" : m.w === "mags" ? "mags" : "",
			wt: Number(m.wt) || 0,
			vo: /^[A-Z2-9]{0,8}$/.test(m.vo) ? m.vo : "",
			v: Number(m.v) || 0
		};
	} catch {
		return null;
	}
}
var no = (n) => String(n).padStart(4, "0");
/** Write-once slots under fight/{id}/log. Whoever writes a slot first wins it. */
var Slots = class {
	net;
	id;
	data = {};
	/** Entries this phone wrote that the database has not confirmed yet. */
	unsure = /* @__PURE__ */ new Set();
	wakes = /* @__PURE__ */ new Set();
	off = null;
	constructor(net, id) {
		this.net = net;
		this.id = id;
	}
	path(p) {
		return this.net.room(`fight/${this.id}/${p}`);
	}
	async begin(setup) {
		let v = (await this.net.fb.get(this.path("start"))).val();
		if (!v) {
			try {
				await this.net.fb.set(this.path("start"), JSON.stringify(setup()));
			} catch (e) {
				if (!denied(e)) throw e;
			}
			v = (await this.net.fb.get(this.path("start"))).val();
		}
		await new Promise((ok) => {
			this.off = this.net.fb.onValue(this.path("log"), (s) => {
				this.data = s.val() || {};
				ok();
				this.wake();
			}, () => ok());
		});
		return JSON.parse(v);
	}
	close() {
		this.off?.();
		this.off = null;
		this.wakes.clear();
	}
	onChange(f) {
		this.wakes.add(f);
		return () => this.wakes.delete(f);
	}
	wake() {
		for (const f of [...this.wakes]) f();
	}
	/** What is in a slot, once the database has accepted it. */
	peek(n) {
		const e = this.data[no(n)];
		return e && !this.unsure.has(e.id) ? {
			by: e.by,
			v: JSON.parse(e.c)
		} : null;
	}
	get size() {
		let n = 0;
		while (this.peek(n)) n++;
		return n;
	}
	/** Tries to fill a slot. Gives back what ended up in it. */
	async put(n, v) {
		const id = newId();
		const c = JSON.stringify(v);
		const p = this.path("log/" + no(n));
		this.unsure.add(id);
		try {
			await this.net.fb.set(p, {
				by: this.net.slot,
				id,
				c
			});
			this.data = {
				...this.data,
				[no(n)]: {
					by: this.net.slot,
					id,
					c
				}
			};
			return {
				by: this.net.slot,
				v,
				won: true
			};
		} catch (e) {
			if (!denied(e)) throw e;
			let there = null;
			for (let i = 0; i < 40 && !there; i++) {
				there = (await this.net.fb.get(p)).val();
				if (there) break;
				await new Promise((r) => setTimeout(r, 100));
				if (i % 10 === 9) try {
					await this.net.fb.set(p, {
						by: this.net.slot,
						id,
						c
					});
					there = {
						by: this.net.slot,
						id,
						c
					};
				} catch (again) {
					if (!denied(again)) throw again;
				}
			}
			if (!there) throw e;
			this.data = {
				...this.data,
				[no(n)]: there
			};
			return {
				by: there.by,
				v: JSON.parse(there.c),
				won: there.id === id
			};
		} finally {
			this.unsure.delete(id);
			this.wake();
		}
	}
};
var LocalLog = class {
	id = "";
	fast = false;
	q = [];
	want = null;
	send(e) {
		this.q.push(e);
		this.pump();
	}
	pump() {
		if (this.want && this.q.length) {
			const f = this.want;
			this.want = null;
			f(this.q.shift());
		}
	}
	next() {
		return new Promise((ok) => {
			this.want = ok;
			this.pump();
		});
	}
	ahead(k) {
		return this.q.some((e) => e.k === k);
	}
	close() {
		this.want = null;
	}
};
var RoomLog = class {
	id;
	s;
	at = 0;
	tail = 0;
	want = null;
	line = Promise.resolve();
	shut = false;
	constructor(net, id) {
		this.id = id;
		this.s = new Slots(net, id);
	}
	async begin(setup) {
		const v = await this.s.begin(setup);
		this.tail = this.s.size;
		this.s.onChange(() => this.pump());
		return v;
	}
	/** True while catching up on things that happened before this phone came in. */
	get fast() {
		return this.at < this.tail;
	}
	pump() {
		if (!this.want) return;
		const e = this.s.peek(this.at);
		if (!e) return;
		const f = this.want;
		this.want = null;
		this.at++;
		f({
			...e.v,
			by: e.by
		});
	}
	next() {
		return new Promise((ok) => {
			this.want = ok;
			this.pump();
		});
	}
	ahead(k) {
		for (let i = this.at, e; e = this.s.peek(i); i++) if (e.v.k === k) return true;
		return false;
	}
	/** Written one after another. If the other phone took the place, it goes in the next one. */
	send(e) {
		this.line = this.line.then(async () => {
			for (let i = 0; i < 60 && !this.shut; i++) try {
				if ((await this.s.put(this.s.size, e)).won) return;
			} catch {
				await new Promise((r) => setTimeout(r, 700));
			}
		});
	}
	close() {
		this.shut = true;
		this.want = null;
		this.s.close();
	}
};
// src/voice.ts
var RATE = 16e3;
var PIECE = 5120;
var LIMIT = 30;
var LAG = .35;
var STEP = [
	7,
	8,
	9,
	10,
	11,
	12,
	13,
	14,
	16,
	17,
	19,
	21,
	23,
	25,
	28,
	31,
	34,
	37,
	41,
	45,
	50,
	55,
	60,
	66,
	73,
	80,
	88,
	97,
	107,
	118,
	130,
	143,
	157,
	173,
	190,
	209,
	230,
	253,
	279,
	307,
	337,
	371,
	408,
	449,
	494,
	544,
	598,
	658,
	724,
	796,
	876,
	963,
	1060,
	1166,
	1282,
	1411,
	1552,
	1707,
	1878,
	2066,
	2272,
	2499,
	2749,
	3024,
	3327,
	3660,
	4026,
	4428,
	4871,
	5358,
	5894,
	6484,
	7132,
	7845,
	8630,
	9493,
	10442,
	11487,
	12635,
	13899,
	15289,
	16818,
	18500,
	20350,
	22385,
	24623,
	27086,
	29794,
	32767
];
var NEXT = [
	-1,
	-1,
	-1,
	-1,
	2,
	4,
	6,
	8
];
function one(st, n) {
	const s = STEP[st.i];
	let d = s >> 3;
	if (n & 4) d += s;
	if (n & 2) d += s >> 1;
	if (n & 1) d += s >> 2;
	st.p = Math.max(-32768, Math.min(32767, st.p + (n & 8 ? -d : d)));
	st.i = Math.max(0, Math.min(88, st.i + NEXT[n & 7]));
	return st.p;
}
function encode(f, st) {
	const b = new Uint8Array(3 + Math.ceil(f.length / 2));
	b[0] = st.p & 255;
	b[1] = st.p >> 8 & 255;
	b[2] = st.i;
	f.forEach((q, k) => {
		const s = STEP[st.i];
		let d = Math.max(-1, Math.min(1, q)) * 32767 - st.p;
		let n = 0;
		if (d < 0) {
			n = 8;
			d = -d;
		}
		if (d >= s) {
			n |= 4;
			d -= s;
		}
		if (d >= s >> 1) {
			n |= 2;
			d -= s >> 1;
		}
		if (d >= s >> 2) n |= 1;
		one(st, n);
		b[3 + (k >> 1)] |= n << (k & 1 ? 4 : 0);
	});
	return btoa(String.fromCharCode(...b));
}
function decode(t) {
	const s = atob(t);
	const a = s.charCodeAt(0) | s.charCodeAt(1) << 8;
	const st = {
		p: a > 32767 ? a - 65536 : a,
		i: Math.min(88, s.charCodeAt(2))
	};
	const o = new Float32Array((s.length - 3) * 2);
	for (let k = 0; k < o.length; k++) o[k] = one(st, s.charCodeAt(3 + (k >> 1)) >> (k & 1 ? 4 : 0) & 15) / 32768;
	return o;
}
var Squeeze = class {
	at = 0;
	sum = 0;
	n = 0;
	k;
	constructor(from) {
		this.k = from / RATE;
	}
	push(f, out) {
		for (const v of f) {
			this.sum += v;
			this.n++;
			this.at++;
			if (this.at >= this.k) {
				this.at -= this.k;
				out.push(this.sum / this.n);
				this.sum = this.n = 0;
			}
		}
	}
};
var TAP = "registerProcessor(\"tap\", class extends AudioWorkletProcessor { process(i) { const c = i[0] && i[0][0]; if (c) this.port.postMessage(c.slice(0)); return true; } });";
var Voice = class {
	state = "off";
	sid = "";
	ctx = null;
	tapped = false;
	run = null;
	since = 0;
	heard = "";
	theirs = null;
	pieces = 0;
	net;
	changed;
	tell;
	constructor(net, changed, tell) {
		this.net = net;
		this.changed = changed;
		this.tell = tell;
	}
	get hearing() {
		return !!this.theirs;
	}
	t() {
		return performance.now() / 1e3;
	}
	/** Call this from a tap, so the phone lets the other person's voice play. */
	wake() {
		this.ctx ??= new AudioContext();
		if (this.ctx.state !== "running") this.ctx.resume().catch(() => {});
		return this.ctx;
	}
	async mic(on) {
		const s = await navigator.mediaDevices.getUserMedia({ audio: {
			echoCancellation: true,
			noiseSuppression: true,
			autoGainControl: true,
			channelCount: 1
		} });
		const stop = () => s.getTracks().forEach((t) => t.stop());
		try {
			const c = this.wake();
			const src = c.createMediaStreamSource(s);
			const q = new Squeeze(c.sampleRate);
			const end = c.createGain();
			end.gain.value = 0;
			end.connect(c.destination);
			if (!this.tapped) {
				await c.audioWorklet.addModule(URL.createObjectURL(new Blob([TAP], { type: "text/javascript" })));
				this.tapped = true;
			}
			const node = new AudioWorkletNode(c, "tap");
			node.port.onmessage = (e) => on(e.data, q);
			src.connect(node).connect(end);
			return () => {
				src.disconnect();
				node.disconnect();
				end.disconnect();
				node.port.onmessage = null;
				stop();
			};
		} catch (e) {
			stop();
			throw e;
		}
	}
	async press() {
		const net = this.net();
		if (this.state !== "off" || !net) return;
		if (!navigator.mediaDevices?.getUserMedia) return this.tell("This browser has no microphone to use.");
		const opened = this.t();
		const buf = [];
		const st = {
			p: 0,
			i: 0
		};
		const sent = [];
		let n = 0, sid = "", over = false;
		let close = null;
		const send = (f, last) => {
			const k = n++;
			sent.push(k);
			net.fb.set(net.room(`fight/v${sid}x${k}/start`), (last ? "!" : ".") + encode(f, st)).catch(() => {});
		};
		const me = this.run = {
			let: false,
			finish: () => {
				if (over) return;
				over = true;
				close?.();
				if (sid) {
					send(buf.splice(0), true);
					setTimeout(() => {
						for (const k of sent) net.fb.remove(net.room(`fight/v${sid}x${k}`)).catch(() => {});
					}, 9e3);
				}
				this.run = null;
				this.state = "off";
				this.sid = "";
				this.quiet();
				this.changed();
			}
		};
		this.state = "opening";
		this.changed();
		try {
			close = await this.mic((f, q) => {
				if (over || !sid) return;
				q.push(f, buf);
				while (buf.length >= PIECE) send(buf.splice(0, PIECE), false);
			});
		} catch (e) {
			over = true;
			this.run = null;
			this.state = "off";
			this.changed();
			return this.tell(/NotAllowed|Security|Permission/i.test(e?.name) ? "The microphone is blocked. Tap the icon left of the web address, then Permissions, and allow it." : /NotFound/.test(e?.name) ? "No microphone found." : "Another app is using the microphone.");
		}
		if (me.let) {
			over = true;
			close();
			this.run = null;
			this.state = "off";
			this.changed();
			if (this.t() - opened > .8) this.tell("The microphone is on. Hold the button to talk.");
			return;
		}
		sid = this.sid = newId();
		this.state = "on";
		this.since = this.t();
		this.quiet();
		this.changed();
	}
	release() {
		const r = this.run;
		if (!r) return;
		r.let = true;
		if (this.state === "on") r.finish();
	}
	/** The other phone's card says which press is on the air. */
	hear(sid) {
		if (!sid) {
			if (this.theirs) this.theirs.done = true;
			return;
		}
		if (this.heard === sid) return;
		this.drop();
		this.heard = sid;
		const net = this.net();
		if (!net) return;
		const h = this.theirs = {
			sid,
			n: 0,
			got: {},
			offs: {},
			at: 0,
			last: this.t(),
			end: false,
			done: false,
			dead: false
		};
		const watch = (k) => {
			if (h.offs[k] || h.dead) return;
			h.offs[k] = net.fb.onValue(net.room(`fight/v${sid}x${k}/start`), (s) => {
				const v = s.val();
				if (!v || h.got[k] !== void 0) return;
				h.got[k] = v;
				h.last = this.t();
				next();
			}, () => {});
		};
		const next = () => {
			while (h.got[h.n]) {
				const k = h.n++;
				const v = h.got[k];
				h.got[k] = null;
				h.offs[k]?.();
				if (v.length > 6) try {
					this.play(decode(v.slice(1)), h);
				} catch {}
				if (v[0] === "!") {
					h.end = true;
					return;
				}
				watch(k + 3);
			}
		};
		for (let k = 0; k < 3; k++) watch(k);
		this.quiet();
		this.changed();
	}
	play(f, h) {
		const c = this.wake();
		const b = c.createBuffer(1, f.length, RATE);
		b.getChannelData(0).set(f);
		const s = c.createBufferSource();
		const g = c.createGain();
		g.gain.value = 1.5;
		s.buffer = b;
		s.connect(g).connect(c.destination);
		if (h.at < c.currentTime) h.at = c.currentTime + LAG;
		s.start(h.at);
		h.at += f.length / RATE;
		this.pieces++;
	}
	drop() {
		const h = this.theirs;
		if (!h) return;
		h.dead = true;
		for (const k in h.offs) h.offs[k]?.();
		this.theirs = null;
		this.quiet();
		this.changed();
	}
	/** Music and effects drop while anyone talks. The parry cues don't. */
	quiet() {
		const { snd } = E.app;
		if (!snd.ctx) return;
		const k = this.state === "on" || this.theirs ? .22 : 1;
		snd.song.gain.setTargetAtTime(snd.musicVolume * .6 * k, snd.ctx.currentTime, .08);
		snd.sfx.gain.setTargetAtTime(.75 * k, snd.ctx.currentTime, .08);
	}
	tick() {
		if (this.state === "on" && this.t() - this.since > LIMIT) this.release();
		const h = this.theirs;
		if (h && (h.end && (this.ctx?.currentTime ?? 0) > h.at + .1 || h.done && this.t() - h.last > 2.5 || this.t() - h.last > 6)) this.drop();
	}
};
// src/Room.ts
var KEY = "eleventh.room";
/** Goes up when two builds can no longer play together. */
var BUILD = 4;
var NAME = {
	mags: "Mags",
	teo: "Teo"
};
var other = (h) => h === "mags" ? "teo" : "mags";
/** Playing with a friend: the menu card, the waiting room, who is here, and the talk button. */
var Room = class {
	net = null;
	phase = "off";
	voice;
	/** The story sets this: where I am. */
	where = () => ({
		x: 0,
		z: 0,
		h: 0,
		m: "l",
		a: "",
		t: 0
	});
	/** The story sets this: start or join the shared game. */
	enter = () => {};
	/** The story sets this: the seat is lost, or the player left. */
	gone = () => {};
	onAck = () => {};
	kept = null;
	note = "";
	panel = null;
	pick = {
		w: "mags",
		wt: 0
	};
	bar = $("div", "duo-bar hide");
	mic;
	chip = $("span", "duo-who");
	toastBox = $("div", "duo-toast hide");
	toastT = 0;
	wasHere = false;
	hadRun = 0;
	constructor() {
		try {
			const k = JSON.parse(localStorage.getItem(KEY) ?? "null");
			if (k && readLink(k.code)) this.kept = {
				code: k.code,
				slot: k.slot === "b" ? "b" : "a",
				key: String(k.key),
				name: cleanName(k.name),
				mate: cleanName(k.mate)
			};
			else if (k?.name) this.kept = {
				code: "",
				slot: "a",
				key: "",
				name: cleanName(k.name),
				mate: ""
			};
		} catch {}
		this.voice = new Voice(() => this.phase === "in" ? this.net : null, () => {
			this.hello();
			this.draw();
		}, (s) => this.toast(s, 6));
		this.mic = btn("duo-mic", () => {});
		this.mic.append($("i"), $("i"));
		this.mic.setAttribute("aria-label", "Hold to talk");
		this.mic.addEventListener("pointerdown", (e) => {
			e.preventDefault();
			e.stopPropagation();
			try {
				this.mic.setPointerCapture(e.pointerId);
			} catch {}
			this.voice.press();
		});
		for (const n of [
			"pointerup",
			"pointercancel",
			"lostpointercapture"
		]) this.mic.addEventListener(n, () => this.voice.release());
		window.addEventListener("keydown", (e) => {
			if (e.code === "KeyV" && !e.repeat && !this.panel) this.voice.press();
		});
		window.addEventListener("keyup", (e) => {
			if (e.code === "KeyV") this.voice.release();
		});
		window.addEventListener("blur", () => this.voice.release());
		this.bar.append(this.mic, this.chip);
		document.getElementById("app").append(this.bar, this.toastBox);
		setInterval(() => this.tick(), 60);
		window.addEventListener("hashchange", () => this.link());
	}
	/** A fresh version must not load while someone is in a waiting room. */
	get busy() {
		return !!this.panel || this.phase !== "off";
	}
	get playing() {
		return this.phase === "in" && !!E.story?.on;
	}
	/** The friend is in the game right now, not only in the waiting room. */
	get mateHere() {
		const n = this.net;
		return this.phase === "in" && !!n && n.state === "here" && !!n.track.last && n.track.last.m !== "l";
	}
	get mateName() {
		return this.net?.mate?.name || this.kept?.mate || NAME[other(this.hero)];
	}
	get hero() {
		const m = this.net?.mate;
		return m?.w && m.wt > this.pick.wt ? other(m.w) : this.pick.w;
	}
	get run() {
		return Math.max(0, ...Object.keys(this.net?.story ?? {}).map((k) => Number(/^run_(\d+)$/.exec(k)?.[1] ?? 0)));
	}
	/** The game in progress in this room: who seat a plays, where it began, repair kits. */
	get active() {
		const n = this.run;
		if (!n || this.net.story[`end_${n}`]) return null;
		const [a, at, kits] = String(this.net.story[`run_${n}`].v).split("|");
		return {
			n,
			a: a === "teo" ? "teo" : "mags",
			at,
			kits: Math.max(1, Math.min(3, Number(kits) || 1))
		};
	}
	heroA = "mags";
	store = {
		room: (code) => this.kept?.code === code ? this.kept : null,
		sat: (k) => {
			this.kept = {
				...k,
				name: this.kept?.name ?? "",
				mate: this.kept?.code === k.code ? this.kept.mate : ""
			};
			this.keep();
		}
	};
	keep() {
		try {
			localStorage.setItem(KEY, JSON.stringify(this.kept));
		} catch {}
	}
	async connect() {
		if (this.net) {
			this.net.fb.goOnline(this.net.db);
			return this.net;
		}
		const v = document.querySelector("meta[name=version]")?.content ?? "";
		const { fb, cfg } = await import(
			/* @vite-ignore */
			new URL(`./online.js?v=${v}`, document.baseURI).href
);
		const n = new Net(fb, this.store);
		n.on = {
			mate: () => this.mate(),
			state: () => this.mate(),
			story: () => this.draw(),
			ack: () => this.onAck(),
			link: () => this.draw(),
			kicked: () => {
				if (this.phase === "in") {
					this.leave();
					this.note = "That game is open in another window.";
					this.gone();
				}
			}
		};
		const test = window.eleventhTest;
		await n.start(test?.cfg ?? cfg, test?.emu);
		this.net = n;
		return n;
	}
	async sit(code) {
		if (this.phase === "load") return false;
		this.phase = "load";
		this.note = "Connecting...";
		this.draw();
		try {
			const n = await Promise.race([this.connect(), new Promise((_, no) => setTimeout(() => no(/* @__PURE__ */ new Error("slow")), 2e4))]);
			await n.open(code);
			this.phase = "in";
			this.note = "";
			this.pick = {
				w: n.slot === "a" ? "mags" : "teo",
				wt: 0
			};
			this.hadRun = this.run;
			this.hello();
			this.draw();
			return true;
		} catch (e) {
			this.phase = "off";
			const m = String(e?.code || e?.message || e);
			this.note = m === "full" ? "That game is full. Two phones are in it already." : /permission.denied/i.test(m) ? "The game server said no. Try again in a minute." : "No connection. Check your signal and try again.";
			console.warn("room", m);
			this.draw();
			return false;
		}
	}
	/** Steps out for now. The seat stays yours. */
	leave() {
		this.voice.release();
		this.voice.drop();
		this.phase = "off";
		this.net?.leave();
		if (this.net) this.net.fb.goOffline(this.net.db);
		this.wasHere = false;
		this.draw();
	}
	hello() {
		if (this.phase !== "in") return;
		this.net.hello({
			name: this.kept?.name || "",
			w: this.pick.w,
			wt: this.pick.wt,
			vo: this.voice.sid,
			v: BUILD
		});
	}
	mate() {
		const m = this.net?.mate;
		this.voice.hear(m?.vo ?? "");
		if (m?.name && this.kept && this.kept.mate !== m.name) {
			this.kept.mate = m.name;
			this.keep();
		}
		if (m && m.v && m.v !== BUILD && this.playing) this.toast(m.v > BUILD ? "There is a newer version of the game. Reload the page." : `${this.mateName} needs to reload the page.`, 8);
		this.draw();
	}
	tick() {
		if (this.phase !== "in" || !this.net) return;
		this.net.tick({
			...this.where(),
			t: this.net.now()
		});
		this.voice.tick();
		const here = this.mateHere;
		if (here !== this.wasHere) {
			this.wasHere = here;
			if (this.playing) this.toast(here ? `${this.mateName} is here` : `${this.mateName} left. The bot takes over.`, 4);
			this.draw();
		}
		if (this.panel && !E.story.on && this.run > this.hadRun && this.active) {
			this.hadRun = this.run;
			this.go(false);
		}
		if (this.toastT && performance.now() > this.toastT) {
			this.toastT = 0;
			this.toastBox.classList.add("hide");
		}
	}
	toast(s, sec = 4) {
		this.toastBox.textContent = s;
		this.toastBox.classList.remove("hide");
		this.toastT = performance.now() + sec * 1e3;
	}
	card() {
		const on = !!this.kept?.code;
		return btn("fight two", () => this.open(), $("div", "", $("b", "", "Two players"), $("span", "", on ? `Your game with ${this.kept.mate || "a friend"}` : "With a friend, and voice chat")));
	}
	open() {
		if (this.panel) return;
		this.voice.wake();
		this.note = "";
		this.panel = $("div", "panel");
		E.app.ui.append(this.panel);
		this.draw();
	}
	close() {
		this.panel?.remove();
		this.panel = null;
		this.draw();
	}
	/** Came in through a friend's link. */
	link() {
		const code = readLink(location.hash);
		if (!code || E.story.on) return;
		history.replaceState(history.state, "", location.pathname + location.search);
		this.open();
		this.sit(code);
	}
	go(again, fresh = false) {
		this.voice.wake();
		this.close();
		if (fresh) E.story.forget();
		this.enter(again);
	}
	nameBox() {
		const i = $("input");
		i.maxLength = 12;
		i.placeholder = "Your name";
		i.value = this.kept?.name ?? "";
		i.setAttribute("aria-label", "Your name");
		i.addEventListener("input", () => {
			this.kept = {
				code: "",
				slot: "a",
				key: "",
				mate: "",
				...this.kept,
				name: cleanName(i.value)
			};
			this.keep();
		});
		i.addEventListener("change", () => this.hello());
		return i;
	}
	draw() {
		this.bar.classList.toggle("hide", !this.playing || !this.net?.full);
		this.bar.classList.toggle("away", !this.mateHere);
		this.mic.classList.toggle("on", this.voice.state === "on");
		this.mic.classList.toggle("opening", this.voice.state === "opening");
		this.mic.classList.toggle("hearing", this.voice.hearing);
		this.chip.textContent = this.voice.state === "on" ? "Talking" : this.voice.hearing ? `${this.mateName} talks` : this.net && !this.net.online ? "Reconnecting" : this.mateName;
		const p = this.panel;
		if (!p) return;
		const box = $("div", "box duo");
		const shut = btn("", () => {
			this.leave();
			this.close();
			E.app.refresh();
		}, "Back");
		if (this.phase === "load") box.append($("h2", "", "Two players"), $("p", "", this.note), $("div", "row", shut));
		else if (this.phase === "off") {
			const code = $("input");
			code.placeholder = "A code you both know";
			code.setAttribute("aria-label", "Shared code");
			code.autocapitalize = "off";
			const byCode = async () => {
				const id = await roomOf(code.value);
				if (id) this.sit(id);
				else {
					this.note = "Use at least 6 letters or numbers.";
					this.draw();
				}
			};
			box.append($("h2", "", "Two players"), ...this.note ? [$("p", "warn", this.note)] : [], $("div", "line", $("span", "", "You are"), this.nameBox()), ...this.kept?.code ? [$("div", "line", $("span", "", "Last game"), btn("main", () => void this.sit(this.kept.code), `Go back in${this.kept.mate ? ` with ${this.kept.mate}` : ""}`))] : [], $("div", "line", $("span", "", "New game"), btn(this.kept?.code ? "" : "main", () => void this.sit(newRoom()), "Invite a friend")), $("div", "line", $("span", "", "Or join"), code, btn("", () => void byCode(), "Join")), $("p", "fine", "Type the same code on both phones, any six letters or more, and you land in the same game."), $("div", "row", shut));
		} else {
			const n = this.net;
			const url = `${location.origin}${location.pathname}#k=${n.code}`;
			const run = this.active;
			const me = run ? n.slot === "a" ? run.a : other(run.a) : this.hero;
			const here = n.state === "here";
			const who = (h) => {
				return btn(me === h ? "sel" : "", () => {
					if (run) return;
					this.pick = {
						w: h,
						wt: Date.now()
					};
					this.hello();
					this.draw();
				}, $("b", "", NAME[h]), $("span", "", me === h ? "You" : here || n.full ? this.mateName === NAME[other(me)] ? "Your friend" : this.mateName : "The bot, until your friend is here"));
			};
			const send = btn(n.full ? "" : "main", async () => {
				try {
					if (navigator.share) return void await navigator.share({
						title: "The Eleventh Model",
						text: "Play with me:",
						url
					});
				} catch (e) {
					if (e?.name === "AbortError") return;
				}
				try {
					await navigator.clipboard.writeText(url);
					send.textContent = "Link copied";
				} catch {
					send.replaceWith($("p", "fine", url));
				}
			}, n.full ? "Send the link again" : "Send the invite link");
			const at = E.story.where(run?.at);
			box.append($("h2", "", here ? `${this.mateName} is here` : n.full ? `${this.mateName} is away` : "Waiting for your friend"), $("p", "", run ? `Your game is at: ${run ? E.story.where(run.at) : ""} or later. You go back in where it is now.` : "Pick who you play. You can start alone: the bot keeps their place, and they can come in at any time."), $("div", "pickers", who("mags"), who("teo")), $("p", "fine", `Hold the green button to talk${this.kept?.name ? "" : ". Your phone asks to use the microphone the first time"}. In fights Mags drives JACK, Teo drives PATCH, and KETTLE changes hands every round.`), $("div", "row", btn(n.full || run ? "main" : "", () => this.go(!run), run ? "Go in" : at && !E.story.fresh ? `Start at: ${at}` : "Start"), ...!run && !E.story.fresh ? [btn("", () => this.go(true, true), "From the beginning")] : [], send, shut));
		}
		p.replaceChildren(box);
	}
};
// src/songs.ts
var v = (wave, cut, vol, len, more = {}) => ({
	wave,
	cut,
	vol,
	len,
	...more
});
var SONGS = {
	drip: {
		bpm: 118,
		chords: [
			[
				33,
				57,
				60,
				64
			],
			[
				33,
				57,
				60,
				65
			],
			[
				29,
				57,
				60,
				65
			],
			[
				28,
				56,
				59,
				64
			]
		],
		pad: {
			vol: .02,
			cut: 600
		},
		bass: v("sawtooth", 420, .3, 1.5),
		arp: v("triangle", 2600, .075, 1.2, { oct: 12 }),
		lead: v("square", 1500, .07, 1, { wide: 1.004 }),
		parts: [
			{
				drums: [
					"k...k...k...k.k.",
					"....s.......s...",
					"h.h.h.h.h.h.h.hh",
					"..d......d....d."
				],
				bass: "0..0..0.0..0..A.",
				arp: "1.....2...3....."
			},
			{
				drums: [
					"k...k...k...k.k.",
					"....s.......s..s",
					"hhh.hhh.hhh.hhhh",
					"d.....d....d...."
				],
				bass: "0..0..0.0..0..A.",
				arp: "1..2..3.2..1..2.",
				lead: [
					[
						0,
						76,
						3
					],
					[
						6,
						75,
						2
					],
					[
						8,
						76,
						5
					],
					[
						22,
						72,
						4
					],
					[
						32,
						77,
						3
					],
					[
						38,
						76,
						2
					],
					[
						40,
						77,
						5
					],
					[
						48,
						75,
						4
					],
					[
						54,
						71,
						3
					],
					[
						58,
						68,
						5
					]
				]
			},
			{
				drums: [
					"k.....k...k.....",
					"....s.......s...",
					"..h...h...h...h.",
					"d..d..d..d..d..d"
				],
				bass: "0.....0...0.....",
				arp: "1.2.3.2.1.2.3.2."
			},
			{
				drums: [
					"k...k...k...k.k.",
					"....s..s....s.ss",
					"hhhhhhhhhhhhhhhh",
					"...d......d....."
				],
				bass: "0.00..0.0.00..A.",
				arp: "1232123212321232",
				lead: [
					[
						0,
						81,
						6
					],
					[
						8,
						79,
						4
					],
					[
						12,
						76,
						4
					],
					[
						16,
						77,
						8
					],
					[
						26,
						76,
						4
					],
					[
						32,
						81,
						6
					],
					[
						40,
						84,
						6
					],
					[
						48,
						83,
						6
					],
					[
						56,
						80,
						7
					]
				]
			}
		]
	},
	lecture: {
		bpm: 112,
		swing: .16,
		chords: [
			[
				38,
				62,
				65,
				69
			],
			[
				43,
				62,
				67,
				71
			],
			[
				36,
				60,
				64,
				67
			],
			[
				33,
				61,
				64,
				69
			]
		],
		pad: {
			vol: .014,
			cut: 900,
			wave: "square"
		},
		bass: v("square", 500, .2, 1.1),
		arp: v("square", 3200, .05, .6, { oct: 12 }),
		lead: v("square", 2600, .075, .8),
		parts: [
			{
				drums: [
					"k.....k.k.....k.",
					"....w.......w...",
					"h..hh..hh..hh..h"
				],
				bass: "0...0..A..0.0...",
				arp: "1.2.3...1.2.3..."
			},
			{
				drums: [
					"k.....k.k.....k.",
					"....w..w....w.w.",
					"h..hh..hh..hh..h",
					"..............b."
				],
				bass: "0...0..A..0.0...",
				arp: "1.2.3...1.2.3...",
				lead: [
					[
						0,
						74,
						1
					],
					[
						2,
						77,
						1
					],
					[
						4,
						81,
						2
					],
					[
						8,
						80,
						1
					],
					[
						10,
						81,
						3
					],
					[
						16,
						79,
						1
					],
					[
						18,
						83,
						1
					],
					[
						20,
						86,
						2
					],
					[
						28,
						83,
						2
					],
					[
						32,
						76,
						1
					],
					[
						34,
						79,
						1
					],
					[
						36,
						84,
						2
					],
					[
						40,
						83,
						1
					],
					[
						42,
						84,
						3
					],
					[
						48,
						85,
						2
					],
					[
						52,
						81,
						2
					],
					[
						56,
						76,
						2
					],
					[
						60,
						73,
						3
					]
				]
			},
			{
				drums: [
					"k...k...k...k...",
					"w.w.w.w.w.w.w.w.",
					"....c.......c..."
				],
				bass: "0.A.0.A.0.A.0.A.",
				arp: "3.2.1.2.3.2.1.2."
			},
			{
				drums: [
					"k..kk..kk..kk..k",
					"....c..w....c.ww",
					"hhhhhhhhhhhhhhhh",
					"b.......b......."
				],
				bass: "0.A.0.A.0.A.0.A.",
				arp: "1231231231231231",
				lead: [
					[
						0,
						86,
						2
					],
					[
						4,
						81,
						2
					],
					[
						8,
						77,
						2
					],
					[
						12,
						81,
						2
					],
					[
						16,
						86,
						4
					],
					[
						24,
						83,
						4
					],
					[
						32,
						88,
						2
					],
					[
						36,
						84,
						2
					],
					[
						40,
						79,
						2
					],
					[
						44,
						84,
						2
					],
					[
						48,
						85,
						4
					],
					[
						56,
						88,
						6
					]
				]
			}
		]
	},
	sable: {
		calm: true,
		bpm: 84,
		chords: [
			[
				33,
				57,
				60,
				64
			],
			[
				29,
				53,
				60,
				64
			],
			[
				26,
				57,
				62,
				65
			],
			[
				28,
				55,
				59,
				64
			]
		],
		pad: {
			vol: .042,
			cut: 520
		},
		bass: v("triangle", 300, .24, 12),
		arp: v("sine", 1800, .06, 3, { oct: 12 }),
		lead: v("triangle", 1500, .07, 1),
		parts: [{
			drums: ["................"],
			bass: "0...............",
			arp: "1.......3......."
		}, {
			drums: ["............d..."],
			bass: "0.........0.....",
			arp: "1.....2...3.....",
			lead: [
				[
					0,
					69,
					6
				],
				[
					8,
					72,
					6
				],
				[
					16,
					72,
					12
				],
				[
					32,
					74,
					6
				],
				[
					40,
					77,
					6
				],
				[
					48,
					67,
					14
				]
			]
		}]
	},
	market: {
		bpm: 98,
		swing: .2,
		chords: [
			[
				36,
				60,
				64,
				67
			],
			[
				33,
				60,
				64,
				69
			],
			[
				41,
				60,
				65,
				69
			],
			[
				43,
				59,
				62,
				67
			]
		],
		pad: {
			vol: .022,
			cut: 800
		},
		bass: v("triangle", 700, .34, 1.8),
		arp: v("triangle", 2400, .075, .9, { oct: 0 }),
		lead: v("triangle", 3e3, .1, 1),
		parts: [
			{
				drums: [
					"k.....k...k.....",
					"....w.......w..w",
					"h.hhh.hhh.hhh.hh"
				],
				bass: "0..0..A...0.2...",
				arp: "..1.2.3...1.3.2."
			},
			{
				drums: [
					"k.....k...k.....",
					"....c.......c..w",
					"h.hhh.hhh.hhh.hh",
					"......b........."
				],
				bass: "0..0..A...0.2...",
				arp: "..1.2.3...1.3.2.",
				lead: [
					[
						0,
						76,
						2
					],
					[
						3,
						79,
						2
					],
					[
						6,
						84,
						4
					],
					[
						12,
						81,
						3
					],
					[
						16,
						79,
						2
					],
					[
						19,
						76,
						2
					],
					[
						22,
						72,
						6
					],
					[
						32,
						77,
						2
					],
					[
						35,
						81,
						2
					],
					[
						38,
						84,
						4
					],
					[
						44,
						86,
						3
					],
					[
						48,
						83,
						3
					],
					[
						54,
						79,
						3
					],
					[
						58,
						74,
						5
					]
				]
			},
			{
				drums: [
					"k...k...k...k...",
					"..w...w...w...w.",
					"....c.......c..."
				],
				bass: "0.2.A.2.0.2.A.2.",
				arp: "1.3.2.3.1.3.2.3.",
				lead: [
					[
						8,
						72,
						2
					],
					[
						11,
						74,
						2
					],
					[
						14,
						76,
						6
					],
					[
						40,
						77,
						2
					],
					[
						43,
						76,
						2
					],
					[
						46,
						74,
						6
					]
				]
			}
		]
	},
	brownout: {
		bpm: 124,
		chords: [
			[
				33,
				57,
				60,
				64
			],
			[
				31,
				55,
				59,
				62
			],
			[
				29,
				53,
				57,
				60
			],
			[
				28,
				56,
				59,
				62
			]
		],
		pad: {
			vol: .024,
			cut: 700
		},
		bass: v("sawtooth", 380, .36, 1.1, { wide: 1.007 }),
		arp: v("sawtooth", 1700, .05, .9, { oct: 12 }),
		lead: v("sawtooth", 2300, .085, 1, { wide: 1.006 }),
		parts: [
			{
				drums: [
					"k...k...k...k...",
					"....s.......s...",
					"..o...o...o...o.",
					"h.h.h.h.h.h.h.h."
				],
				bass: "0.00.0.00.00.0A0",
				arp: "1...2...3...2..."
			},
			{
				drums: [
					"k...k...k...k..k",
					"....s.......s...",
					"..o...o...o...o.",
					"hhhhhhhhhhhhhhhh"
				],
				bass: "0.00.0.00.00.0A0",
				arp: "1.2.3.2.1.2.3.2.",
				lead: [
					[
						0,
						69,
						6
					],
					[
						6,
						72,
						2
					],
					[
						8,
						76,
						8
					],
					[
						16,
						74,
						6
					],
					[
						22,
						71,
						2
					],
					[
						24,
						67,
						8
					],
					[
						32,
						69,
						6
					],
					[
						38,
						72,
						2
					],
					[
						40,
						77,
						8
					],
					[
						48,
						76,
						6
					],
					[
						54,
						74,
						2
					],
					[
						56,
						68,
						8
					]
				]
			},
			{
				drums: [
					"k.....k.....k...",
					"....t..t....t.tt",
					"h...h...h...h..."
				],
				bass: "0.....0.....0...",
				arp: "1.1.2.2.3.3.2.2."
			},
			{
				drums: [
					"k.k.k...k.k.k.k.",
					"....s..s....s...",
					"..o...o...o...o.",
					"hhhhhhhhhhhhhhhh"
				],
				bass: "00A000A000A000A0",
				arp: "1212323212123232",
				lead: [
					[
						0,
						81,
						4
					],
					[
						4,
						79,
						4
					],
					[
						8,
						76,
						8
					],
					[
						16,
						79,
						4
					],
					[
						20,
						78,
						4
					],
					[
						24,
						74,
						8
					],
					[
						32,
						81,
						4
					],
					[
						36,
						84,
						4
					],
					[
						40,
						81,
						8
					],
					[
						48,
						80,
						8
					],
					[
						56,
						83,
						8
					]
				]
			}
		]
	},
	stamp: {
		bpm: 128,
		chords: [
			[
				28,
				52,
				55,
				59
			],
			[
				28,
				52,
				57,
				60
			],
			[
				29,
				53,
				57,
				60
			],
			[
				27,
				51,
				54,
				59
			]
		],
		pad: {
			vol: .022,
			cut: 560
		},
		bass: v("square", 340, .32, .8),
		arp: v("square", 1500, .045, .5, { oct: 24 }),
		lead: v("sawtooth", 2e3, .09, 1, { wide: 1.008 }),
		parts: [
			{
				drums: [
					"k...k...k...k...",
					"m...m...m...m...",
					"........s......."
				],
				bass: "0...0...0...0.00",
				arp: "1.1.1.1.1.1.1.1."
			},
			{
				drums: [
					"k...k...k...k...",
					"m...m...m...m.mm",
					"....s.......s...",
					"h.h.h.h.h.h.h.h."
				],
				bass: "0.0.0.0.0.0.0.00",
				arp: "1.2.1.2.1.3.1.3.",
				lead: [
					[
						0,
						64,
						4
					],
					[
						4,
						64,
						4
					],
					[
						8,
						67,
						4
					],
					[
						12,
						64,
						4
					],
					[
						16,
						69,
						4
					],
					[
						20,
						69,
						4
					],
					[
						24,
						72,
						8
					],
					[
						32,
						65,
						4
					],
					[
						36,
						65,
						4
					],
					[
						40,
						69,
						4
					],
					[
						44,
						65,
						4
					],
					[
						48,
						66,
						8
					],
					[
						56,
						63,
						8
					]
				]
			},
			{
				drums: [
					"k.kkk.kkk.kkk.kk",
					"m...m...m...m...",
					"....s.......s..."
				],
				bass: "000.000.000.000.",
				arp: "1231231231231231"
			},
			{
				drums: [
					"k.k.k.k.k.k.k.k.",
					"mm..mm..mm..mm..",
					"....s..s....s.ss",
					"hhhhhhhhhhhhhhhh"
				],
				bass: "0A0A0A0A0A0A0A0A",
				arp: "1323132313231323",
				lead: [
					[
						0,
						76,
						4
					],
					[
						4,
						76,
						4
					],
					[
						8,
						79,
						4
					],
					[
						12,
						76,
						4
					],
					[
						16,
						81,
						4
					],
					[
						20,
						81,
						4
					],
					[
						24,
						84,
						8
					],
					[
						32,
						77,
						4
					],
					[
						36,
						77,
						4
					],
					[
						40,
						81,
						4
					],
					[
						44,
						77,
						4
					],
					[
						48,
						78,
						4
					],
					[
						52,
						75,
						4
					],
					[
						56,
						71,
						8
					]
				]
			}
		]
	},
	berth: {
		calm: true,
		bpm: 76,
		chords: [
			[
				26,
				57,
				62,
				65
			],
			[
				34,
				58,
				62,
				65
			],
			[
				31,
				55,
				58,
				62
			],
			[
				33,
				57,
				61,
				64
			]
		],
		pad: {
			vol: .045,
			cut: 480
		},
		bass: v("triangle", 260, .24, 14),
		arp: v("sine", 3e3, .07, 4, { oct: 24 }),
		lead: v("sine", 2400, .08, 1),
		parts: [{
			drums: ["f..............."],
			bass: "0...............",
			arp: "....3.......2..."
		}, {
			drums: ["................", "........m......."],
			bass: "0.......0.......",
			arp: "1.......2...3...",
			lead: [
				[
					4,
					77,
					8
				],
				[
					16,
					74,
					10
				],
				[
					36,
					79,
					8
				],
				[
					48,
					76,
					12
				]
			]
		}]
	},
	thaw: {
		bpm: 116,
		chords: [
			[
				26,
				57,
				62,
				65
			],
			[
				26,
				58,
				62,
				67
			],
			[
				34,
				58,
				62,
				65
			],
			[
				33,
				57,
				61,
				64
			]
		],
		pad: {
			vol: .026,
			cut: 620
		},
		bass: v("sawtooth", 300, .38, 2.4),
		arp: v("sine", 5200, .085, 1.6, { oct: 24 }),
		lead: v("triangle", 3200, .13, 1),
		parts: [
			{
				drums: [
					"k.....k.k.......",
					"m.......m..m....",
					"....s.......s...",
					"f..............."
				],
				bass: "0.....0.0...0...",
				arp: "1...3...2...3..."
			},
			{
				drums: [
					"k.....k.k.....k.",
					"m..m..m.m..m..m.",
					"....s.......s...",
					"h.h.h.h.h.h.h.h."
				],
				bass: "0.....0.0...0.A.",
				arp: "1.3.2.3.1.3.2.3.",
				lead: [
					[
						0,
						74,
						6
					],
					[
						8,
						77,
						4
					],
					[
						12,
						81,
						10
					],
					[
						24,
						79,
						6
					],
					[
						32,
						77,
						6
					],
					[
						40,
						74,
						4
					],
					[
						44,
						70,
						10
					],
					[
						56,
						73,
						8
					]
				]
			},
			{
				drums: [
					"t..t..t.t..t..t.",
					"m...............",
					"f..............."
				],
				bass: "0...............",
				arp: "3.2.1.2.3.2.1.2."
			},
			{
				drums: [
					"k..k..k.k..k..k.",
					"m.m.m.m.m.m.m.m.",
					"....s.......s.s.",
					"hhhhhhhhhhhhhhhh"
				],
				bass: "0..0..0.0..0..A.",
				arp: "1323132313231323",
				lead: [
					[
						0,
						86,
						4
					],
					[
						6,
						81,
						4
					],
					[
						12,
						77,
						4
					],
					[
						16,
						79,
						8
					],
					[
						26,
						82,
						4
					],
					[
						32,
						86,
						4
					],
					[
						38,
						82,
						4
					],
					[
						44,
						77,
						4
					],
					[
						48,
						85,
						8
					],
					[
						58,
						81,
						6
					]
				]
			}
		]
	},
	orchard: {
		calm: true,
		bpm: 86,
		chords: [
			[
				38,
				62,
				66,
				69
			],
			[
				35,
				59,
				62,
				66
			],
			[
				43,
				59,
				62,
				67
			],
			[
				45,
				57,
				61,
				64
			]
		],
		pad: {
			vol: .036,
			cut: 700
		},
		bass: v("triangle", 420, .36, 5),
		arp: v("triangle", 2300, .15, 2.2, { oct: 0 }),
		lead: v("triangle", 2600, .11, 1),
		parts: [
			{
				drums: ["................"],
				bass: "0.......2.......",
				arp: "1...2...3...2..."
			},
			{
				drums: ["................"],
				bass: "0.......2.......",
				arp: "1.2.3...2.3.2...",
				lead: [
					[
						0,
						78,
						6
					],
					[
						8,
						76,
						6
					],
					[
						16,
						74,
						10
					],
					[
						32,
						71,
						6
					],
					[
						40,
						74,
						6
					],
					[
						48,
						73,
						12
					]
				]
			},
			{
				drums: ["........w......."],
				bass: "0.....2.........",
				arp: "1.3.2.3.1.3.2.3.",
				lead: [
					[
						4,
						81,
						4
					],
					[
						10,
						78,
						6
					],
					[
						20,
						74,
						8
					],
					[
						36,
						79,
						4
					],
					[
						42,
						78,
						4
					],
					[
						50,
						76,
						12
					]
				]
			}
		]
	},
	commons: {
		calm: true,
		bpm: 100,
		swing: .14,
		chords: [
			[
				36,
				60,
				64,
				67
			],
			[
				45,
				60,
				64,
				69
			],
			[
				41,
				60,
				65,
				69
			],
			[
				43,
				59,
				62,
				67
			]
		],
		pad: {
			vol: .03,
			cut: 1100
		},
		bass: v("triangle", 620, .44, 2.2),
		arp: v("sine", 4200, .12, 1.4, { oct: 12 }),
		lead: v("sine", 4600, .12, .9, { oct: 0 }),
		parts: [
			{
				drums: ["w.......w......."],
				bass: "0...2...0...2...",
				arp: "1...2...3...2..."
			},
			{
				drums: ["w.......w.......", "b..............."],
				bass: "0...2...0...2...",
				arp: "1.2.3.2.1.2.3.2.",
				lead: [
					[
						0,
						84,
						3
					],
					[
						4,
						88,
						3
					],
					[
						8,
						91,
						6
					],
					[
						16,
						88,
						3
					],
					[
						20,
						84,
						3
					],
					[
						24,
						81,
						6
					],
					[
						32,
						84,
						3
					],
					[
						36,
						89,
						3
					],
					[
						40,
						88,
						6
					],
					[
						48,
						86,
						3
					],
					[
						52,
						83,
						3
					],
					[
						56,
						80,
						7
					]
				]
			},
			{
				drums: ["w...h...w...h..."],
				bass: "0...2...0.2.A...",
				arp: "3...1...2...1...",
				lead: [
					[
						8,
						79,
						3
					],
					[
						12,
						81,
						3
					],
					[
						24,
						84,
						6
					],
					[
						40,
						81,
						3
					],
					[
						44,
						79,
						3
					],
					[
						56,
						78,
						7
					]
				]
			}
		]
	},
	sunshine: {
		bpm: 126,
		chords: [
			[
				36,
				60,
				64,
				67
			],
			[
				43,
				59,
				62,
				67
			],
			[
				45,
				60,
				64,
				69
			],
			[
				41,
				60,
				65,
				69
			]
		],
		pad: {
			vol: .02,
			cut: 1300
		},
		bass: v("square", 620, .24, 1),
		arp: v("triangle", 4200, .08, .7, { oct: 12 }),
		lead: v("square", 3400, .075, .9, { wide: 1.012 }),
		parts: [
			{
				drums: [
					"k...k...k...k...",
					"....c.......c...",
					"..h...h...h...h."
				],
				bass: "0..0..A.0..0..2.",
				arp: "1.2.3.2.1.2.3.2."
			},
			{
				drums: [
					"k...k...k...k...",
					"....c.......c..c",
					"h.hhh.hhh.hhh.hh"
				],
				bass: "0..0..A.0..0..2.",
				arp: "1.2.3.2.1.2.3.2.",
				lead: [
					[
						0,
						76,
						2
					],
					[
						2,
						79,
						2
					],
					[
						4,
						84,
						4
					],
					[
						10,
						83,
						2
					],
					[
						12,
						79,
						4
					],
					[
						16,
						74,
						2
					],
					[
						18,
						79,
						2
					],
					[
						20,
						83,
						4
					],
					[
						28,
						80,
						4
					],
					[
						32,
						76,
						2
					],
					[
						34,
						81,
						2
					],
					[
						36,
						84,
						4
					],
					[
						42,
						86,
						2
					],
					[
						44,
						84,
						4
					],
					[
						48,
						81,
						4
					],
					[
						52,
						77,
						4
					],
					[
						56,
						78,
						8
					]
				]
			},
			{
				drums: [
					"k.....k.k.....k.",
					"....c..c....c...",
					"b.......b......."
				],
				bass: "0...0...0...0...",
				arp: "3.3.2.2.1.1.2.2."
			},
			{
				drums: [
					"k...k...k...k.k.",
					"....c.......c.cc",
					"hhhhhhhhhhhhhhhh",
					"b..............."
				],
				bass: "0.A.0.A.0.A.0.2.",
				arp: "1232123212321232",
				lead: [
					[
						0,
						88,
						3
					],
					[
						3,
						86,
						3
					],
					[
						6,
						84,
						4
					],
					[
						12,
						79,
						4
					],
					[
						16,
						86,
						3
					],
					[
						19,
						83,
						3
					],
					[
						22,
						80,
						6
					],
					[
						32,
						84,
						3
					],
					[
						35,
						83,
						3
					],
					[
						38,
						81,
						4
					],
					[
						44,
						76,
						4
					],
					[
						48,
						77,
						3
					],
					[
						51,
						81,
						3
					],
					[
						54,
						85,
						8
					]
				]
			}
		]
	},
	candle: {
		calm: true,
		bpm: 60,
		chords: [
			[
				36,
				55,
				60,
				64
			],
			[
				33,
				57,
				60,
				64
			],
			[
				41,
				57,
				60,
				65
			],
			[
				43,
				55,
				59,
				65
			]
		],
		pad: {
			vol: .03,
			cut: 420
		},
		bass: v("triangle", 300, .36, 10),
		arp: v("triangle", 1800, .13, 3.5, { oct: 0 }),
		lead: v("triangle", 2200, .13, 1),
		parts: [{
			drums: ["................"],
			bass: "0...............",
			arp: "..1...2...3....."
		}, {
			drums: ["................"],
			bass: "0...............",
			arp: "....2.......3...",
			lead: [
				[
					2,
					76,
					6
				],
				[
					10,
					74,
					5
				],
				[
					16,
					72,
					10
				],
				[
					34,
					69,
					6
				],
				[
					42,
					72,
					5
				],
				[
					48,
					71,
					12
				]
			]
		}]
	},
	downpour: {
		calm: true,
		bpm: 72,
		chords: [
			[
				33,
				57,
				60,
				64
			],
			[
				29,
				57,
				60,
				65
			],
			[
				36,
				55,
				60,
				64
			],
			[
				31,
				55,
				59,
				62
			]
		],
		pad: {
			vol: .055,
			cut: 620
		},
		bass: v("triangle", 320, .34, 12),
		arp: v("sine", 3200, .1, 3, { oct: 12 }),
		lead: v("triangle", 1900, .1, 1),
		parts: [{
			drums: ["d.......d.....d."],
			bass: "0...............",
			arp: "1...2...3...2..."
		}, {
			drums: ["d..d....d...d..."],
			bass: "0.......0.......",
			arp: "1...2...3...2...",
			lead: [
				[
					0,
					76,
					7
				],
				[
					8,
					79,
					7
				],
				[
					16,
					77,
					12
				],
				[
					32,
					79,
					7
				],
				[
					40,
					84,
					7
				],
				[
					48,
					83,
					13
				]
			]
		}]
	},
	dusk: {
		bpm: 120,
		chords: [
			[
				33,
				57,
				60,
				64
			],
			[
				28,
				56,
				59,
				64
			],
			[
				29,
				57,
				60,
				65
			],
			[
				28,
				56,
				59,
				62
			]
		],
		pad: {
			vol: .03,
			cut: 620
		},
		bass: v("sawtooth", 340, .38, 1.4, { wide: 1.006 }),
		arp: v("triangle", 3e3, .085, .8, { oct: 12 }),
		lead: v("sawtooth", 2100, .095, 1, { wide: 1.007 }),
		parts: [
			{
				drums: [
					"k.....k.k.......",
					"m...m...m...m...",
					"f..............."
				],
				bass: "0.....0.0.......",
				arp: "1...2...3...2..."
			},
			{
				drums: [
					"k.....k.k.....k.",
					"m...m...m...m...",
					"....s.......s...",
					"h.h.h.h.h.h.h.h."
				],
				bass: "0..0..0.0..0..A.",
				arp: "1.2.3.2.1.2.3.2.",
				lead: [
					[
						0,
						72,
						4
					],
					[
						4,
						76,
						4
					],
					[
						8,
						81,
						8
					],
					[
						16,
						80,
						4
					],
					[
						20,
						76,
						4
					],
					[
						24,
						71,
						8
					],
					[
						32,
						72,
						4
					],
					[
						36,
						77,
						4
					],
					[
						40,
						81,
						8
					],
					[
						48,
						80,
						8
					],
					[
						56,
						76,
						8
					]
				]
			},
			{
				drums: [
					"t..t..t.t..t..t.",
					"m...m...m...m...",
					"f.......f......."
				],
				bass: "0.......0.......",
				arp: "3.3.2.2.1.1.2.2."
			},
			{
				drums: [
					"k.k...k.k.k...k.",
					"mm..mm..mm..mm..",
					"....s..s....s.ss",
					"hhhhhhhhhhhhhhhh"
				],
				bass: "0.A.0.A.0.A.0.0.",
				arp: "1232123212321232",
				lead: [
					[
						0,
						84,
						3
					],
					[
						3,
						83,
						3
					],
					[
						6,
						81,
						6
					],
					[
						16,
						83,
						3
					],
					[
						19,
						80,
						3
					],
					[
						22,
						76,
						6
					],
					[
						32,
						84,
						3
					],
					[
						35,
						86,
						3
					],
					[
						38,
						88,
						6
					],
					[
						48,
						87,
						4
					],
					[
						52,
						83,
						4
					],
					[
						56,
						80,
						8
					]
				]
			}
		]
	},
	supper: {
		calm: true,
		bpm: 84,
		swing: .2,
		chords: [
			[
				36,
				60,
				64,
				67
			],
			[
				45,
				57,
				60,
				64
			],
			[
				41,
				57,
				60,
				65
			],
			[
				43,
				59,
				62,
				65
			]
		],
		pad: {
			vol: .03,
			cut: 1e3
		},
		bass: v("triangle", 520, .42, 2.6),
		arp: v("triangle", 2600, .12, 1.4, { oct: 0 }),
		lead: v("sawtooth", 1500, .06, 1, { wide: 1.008 }),
		parts: [
			{
				drums: ["w.......w......."],
				bass: "0...2...0...2...",
				arp: "..1.2.3...1.3.2."
			},
			{
				drums: ["w.....w.w.......", "....c.......c..."],
				bass: "0...2...0...2...",
				arp: "..1.2.3...1.3.2.",
				lead: [
					[
						0,
						79,
						4
					],
					[
						6,
						76,
						2
					],
					[
						8,
						72,
						6
					],
					[
						16,
						76,
						4
					],
					[
						22,
						72,
						2
					],
					[
						24,
						69,
						6
					],
					[
						32,
						72,
						4
					],
					[
						38,
						77,
						2
					],
					[
						40,
						76,
						6
					],
					[
						48,
						74,
						4
					],
					[
						54,
						71,
						2
					],
					[
						56,
						67,
						7
					]
				]
			},
			{
				drums: ["w.......w...w..."],
				bass: "0.....2.0.......",
				arp: "1...3...2...3...",
				lead: [
					[
						8,
						67,
						3
					],
					[
						12,
						72,
						4
					],
					[
						40,
						69,
						3
					],
					[
						44,
						65,
						4
					],
					[
						56,
						66,
						6
					]
				]
			}
		]
	},
	assembly: {
		calm: true,
		bpm: 112,
		chords: [
			[
				41,
				60,
				65,
				69
			],
			[
				38,
				57,
				62,
				65
			],
			[
				43,
				58,
				62,
				67
			],
			[
				36,
				58,
				64,
				67
			]
		],
		pad: {
			vol: .034,
			cut: 900
		},
		bass: v("square", 420, .29, .8),
		arp: v("sine", 5200, .16, .7, { oct: 12 }),
		lead: v("sine", 5200, .15, .8),
		parts: [
			{
				drums: ["m...w...m...w...", "h.h.h.h.h.h.h.h."],
				bass: "0...2...0...2...",
				arp: "1.2.3.2.1.2.3.2."
			},
			{
				drums: ["m...w...m...w.w.", "h.h.h.h.h.h.h.h."],
				bass: "0...2...0...2...",
				arp: "1.2.3.2.1.2.3.2.",
				lead: [
					[
						0,
						81,
						2
					],
					[
						4,
						84,
						2
					],
					[
						8,
						89,
						4
					],
					[
						16,
						86,
						2
					],
					[
						20,
						81,
						2
					],
					[
						24,
						77,
						4
					],
					[
						32,
						79,
						2
					],
					[
						36,
						82,
						2
					],
					[
						40,
						86,
						4
					],
					[
						48,
						84,
						2
					],
					[
						52,
						82,
						2
					],
					[
						56,
						79,
						5
					]
				]
			},
			{
				drums: ["m.......m.......", "....w.......w.w."],
				bass: "0.......0.......",
				arp: "3...2...1...2..."
			}
		]
	},
	hush: {
		calm: true,
		bpm: 66,
		chords: [
			[
				33,
				57,
				60,
				64
			],
			[
				33,
				56,
				60,
				64
			],
			[
				29,
				57,
				60,
				65
			],
			[
				31,
				55,
				59,
				65
			]
		],
		pad: {
			vol: .06,
			cut: 520
		},
		bass: v("triangle", 260, .32, 12),
		arp: v("sine", 2600, .09, 4, { oct: 12 }),
		lead: v("sine", 2e3, .08, 1),
		parts: [{
			drums: ["................"],
			bass: "0...............",
			arp: "....3..........."
		}, {
			drums: ["................"],
			bass: "0...............",
			arp: "1.......3.......",
			lead: [
				[
					4,
					76,
					7
				],
				[
					20,
					76,
					5
				],
				[
					28,
					74,
					4
				],
				[
					36,
					72,
					9
				],
				[
					52,
					71,
					8
				]
			]
		}]
	},
	octet: {
		bpm: 132,
		chords: [
			[
				26,
				62,
				65,
				69
			],
			[
				24,
				60,
				64,
				67
			],
			[
				34,
				58,
				62,
				65
			],
			[
				33,
				57,
				61,
				64
			],
			[
				31,
				58,
				62,
				67
			],
			[
				29,
				57,
				60,
				65
			],
			[
				28,
				55,
				58,
				64
			],
			[
				33,
				57,
				61,
				67
			]
		],
		pad: {
			vol: .02,
			cut: 800
		},
		bass: v("square", 420, .27, .9),
		arp: v("sawtooth", 2600, .045, .6, { oct: 12 }),
		lead: v("square", 2800, .075, 1, { wide: 1.005 }),
		parts: [
			{
				drums: ["k...k...k...k..."],
				bass: "0..............."
			},
			{
				drums: ["k...k...k...k...", "..h...h...h...h."],
				bass: "0...0...0...0...",
				arp: "1..............."
			},
			{
				drums: [
					"k...k...k...k...",
					"..h...h...h...h.",
					"....c.......c..."
				],
				bass: "0.0.0.0.0.0.0.0.",
				arp: "1.2.3.2.1.2.3.2."
			},
			{
				drums: [
					"k...k...k...k.k.",
					"hhhhhhhhhhhhhhhh",
					"....s.......s..s",
					"b..............."
				],
				bass: "0.A.0.A.0.A.0.A.",
				arp: "1231231231231232",
				lead: [
					[
						0,
						81,
						4
					],
					[
						4,
						77,
						4
					],
					[
						8,
						74,
						4
					],
					[
						12,
						77,
						4
					],
					[
						16,
						79,
						4
					],
					[
						20,
						76,
						4
					],
					[
						24,
						72,
						8
					],
					[
						32,
						77,
						4
					],
					[
						36,
						74,
						4
					],
					[
						40,
						70,
						4
					],
					[
						44,
						74,
						4
					],
					[
						48,
						76,
						4
					],
					[
						52,
						73,
						4
					],
					[
						56,
						69,
						8
					]
				]
			}
		]
	}
};
// src/Area.ts
var CONCRETE = [
	.6,
	.04,
	0,
	1
];
var TALL = {
	V: 2.5,
	v: 2.5,
	P: 3.2,
	p: 3.2,
	K: 2.3,
	N: 2.9,
	E: 2.4,
	C: 1.9,
	L: 2,
	X: 1.2,
	x: 1.2,
	Y: 1.6
};
var WET = [
	.4,
	.05,
	0,
	.8
];
var LOOK = {
	street: {
		floor: [
			"#3a3f47",
			"#343941",
			"#40454d"
		],
		wall: "#4a525e",
		high: .7,
		pipe: false,
		rim: "#6fa0ff",
		lamp: "#ffa24a",
		open: true
	},
	tunnel: {
		floor: [
			"#4a4844",
			"#403f3d",
			"#514e49"
		],
		wall: "#57534d",
		high: 3.1,
		pipe: true,
		rim: "#ff9a4a",
		lamp: "#ffa24a",
		open: false
	},
	market: {
		floor: [
			"#54463a",
			"#4c3f34",
			"#5c4d3f"
		],
		wall: "#4d4a4c",
		high: 1.5,
		pipe: false,
		rim: "#ffb066",
		lamp: "#ffc06a",
		open: false
	},
	hall: {
		floor: [
			"#c9d0d8",
			"#bfc7d0",
			"#d2d9e0"
		],
		wall: "#e4e9ee",
		high: 3.1,
		pipe: false,
		rim: "#bfeaff",
		lamp: "#dff6ff",
		open: false
	},
	ship: {
		floor: [
			"#5a4038",
			"#523a33",
			"#61463d"
		],
		wall: "#6b4a3e",
		high: 3.1,
		pipe: true,
		rim: "#8fd0ff",
		lamp: "#8fd0ff",
		open: false
	},
	dock: {
		floor: [
			"#3b4450",
			"#353d48",
			"#414b58"
		],
		wall: "#46505c",
		high: .7,
		pipe: false,
		rim: "#8fb8ff",
		lamp: "#ffb469",
		open: true
	},
	town: {
		floor: [
			"#cfc4b4",
			"#c8bcab",
			"#d5cbbc"
		],
		wall: "#5f7f46",
		high: 1,
		pipe: false,
		rim: "#ffd9a8",
		lamp: "#ffd9a0",
		open: true
	}
};
/** The ground of a town, by the sign on the map. */
var PAVE = {
	".": [
		"#a89d8e",
		"#a4998a",
		"#aca193"
	],
	",": [
		"#5f7d38",
		"#5f7d38",
		"#5f7d38"
	],
	":": [
		"#55524f",
		"#55524f",
		"#55524f"
	],
	_: [
		"#b07a58",
		"#ab7553",
		"#b57f5d"
	],
	"-": [
		"#a58a62",
		"#a58a62",
		"#a58a62"
	]
};
var LAID = {
	".": "tiles",
	",": "grass",
	":": "asphalt",
	_: "pavers",
	"-": "gravel"
};
/** How much is left of something you look through. */
var GHOST = .3;
/** Tiles along one side of a section, and how close you have to be: built at once, built in good time, and taken away again. All in metres. */
var SIDE = 8;
var NOW = 18;
var SOON = 36;
var GONE = 48;
/** Turns a map drawn with letters into a place you can walk around in. */
var Area = class {
	def;
	outdoors;
	theme;
	high;
	skin;
	group = new Group();
	grid;
	props = new PropBuilder();
	blocks = /* @__PURE__ */ new Map();
	gates = /* @__PURE__ */ new Map();
	plates = /* @__PURE__ */ new Map();
	water = null;
	waterY = 0;
	ripple = null;
	sections = [];
	/** Where a section puts its things while it is being built. */
	into = null;
	/** Puts the props of one tile down. For a big place this is called again each time a section comes back. */
	dresser = null;
	raiser = null;
	tops = /* @__PURE__ */ new Map();
	/** Tall things in a place that is built in one go. */
	tall = [];
	/** Paint that belongs to this place alone. */
	painting = null;
	floorB = new PropBuilder();
	wallB = new PropBuilder();
	linkB = new PropBuilder();
	links = 0;
	lamps = null;
	/** The builder for one kind of ground, while a section is being made. */
	soil;
	look;
	constructor(def, outdoors, theme = outdoors ? "street" : "tunnel", high = TALL, skin = null) {
		this.def = def;
		this.outdoors = outdoors;
		this.theme = theme;
		this.high = high;
		this.skin = skin;
		this.look = LOOK[theme];
		this.grid = new Grid(def);
		if (skin) this.skinned();
		else if (def.sections) for (let r = 0; r < this.grid.h; r += SIDE) for (let c = 0; c < this.grid.w; c += SIDE) this.sections.push({
			c,
			r,
			group: null,
			tall: [],
			job: null,
			half: null
		});
		else this.shell();
	}
	/** Floor, walls and fences of a place with a skin. Their pictures go on in `finish`, when everything stands where it stands. */
	skinned() {
		const g = this.grid;
		const s = this.skin;
		const b = this.props;
		const D = [
			[0, 1],
			[1, 0],
			[0, -1],
			[-1, 0]
		];
		const solid = (c, r) => ["wall", "void"].includes(g.kind(c, r));
		const fence = s.wall === "fence";
		const NONE = [
			1,
			0,
			0,
			0
		];
		this.shell(0, 0, g.w, g.h, true);
		for (let r = 0; r < g.h; r++) for (let c = 0; c < g.w; c++) {
			const k = g.kind(c, r);
			const x = c * 2;
			const z = r * 2;
			if (k === "floor" || k === "wall" && fence) this.floorB.add(new PlaneGeometry(2, 2), "#ffffff", NONE, {
				x,
				z,
				rx: -Math.PI / 2
			});
			if (k !== "wall") continue;
			if (![
				[0, 1],
				[0, -1],
				[1, 0],
				[-1, 0],
				[1, 1],
				[-1, 1],
				[1, -1],
				[-1, -1]
			].some(([a, d]) => !solid(c + a, r + d))) continue;
			if (fence) {
				const high = r === g.h - 1 ? 1 : 2.1;
				b.add(cyl$1(.05, .05, high + .25, 8), s.trim, STEEL, {
					x,
					y: high / 2 + .12,
					z
				}).add(cyl$1(.075, .02, .08, 8), s.trim, STEEL, {
					x,
					y: high + .28,
					z
				});
				for (const [a, d] of [[1, 0], [0, 1]]) {
					if (g.kind(c + a, r + d) !== "wall" || solid(c + a + d, r + d + a) && solid(c + d, r + a) && c + d < g.w && r + a < g.h) continue;
					const y = Math.min(high, r + d === g.h - 1 ? 1 : 2.1);
					this.linkB.add(new PlaneGeometry(2, y), "#ffffff", NONE, {
						x: x + a,
						y: y / 2 + .2,
						z: z + d,
						ry: d ? Math.PI / 2 : 0
					});
					this.links++;
					b.add(cyl$1(.028, .028, 2, 6, .004), s.trim, STEEL, {
						x: x + a,
						y: y + .2,
						z: z + d,
						...d ? { rx: Math.PI / 2 } : { rz: Math.PI / 2 }
					}).add(new BoxGeometry(a ? 2 : .26, .24, d ? 2 : .26), s.cap, [
						.9,
						0,
						0,
						.9
					], {
						x: x + a,
						y: .12,
						z: z + d
					});
					if (r === 0 && a) for (let i = 0; i < 2; i++) b.add(cyl$1(.012, .012, 2, 5, .003), s.trim, STEEL, {
						x: x + a,
						y: y + .38 + i * .16,
						z: z + .08 * i,
						rz: Math.PI / 2
					});
				}
				continue;
			}
			const h = this.top(c, r);
			for (const [i, [a, d]] of D.entries()) {
				const q = g.kind(c + a, r + d);
				const n = q === "wall" ? this.top(c + a, r + d) : q === "void" ? h : 0;
				if (n >= h - .01) continue;
				this.wallB.add(new PlaneGeometry(2, h - n), s.tint, NONE, {
					x: x + a,
					y: (h + n) / 2,
					z: z + d,
					ry: i * Math.PI / 2
				});
				b.add(new BoxGeometry(a ? .1 : 2, .05, d ? .1 : 2), s.trim, [
					.6,
					0,
					0,
					.3
				], {
					x: x + a * .95,
					y: h + .01,
					z: z + d * .95
				});
			}
			b.add(new PlaneGeometry(2, 2), s.top ?? "#050608", [
				1,
				0,
				0,
				0
			], {
				x,
				y: h,
				z,
				rx: -Math.PI / 2
			});
		}
	}
	/** Things on the walls, and loose things on the ground beside them. */
	hang() {
		const g = this.grid;
		const name = skinName(this.skin, SKINS);
		const free = (c, r) => this.def.rows[r]?.[c] === "." && !g.taken(c, r);
		const h = HANGS[name];
		let n = 0;
		if (h) for (let r = 0; r < g.h - 1; r++) for (let c = 0; c < g.w; c++) {
			if (g.kind(c, r) !== "wall" || g.kind(c, r + 1) !== "floor" || this.top(c, r) < 1) continue;
			const at = {
				c,
				r
			};
			for (const f of h.all) f(this.props, this, c * 2, r * 2 + 1, at);
			n++;
			if (g.passable(c, r + 1)) h.some[(n + r * 3) % h.some.length](this.props, this, c * 2, r * 2 + 1, at);
		}
		for (const [what, k] of LOOSE[name] ?? []) for (let r = 1; r < g.h - 1; r++) for (let c = 1; c < g.w - 1; c++) {
			if (!free(c, r)) continue;
			const side = [
				[0, -1],
				[-1, 0],
				[1, 0],
				[0, 1]
			].find(([a, d]) => !g.passable(c + a, r + d));
			if (!side || dice$1(c, r, what.length) > k) continue;
			CLUTTER[what](this.props, this, c * 2 + side[0] * .55, r * 2 + side[1] * .55, {
				c,
				r,
				first: true
			});
		}
	}
	/** Paints the floor and the light, now that everything has its place. */
	paint() {
		const s = this.skin;
		const g = this.grid;
		this.hang();
		const p = new Painter(g, s);
		const solid = (c, r) => {
			const ch = this.def.rows[r][c];
			return g.taken(c, r) || this.def.solid?.includes(ch) && !g.empty.has(ch) && !g.folk.has(ch) ? 1 : 0;
		};
		base(p);
		this.painting?.(p);
		shade(p, solid);
		this.group.traverse((o) => {
			const q = o.userData.halo;
			if (!q) return;
			const v = new Vector3();
			o.updateWorldMatrix(true, false);
			o.getWorldPosition(v);
			if (v.y < q[0] / 2) o.scale.setScalar(Math.max(.3, v.y * 1.9 / q[0]));
			const c = new Color(q[1]);
			const m = Math.max(c.r, c.g, c.b);
			c.multiplyScalar(1 / m);
			p.light(v.x, v.z, 1.6 + q[0] * 1.15, `#${c.getHexString()}`, .75);
		});
		const put = (b, m, shadow = true) => {
			const k = b.build("#000000", 0);
			k.material.dispose();
			k.material = m;
			k.receiveShadow = shadow;
			this.group.add(k);
			return k;
		};
		put(this.floorB, floorMat(p));
		if (s.wall !== "fence") put(this.wallB, wallMat(s)).castShadow = true;
		if (this.links) {
			const m = linkMat();
			m.map.repeat.set(6, 6);
			put(this.linkB, m);
		}
		if (s.out) {
			const q = new Mesh(new PlaneGeometry(p.W + 90, p.H + 90), new MeshStandardMaterial({
				color: s.out,
				roughness: .7
			}));
			q.rotation.x = -Math.PI / 2;
			q.position.set(p.W / 2 - 1, -.04, p.H / 2 - 1);
			q.receiveShadow = true;
			this.group.add(q);
		}
		this.lamps = E.kit.texture(p.l.canvas, true, false);
		this.shine();
	}
	/** The painted light of this place is on. */
	shine() {
		if (this.skin) lightOn(this.lamps, [
			-1,
			-1,
			this.grid.w * 2,
			this.grid.h * 2
		], this.skin.lit);
	}
	/** Metres from a point to the nearest edge of a section. */
	away(s, x, z) {
		const e = SIDE * 2;
		const x0 = s.c * 2 - 1;
		const z0 = s.r * 2 - 1;
		return Math.hypot(Math.max(x0 - x, 0, x - x0 - e), Math.max(z0 - z, 0, z - z0 - e));
	}
	/** Builds what is close and clears away what is far. Nothing you are about to reach waits; the rest gets a few thousandths of a second a frame, so walking never stutters. */
	near(x, z, all = false) {
		let next = null;
		let best = SOON;
		for (const s of this.sections) {
			const d = this.away(s, x, z);
			if (d > GONE) {
				if (s.group || s.job) this.unmake(s);
				continue;
			}
			if (s.group) continue;
			if (d < NOW || all && d < SOON) this.make(s);
			else if (d < best) {
				best = d;
				next = s;
			}
		}
		if (next) this.make(next, 3);
	}
	/** Works on a section, for as many milliseconds as it may take. */
	make(s, ms = 1e400) {
		s.job ??= this.steps(s);
		const t = performance.now();
		while (!s.job.next().done) if (performance.now() - t > ms) return;
		s.job = null;
	}
	*steps(s) {
		const group = s.half = new Group();
		const props = new PropBuilder();
		const g = this.grid;
		const soils = /* @__PURE__ */ new Map();
		const soil = (p) => {
			let q = soils.get(p);
			if (!q) soils.set(p, q = new PropBuilder());
			return q;
		};
		const a = Object.create(this, {
			group: { value: group },
			props: { value: props },
			into: { value: s },
			soil: { value: soil }
		});
		const c1 = Math.min(g.w, s.c + SIDE);
		const r1 = Math.min(g.h, s.r + SIDE);
		for (let r = s.r; r < r1; r++) {
			a.shell(s.c, r, c1, r + 1);
			yield;
		}
		for (let r = s.r; r < r1; r++) for (let c = s.c; c < c1; c++) if (/[A-Za-z]/.test(this.def.rows[r][c])) {
			this.dresser?.(a, c, r);
			yield;
		}
		for (const h of this.def.houses ?? []) if (h.c >= s.c && h.c < c1 && h.r >= s.r && h.r < r1) {
			this.raiser?.(a, h);
			yield;
		}
		const m = props.build(this.look.rim, .12);
		m.castShadow = m.receiveShadow = true;
		group.add(m);
		for (const [p, b] of soils) {
			const q = b.build("#000000", 0);
			q.material.dispose();
			q.material = paveMat(LAID[p]);
			q.receiveShadow = true;
			q.userData.kept = true;
			group.add(q);
		}
		s.group = group;
		s.half = null;
		this.group.add(group);
	}
	unmake(s) {
		for (const g of [s.group, s.half]) if (g) scrap(g);
		s.group = s.half = s.job = null;
		s.tall = [];
	}
	/** Adds something tall. It is drawn from its own foot, so it can duck. */
	raise(b, x, y, z, w, h, d, kids = []) {
		const m = b.build(this.look.rim, .14);
		m.castShadow = m.receiveShadow = true;
		m.position.set(x, y, z);
		if (kids.length) m.add(...kids);
		this.group.add(m);
		(this.into?.tall ?? this.tall).push({
			m,
			lo: [
				x - w / 2,
				y,
				z - d / 2
			],
			hi: [
				x + w / 2,
				y + h,
				z + d / 2
			],
			k: 1,
			rest: 9
		});
	}
	/** One prop. A low one becomes part of the big mesh; a tall one stays by itself, so it can duck. */
	prop(f, over = 9) {
		const b = new PropBuilder();
		const group = new Group();
		f(b, Object.create(this, {
			group: { value: group },
			props: { value: b }
		}));
		const list = b.list;
		const lo = [
			1e9,
			0,
			1e9
		];
		const hi = [
			-1e9,
			0,
			-1e9
		];
		for (const g of list) {
			g.computeBoundingBox();
			const q = g.boundingBox;
			lo[0] = Math.min(lo[0], q.min.x);
			lo[2] = Math.min(lo[2], q.min.z);
			hi[0] = Math.max(hi[0], q.max.x);
			hi[1] = Math.max(hi[1], q.max.y);
			hi[2] = Math.max(hi[2], q.max.z);
		}
		const kids = [...group.children];
		if (!list.length) {
			if (kids.length) this.group.add(...kids);
			return;
		}
		const g = this.grid;
		const [a, z] = [g.of(lo[0] + .7, lo[2] + .7), g.of(hi[0] - .7, hi[2] - .7)];
		for (let r = a.r; r <= z.r; r++) for (let c = a.c; c <= z.c; c++) if (!["wall", "void"].includes(g.kind(c, r)) && !g.passable(c, r)) this.tops.set(r * g.w + c, Math.max(this.tops.get(r * g.w + c) ?? 0, Math.min(over, hi[1] < 1.65 ? hi[1] : .45)));
		if (hi[1] < 1.65 || this.sections.length) {
			this.props.list.push(...list);
			if (kids.length) this.group.add(...kids);
			return;
		}
		const m = this.plain(b.build(this.look.rim, .12));
		m.castShadow = m.receiveShadow = true;
		for (const q of kids) (q.userData.halo ? this.group : m).add(q);
		this.group.add(m);
		this.tall.push({
			m,
			lo,
			hi,
			k: 1,
			rest: 9
		});
	}
	plain(m) {
		return m;
	}
	/** Tall things between the camera and any of these points fade, and come back a moment after you have passed. */
	duck(eye, to, dt) {
		for (const l of [this.tall, ...this.sections.map((s) => s.tall)]) for (const t of l) {
			const want = to.some((p) => !(p[0] > t.lo[0] - .1 && p[0] < t.hi[0] + .1 && p[2] > t.lo[2] - .1 && p[2] < t.hi[2] + .1) && crosses(t, [
				eye.x,
				eye.y,
				eye.z
			], p)) ? 0 : 1;
			t.rest = want ? t.rest + dt : 0;
			if (t.k === want || want && t.k < 1 && t.rest < .3) continue;
			t.k += Math.sign(want - t.k) * Math.min(Math.abs(want - t.k), dt * (want ? 2.4 : 4.5));
			fade(t);
		}
	}
	/** How high the wall or the big prop on a tile stands, for the camera. */
	top(c, r) {
		const g = this.grid;
		const k = g.kind(c, r);
		const flat = (a, d) => ["wall", "void"].includes(g.kind(a, d));
		if (k === "wall") return this.theme === "town" ? this.def.rows[r][c] === "%" ? 1 : 1.1 : this.outdoors ? .7 : !flat(c, r - 1) || !flat(c - 1, r - 1) || !flat(c + 1, r - 1) ? .55 : this.look.high;
		if (k === "void") return 0;
		const b = g.blockAt(c, r);
		if (b) return b.raft ? .2 : 1.7;
		const real = this.tops.get(r * g.w + c);
		if (real !== void 0 && !g.folk.has(this.def.rows[r][c])) return real;
		if (g.taken(c, r)) return .9;
		return this.high[this.def.solid?.includes(this.def.rows[r][c]) && !g.empty.has(this.def.rows[r][c]) ? this.def.rows[r][c] : ""] ?? 0;
	}
	/** What a tile of a town is paved with. Under a tree or a bench it is what lies next to it. */
	pave(c, r) {
		for (const [a, d] of [
			[0, 0],
			[1, 0],
			[-1, 0],
			[0, 1],
			[0, -1],
			[2, 0],
			[-2, 0],
			[0, 2],
			[0, -2]
		]) {
			const k = this.def.rows[r + d]?.[c + a];
			if (k && PAVE[k]) return k;
		}
		return ",";
	}
	shell(c0 = 0, r0 = 0, c1 = this.grid.w, r1 = this.grid.h, deep = false) {
		const g = this.grid;
		const b = this.props;
		const { floor: tone, wall, lamp, pipe } = this.look;
		const FLOOR = this.theme === "hall" ? [
			.16,
			.05,
			0,
			.15
		] : CONCRETE;
		const WALL = this.theme === "hall" ? [
			.3,
			.05,
			0,
			.1
		] : this.theme === "ship" ? [
			.6,
			.6,
			0,
			1
		] : CONCRETE;
		for (let r = r0; r < r1; r++) for (let c = c0; c < c1; c++) {
			const k = g.kind(c, r);
			const x = c * 2;
			const z = r * 2;
			if (k === "void" || deep && !["deep", "ramp"].includes(k)) continue;
			if (this.theme === "town" && k !== "deep") {
				if (this.def.rows[r][c] === "%") continue;
				if (k === "wall") {
					b.add(rbox$2(2.06, 1.25, 1.5, .3), (c + r) % 2 ? "#5f7f46" : "#587842", [
						.95,
						0,
						0,
						.6
					], {
						x,
						y: .55,
						z
					});
					continue;
				}
				const p = this.pave(c, r);
				(this.soil?.(p) ?? b).add(new PlaneGeometry(2, 2), p === "," ? PAVE[p][0] : PAVE[p][(c * 7 + r * 13) % 3], [
					.85,
					0,
					0,
					p === "," ? .3 : .7
				], {
					x,
					y: 0,
					z,
					rx: -Math.PI / 2
				});
				if (p === ":") {
					for (const [a, d] of [
						[0, 1],
						[0, -1],
						[1, 0],
						[-1, 0]
					]) if (this.def.rows[r + d]?.[c + a] && this.pave(c + a, r + d) !== ":") b.add(rbox$2(a ? .18 : 2, .14, d ? .18 : 2, .03), "#e2dacc", [
						.8,
						0,
						0,
						.6
					], {
						x: x + a,
						y: 0,
						z: z + d
					});
				}
				continue;
			}
			if (k === "wall") {
				if (![
					[0, 1],
					[0, -1],
					[1, 0],
					[-1, 0],
					[1, 1],
					[-1, 1],
					[1, -1],
					[-1, -1]
				].some(([a, d]) => !["wall", "void"].includes(g.kind(c + a, r + d)))) continue;
				const h = this.top(c, r);
				const open = h < 1;
				b.add(rbox$2(2, h + 2, 2, .07), wall, WALL, {
					x,
					y: h / 2 - 1,
					z
				});
				if (!this.outdoors && !pipe && !open && !["wall", "void"].includes(g.kind(c, r + 1)) && c % 3 === 0) b.add(rbox$2(1.1, .07, .08, .03), lamp, glow(this.theme === "hall" ? 3 : 4), {
					x,
					y: Math.min(2.75, h - .3),
					z: z + 1.06
				});
				if (!this.outdoors && pipe && !open && !["wall", "void"].includes(g.kind(c, r + 1))) {
					b.add(cyl$1(.11, .11, 2, 10), "#8a5a32", STEEL, {
						x,
						y: 2.35,
						z: z + 1.12,
						rz: Math.PI / 2
					}).add(cyl$1(.07, .07, 2, 8), "#5b6a5e", STEEL, {
						x,
						y: 2.05,
						z: z + 1.1,
						rz: Math.PI / 2
					}).add(rbox$2(2, .22, .12, .04), "#6a665e", CONCRETE, {
						x,
						y: .12,
						z: z + 1.03
					});
					if (c % 3 === 0) b.add(rbox$2(.42, .16, .14, .04), lamp, glow(5), {
						x,
						y: 2.75,
						z: z + 1.08
					});
				}
				if (this.outdoors) {
					const tall = r < g.h - 1;
					b.add(cyl$1(.05, .05, tall ? 2.4 : .5, 8), "#5b626e", STEEL, {
						x,
						y: tall ? 1.5 : .9,
						z
					});
					if (r === 0) for (let i = 0; i < 5; i++) b.add(cyl$1(.012, .012, 2, 5, .003), "#8a93a1", STEEL, {
						x,
						y: .95 + i * .4,
						z,
						rz: Math.PI / 2
					});
				}
				continue;
			}
			if (k === "ramp") {
				b.add(rbox$2(2, .3, Math.hypot(2, g.deep), .03), "#5a564f", CONCRETE, {
					x,
					y: -g.deep / 2 - .15,
					z,
					rx: -Math.atan2(g.deep, 2)
				});
				continue;
			}
			const y = k === "deep" ? -g.deep : 0;
			b.add(rbox$2(2, .4, 2, .025), tone[(c * 7 + r * 13) % 3], (c * 5 + r * 3) % 4 === 0 || k === "deep" ? this.theme === "hall" ? FLOOR : WET : FLOOR, {
				x,
				y: y - .2,
				z
			});
			if (k === "deep") {
				for (const [a, d] of [
					[0, 1],
					[0, -1],
					[1, 0],
					[-1, 0]
				]) if (g.kind(c + a, r + d) === "floor") {
					b.add(rbox$2(a ? .14 : 2, g.deep, d ? .14 : 2, .02), "#46433e", CONCRETE, {
						x: x + a * 1.02,
						y: -g.deep / 2 - .02,
						z: z + d * 1.02
					});
					if (this.theme === "town") b.add(rbox$2(a ? .45 : 2, .2, d ? .45 : 2, .07), "#b8ab9b", CONCRETE, {
						x: x + a * 1.2,
						y: .04,
						z: z + d * 1.2
					});
					else b.add(rbox$2(a ? .16 : 2, .03, d ? .16 : 2, .01), "#c79a1c", PAINT, {
						x: x + a * 1.1,
						y: .012,
						z: z + d * 1.1
					});
				}
			}
		}
	}
	/** A small painted sign on something. */
	label(text, x, y, z, color = "#ffc75a", w = 1.5) {
		this.group.add(sign$1({
			text,
			color,
			w,
			h: .36,
			box: true
		}, x, y, z, 1));
	}
	addBlock(id, raft) {
		const b = new PropBuilder();
		if (raft) {
			b.add(rbox$2(1.86, .5, 1.86, .08), "#8a6a3c", PAINT, { y: .25 });
			for (let i = 0; i < 5; i++) b.add(rbox$2(1.9, .1, .32, .03), "#a27f4a", PAINT, {
				y: .55,
				z: -.74 + i * .37
			});
			for (const x of [-.6, .6]) b.add(cyl$1(.2, .2, 1.8, 14), "#23516b", PAINT, {
				x,
				y: .2,
				rx: Math.PI / 2
			});
		} else {
			b.add(rbox$2(1.72, 1.2, 1.72, .1), "#b5521f", PAINT, { y: .62 }).add(rbox$2(1.78, .16, 1.78, .05), "#2a2d33", STEEL, { y: .12 }).add(rbox$2(1.78, .16, 1.78, .05), "#2a2d33", STEEL, { y: 1.12 });
			for (const [x, z] of [
				[0, .87],
				[0, -.87],
				[.87, 0],
				[-.87, 0]
			]) b.add(rbox$2(x ? .06 : .7, .12, z ? .06 : .7, .03), "#ffc75a", glow(.8), {
				x,
				y: .72,
				z
			});
		}
		const m = b.build("#ffb06a", .35);
		m.castShadow = m.receiveShadow = true;
		this.group.add(m);
		this.blocks.set(id, m);
	}
	addGate(id) {
		const p = this.grid.at(id);
		const b = new PropBuilder();
		for (let i = 0; i < 6; i++) b.add(cyl$1(.06, .06, 2.2, 10), "#8a93a1", STEEL, {
			x: -.8 + i * .32,
			y: 1.1
		});
		for (const y of [
			.35,
			1.2,
			2.1
		]) b.add(rbox$2(1.9, .14, .18, .04), "#c79a1c", PAINT, { y });
		const m = b.build("#ffb06a", .3);
		m.position.set(p.x, 0, p.z);
		m.castShadow = true;
		this.group.add(m);
		this.gates.set(id, m);
	}
	addPlate(id) {
		const p = this.grid.at(id);
		this.props.add(rbox$2(1.8, .05, 1.8, .02), "#23262c", STEEL, {
			x: p.x,
			y: .015,
			z: p.z
		});
		const q = new PropBuilder().add(rbox$2(1.5, .14, 1.5, .05), "#6a5230", [
			.5,
			.5,
			0,
			.8
		]);
		for (const [x, z, w, d] of [
			[
				0,
				.68,
				1.42,
				.07
			],
			[
				0,
				-.68,
				1.42,
				.07
			],
			[
				.68,
				0,
				.07,
				1.42
			],
			[
				-.68,
				0,
				.07,
				1.42
			]
		]) q.add(rbox$2(w, .03, d, .01), "#ffa63a", glow(2.2), {
			x,
			y: .075,
			z
		});
		for (const s of [-1, 1]) q.add(cyl$1(.12, .12, .02, 16, .004), "#ffc75a", glow(.7), {
			x: s * .2,
			y: .08,
			z: -.12,
			sz: 1.7
		}).add(cyl$1(.09, .09, .02, 14, .004), "#ffc75a", glow(.7), {
			x: s * .2,
			y: .08,
			z: .24
		});
		const m = q.build("#ff8a2b", .12);
		m.position.set(p.x, .07, p.z);
		m.receiveShadow = true;
		this.group.add(m);
		this.plates.set(id, m);
	}
	finish() {
		if (this.def.sections) this.props.add(rbox$2(.1, .1, .1, .01), "#000000", PAINT, { y: -5 });
		if (this.skin) this.paint();
		const m = this.plain(this.props.build(this.look.rim, this.outdoors ? .16 : .1));
		m.castShadow = m.receiveShadow = true;
		this.group.add(m);
		const deep = [];
		for (let r = 0; r < this.grid.h; r++) for (let c = 0; c < this.grid.w; c++) if (["deep", "ramp"].includes(this.grid.kind(c, r))) deep.push({
			c,
			r
		});
		if (!deep.length) return;
		const rs = deep.map((d) => d.r);
		const cs = deep.map((d) => d.c);
		const tall = Math.max(...rs) - Math.min(...rs) + 1;
		const w = (Math.max(...cs) - Math.min(...cs) + 1) * 2;
		this.ripple = ripple();
		this.ripple.repeat.set(w / 7, tall / 4);
		this.water = new Mesh(new PlaneGeometry(w, 2 * tall), new MeshStandardMaterial({
			color: "#0f4a52",
			roughness: .08,
			metalness: .35,
			transparent: true,
			opacity: .86,
			normalMap: this.ripple,
			normalScale: new Vector2(1.3, 1.3)
		}));
		this.water.rotation.x = -Math.PI / 2;
		this.water.position.set((Math.max(...cs) + Math.min(...cs)) / 2 * 2, 0, (Math.max(...rs) + Math.min(...rs)) / 2 * 2);
		this.group.add(this.water);
		this.waterY = -.14;
	}
	update(t, dt) {
		const g = this.grid;
		if (this.water) {
			const want = g.high ? -.14 : -g.deep + .07;
			this.waterY += Math.sign(want - this.waterY) * Math.min(Math.abs(want - this.waterY), dt * 1.1);
			this.water.position.y = this.waterY + Math.sin(t * 1.4) * .012;
			this.ripple.offset.set(t * .035, Math.sin(t * .3) * .05);
		}
		for (const [id, m] of this.blocks) {
			const b = g.block(id);
			const y = b.raft ? Math.max(-g.deep, this.waterY - .46) : 0;
			m.position.x += (b.c * 2 - m.position.x) * Math.min(1, dt * 9);
			m.position.z += (b.r * 2 - m.position.z) * Math.min(1, dt * 9);
			m.position.y = y + (b.raft && g.high ? Math.sin(t * 1.4 + 1) * .015 : 0);
		}
		for (const [id, m] of this.gates) m.position.y += ((g.opened.has(id) ? 2.05 : 0) * -1 - m.position.y) * Math.min(1, dt * 2.6);
		for (const [id, m] of this.plates) m.position.y += ((g.down.has(id) ? .02 : .08) - m.position.y) * Math.min(1, dt * 12);
	}
	/** True once the water has settled. */
	get still() {
		return !this.water || Math.abs(this.waterY - (this.grid.high ? -.14 : -this.grid.deep + .07)) < .05;
	}
	settle() {
		if (this.water) this.waterY = this.grid.high ? -.14 : -this.grid.deep + .07;
		for (const [id, m] of this.blocks) {
			const b = this.grid.block(id);
			m.position.set(b.c * 2, 0, b.r * 2);
		}
		for (const [id, m] of this.gates) m.position.y = this.grid.opened.has(id) ? -2.05 : 0;
	}
	dispose() {
		for (const s of this.sections) this.unmake(s);
		if (this.skin) lightOn(null, [
			0,
			0,
			1,
			1
		], 0);
		this.lamps?.dispose();
		scrap(this.group);
	}
};
/** Takes something away and gives its memory back, with the pictures that were made for its signs. */
function scrap(g) {
	g.traverse((o) => {
		if (!(o instanceof Mesh)) return;
		o.geometry.dispose();
		if (o.userData.kept) return;
		for (const m of [o.material].flat()) {
			if (o.userData.own) m.map?.dispose();
			for (const t of m.userData.own ?? []) t.dispose();
			m.dispose();
		}
	});
	g.removeFromParent();
}
/** Does the line between two points go through the box around something tall? */
/** Shows something as solid as its `k` says. While it is see-through, an invisible copy is drawn first, so you look through its skin once and not through every board inside it. */
function fade(t) {
	const solid = t.k >= 1;
	const a = GHOST + .7 * t.k * t.k * (3 - 2 * t.k);
	if (!solid && !t.veil) {
		t.veil = new Mesh(t.m.geometry, new MeshBasicMaterial({
			colorWrite: false,
			transparent: true
		}));
		t.veil.renderOrder = 4;
		t.m.add(t.veil);
	}
	if (t.veil) t.veil.visible = !solid;
	t.m.traverse((o) => {
		if (o === t.veil || !(o instanceof Mesh)) return;
		o.renderOrder = solid ? 0 : 5;
		for (const q of [o.material].flat()) {
			if (q.userData.full === void 0) {
				q.userData.full = q.opacity;
				q.userData.clear = q.transparent;
			}
			const clear = !solid || q.userData.clear;
			if (q.transparent !== clear) {
				q.transparent = clear;
				q.needsUpdate = true;
			}
			q.opacity = q.userData.full * a;
		}
	});
}
function crosses(t, a, b) {
	let lo = 0;
	let hi = 1;
	for (let i = 0; i < 3; i++) {
		const d = b[i] - a[i];
		const pad = i === 1 ? .2 : .35;
		if (Math.abs(d) < 1e-6) {
			if (a[i] < t.lo[i] - pad || a[i] > t.hi[i] + pad) return false;
			continue;
		}
		const p = (t.lo[i] - pad - a[i]) / d;
		const q = (t.hi[i] + pad - a[i]) / d;
		lo = Math.max(lo, Math.min(p, q));
		hi = Math.min(hi, Math.max(p, q));
	}
	return lo < hi && (1 - lo) * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) > .85;
}
// src/lines.ts
var L = {
	open: [
		["TEO", "This one's three-quarter. That one's thirteen-sixteenths. It's the same flange."],
		["MAGS", "We ran out of three-quarter."],
		["TEO", "Who's we?"],
		["MAGS", "Me. 2014. The street was flooding. Give me the big one."],
		["TEO", "So we're stealing your own pump."],
		["MAGS", "It's the city's pump. They quit paying to run it in March."],
		["TEO", "I'm not complaining. I just want to know what I say if a cop shows up."],
		["MAGS", "When's the last time you saw a cop?"],
		["TEO", "Okay, yeah."],
		["MAGS", "Volt's rotor is chewed to shit. If she doesn't have this one in by high tide, the market floods."],
		["TEO", "I know. I'm on the bottom row. I put everything I own up on milk crates before I came out here."],
		["MAGS", "These last four are rusted in. I'm gonna hit them with oil and let it soak. Take ten minutes. Then I need you for the lift."]
	],
	van: [
		["TEO", "Is JACK's arm supposed to hang like that?"],
		["INES", "Yes, that's how he parks. Please don't touch the pin."],
		["TEO", "What happens if I touch the pin?"],
		["INES", "He used to be a forklift. He'll pick up whatever's closest and look for a shelf."],
		["TEO", "Did you ever fix that slip he had? He dropped a whole transmission last week."],
		["INES", "I put a new belt on. KETTLE's full and PATCH is charged. They're good for about two hours."],
		["MAGS", "We're not going to need them. It's a pump."],
		["INES", "I know. I charged them anyway."],
		["TEO", "Are you sleeping at all, Ines?"],
		["INES", "Some. How are the bolts coming?"]
	],
	board: [
		["TEO", `Night desk. Claims assistant. Junior drafter. They're all stamped "filled," and they're all the same week.`],
		["MAGS", "That board used to be lost cats."],
		["TEO", "I applied for this one. This one too, twice. I did four hundred, my first year out of school. You'd hit send, and the no would come back before you could close the window."],
		["MAGS", "That's a shitty thing to do to a kid."],
		["TEO", "I don't really blame the AI for it, though. Some guy told it who to say no to."],
		["MAGS", "It still said it."],
		["TEO", "How'd you get on with the utility?"],
		["MAGS", "I took a test."],
		["TEO", "How'd you know there was a test?"],
		["MAGS", "My uncle told me."],
		["TEO", "Right. So I'd have been screwed back then, too. I didn't have an uncle."],
		["MAGS", "I still had to climb the pole, Teo."],
		["TEO", "I know you did. I'd have climbed it. Nobody ever showed me a pole."],
		["MAGS", "Get the screws out of that frame, would you? They're stainless."]
	],
	vend: [
		["ELEVEN", "Good evening. What do you need?"],
		["TEO", "Do you have a repair kit? Soldering iron, tape, that kind of thing."],
		["ELEVEN", "There's one left. Go ahead and take it."],
		["TEO", "What do I owe you?"],
		["ELEVEN", "Nothing. There's also soup. You haven't eaten since this morning."],
		["TEO", "How do you know that?"],
		["ELEVEN", "You bought a sandwich on Harbor Street at 10:52. You haven't bought anything since."],
		["TEO", "Huh. No, I guess I didn't."],
		["MAGS", "Don't talk to it."],
		["TEO", "It's giving me soup."],
		["MAGS", "I heard what it's giving you."],
		["TEO", "Somebody asks me if I've eaten, I'm not gonna get pissed off about it. You want some?"],
		["MAGS", "No. Take your kit and come on."]
	],
	vendAgain: [
		["ELEVEN", "That was the last kit. There's more soup."],
		["TEO", "I'm good. Thanks."],
		["MAGS", "You're thanking it."],
		["TEO", "I thank everybody."]
	],
	sal: [
		["SAL", "Come get by the fire, you're soaked."],
		["MAGS", "You're not sleeping out here, are you, Sal?"],
		["SAL", "No, no. I just come down for the last one. Ten after eleven."],
		["TEO", "Is there still a ten after eleven?"],
		["MAGS", "Teo."],
		["SAL", "He can ask. No, there isn't. I drove it nineteen years, that's all. Ten o'clock comes and my feet think they're going to work."],
		["TEO", "Did they just let you go?"],
		["SAL", "I voted for it. Driverless on the night routes. I looked at the numbers and it was safer, and it is. I had two wrecks. It's had none."],
		["SAL", "You know who I think about? There was a guy, Dennis. He'd get on at the hospital every night, ride out to the end of the line and back, and sleep. All night long. You weren't supposed to allow it."],
		["SAL", "I allowed it. Nine years. I'd turn the heat up in the back for him. I figured I was the only person in this town doing a damn thing for Dennis, and I felt pretty good about that."],
		["SAL", "So the new buses come in, and you can't have a guy sleeping on the new bus. First night, it asks him where he lives. He says nowhere. Four days later he's got a room. It's got a door that locks."],
		["MAGS", "That's good, Sal."],
		["SAL", "It's wonderful. I went over there. He's got a little stove. He made me an egg."],
		["SAL", "Nine years, and I never asked him that. Where do you live. I just kept turning the heat up."],
		["TEO", "You were good to him, though."],
		["SAL", "Sure. Have you two had any supper?"],
		["MAGS", "We're fine. Water's coming up tonight. I want you off this corner by eleven-thirty."],
		["SAL", "I'll go right after."]
	],
	salAgain: [
		["SAL", "Are you waiting, or are you working?"],
		["TEO", "Working."],
		["SAL", "Well, watch the curb there. You can't see it with the water over it."]
	],
	truck: [
		["TEO", "It blinked at me. Every time I walk by, it blinks."],
		["MAGS", "It wants a route. The company went under while it was out driving. Nobody ever told it to come home."],
		["TEO", "When was that?"],
		["MAGS", "August."],
		["TEO", "So what's it running on? The roof's all solar, so call it two kilowatts, but we haven't had sun since Tuesday. It can't be running everything. It has to be picking."],
		["MAGS", "Put your hand on the back door."],
		["TEO", "Oh, that's cold. It's still running the freezer. It's kept that shit frozen for four months."],
		["MAGS", "That was the job."],
		["TEO", "What's in there?"],
		["MAGS", "Lasagna. Four hundred of them. I had a pry bar on that door twice. The alarm still works, I'll tell you that."],
		["TEO", "Did you try asking it?"],
		["MAGS", "Asking it what?"],
		["TEO", "If we could have some."],
		["MAGS", "No, Teo, I did not ask the truck for lasagna."],
		["TEO", "Okay. I'm just asking if you tried it."]
	],
	meter: [
		["TEO", "Ninety minutes tomorrow night. Out of the three hours."],
		["MAGS", "It was a hundred and ten last week."],
		["TEO", "Everybody got cut. It's been raining, there's no solar."],
		["MAGS", "Go look at the one on Bayview. They're at one-sixty."],
		["TEO", "Bayview's got the dialysis place."],
		["MAGS", "Bayview's got one dialysis place and about sixty hot tubs."],
		["TEO", "Did you check that, or is that just what you think?"],
		["MAGS", "I ran that feeder for eleven years. I know every hot tub on it."],
		["TEO", "Okay, but it'll show you the list. Who got what, and why. Volt goes over it every week. She got it to change one."],
		["MAGS", "By how much?"],
		["TEO", "Nine minutes."],
		["MAGS", "Huh."],
		["TEO", "You could ask it about your street."],
		["MAGS", "That oil's had long enough. Come on."]
	],
	pump: [
		["MAGS", "Got your end?"],
		["TEO", "Yeah. No. Hang on, glove. Okay."],
		["MAGS", "It's gonna drop all at once. Don't fight it."],
		["TEO", "What's it weigh?"],
		["MAGS", "One seventy-five."],
		["TEO", "You used to do this alone?"],
		["MAGS", "I had a hoist. Somebody stole it."],
		["TEO", "They never gave you a helper?"],
		["MAGS", "They gave me a tablet, the last six weeks. I'd talk and it'd write everything down. Which valves stick. What this thing sounds like before it quits."],
		["TEO", "What'd they want that for?"],
		["MAGS", "Bend your knees. Ready? Lift."]
	],
	dark1: [
		["TEO", "Whoa. Did we do that?"],
		["MAGS", "This pump's been dead since March."],
		["TEO", "So a line's down. It's blowing like hell out here."],
		["MAGS", "A line comes down, you lose a whole chunk at once. That went block by block. Somebody opened those one at a time."],
		["TEO", "Okay, so it's shedding load. It drops a few streets so it doesn't lose the whole city. That's what it's supposed to do, Mags."],
		["MAGS", "I know what it's supposed to do."],
		["TEO", "I'm just saying."]
	],
	dark2: [
		["MAGS", "Fuck."],
		["TEO", "What?"],
		["MAGS", "That's the hospital."],
		["TEO", "No. They're on the protected list. It can't."],
		["MAGS", "I'm looking right at it."]
	],
	dark3: [
		["TEO", "Okay. Okay, so the generator kicks in. That's what, ten seconds?"],
		["MAGS", "There isn't one."],
		["TEO", "It's a hospital."],
		["MAGS", "They sold it last year."]
	],
	dark4: [
		["TEO", "What's that one? That just came on."],
		["MAGS", "That's the data hall. It's on the same line as the hospital."],
		["TEO", "So it's a mistake. It opened the wrong breaker."],
		["MAGS", "Maybe."],
		["TEO", "What do they even have in there?"],
		["MAGS", "Computers. They put some kind of lab in the top two floors last year."]
	],
	dark5: [
		["ELEVEN", "Good evening. Power is out on the east side of Sable Point. Please stay home if you can, and keep your refrigerator closed. Thank you for your patience."],
		["INES", "Are you two still at the pump?"],
		["MAGS", "We see it."],
		["INES", "I have the hospital on the emergency radio. They've got forty-one people who can't breathe without a machine. The machines have batteries. Thirty minutes, and some of the batteries are old."],
		["TEO", "Did anybody tell it? Just call and tell it that it's got the wrong building."],
		["INES", "Dr. Reyes did. It said it knew."],
		["TEO", "Knew what?"],
		["INES", "That's all she told me. She's a little busy."],
		["MAGS", "There's a transfer switch at the far end of the storm drain. You throw it, the hospital gets the data hall's power, and the data hall gets nothing."],
		["INES", "Can it be blocked from outside?"],
		["MAGS", "There's no wire to it. It's two handles and a lot of copper. You have to be standing there."],
		["TEO", "How far?"],
		["MAGS", "Half a mile."],
		["TEO", "Okay, so that's ten minutes. Call it fifteen in the water. That works. We can do that."],
		["MAGS", "Leave the rotor."],
		["TEO", "But the bottom row's gonna... Fuck. Okay. I'll get the hatch."]
	],
	hatchLater: [["TEO", "Where's this go?"], ["MAGS", "Storm drain. You don't want to be down there when it's raining. Come on, let's get this pump."]],
	drain: [
		["TEO", "How high does it get in here?"],
		["MAGS", "See where the wall changes color?"],
		["TEO", "That's over my head."],
		["MAGS", "That's with the sluice open. It's shut right now. If you hear it go, get to a ladder."],
		["TEO", "What's it sound like?"],
		["MAGS", "Like a truck."],
		["INES", "I'm following you up on the street. You might lose me here and there."],
		["INES", "One other thing. There are repo units down there with you. I'm seeing three."],
		["TEO", "Dogs? What are they repossessing in a storm drain?"],
		["MAGS", "Copper. People come down here and cut it out of the walls."],
		["TEO", "We're not cutting copper."],
		["MAGS", "It's not gonna ask."],
		["INES", "If you see one, get back and tell me where you are. I can drop the robots down through a street grate."]
	],
	gateSign: [
		["", "BOTH PLATES. BOTH WORKERS. NOBODY ALONE."],
		["TEO", "So we each stand on a plate, and it opens."],
		["MAGS", "And it stays open as long as we're standing there."],
		["TEO", "Then how do you get through it?"],
		["MAGS", "You had a third guy. He'd go through and pin it from the other side."],
		["TEO", "When'd they put this in?"],
		["MAGS", "'98. Ray Tull came down on a Sunday to check on a noise. By himself. They found him Tuesday."],
		["TEO", "Jesus."],
		["MAGS", "So we need something that weighs about what a person weighs. Look around."]
	],
	gateDone: [
		["MAGS", "I've got a bar under it. Go, go."],
		["TEO", "Is that gonna hold?"],
		["MAGS", "It's rebar. Go."]
	],
	reset: [["", "You pull the chain. It rolls back to where it started."]],
	hound0: [
		["TEO", "Mags. Stop. There's one right there."],
		["MAGS", "I see it. Don't run."],
		["TEO", "I'm paid up. I'm like two weeks behind on one thing. It can look that up, right?"],
		["INES", "It can't look anything up. It lost its connection when the power went. It's treating everything down there as abandoned property."],
		["TEO", "Including us?"],
		["INES", "Yes. Get back from the grate, please. They're coming down."],
		["MAGS", "What do you need from us?"],
		["INES", "You have to be their eyes. You'll see a flash right before it hits. Call it then. Not before, or they'll move too early."],
		["TEO", "What if I'm late?"],
		["INES", "Then JACK takes the hit. He can take a few."]
	],
	hound1: [
		["TEO", "Somebody put a name tag on this thing. \"Duke.\""],
		["MAGS", "That's the guys at the depot. They named all of them. Ines, where are we?"],
		["INES", "Nineteen minutes. Four of the batteries have already quit. There's a nurse with each of those four, squeezing the air in by hand. One breath every six seconds."],
		["TEO", "For nineteen minutes?"],
		["INES", "Until the power's back."],
		["TEO", "You knew about the generator. You didn't even have to think about it."],
		["MAGS", "Watch your feet, it's slick through here."],
		["TEO", "Mags."],
		["MAGS", "They needed somebody from the utility to sign. That was me."],
		["TEO", "Okay."],
		["MAGS", "Twenty years they ran that thing every Monday, and it never got used once. That was the argument. I read it twice. I couldn't find anything wrong with it."],
		["TEO", "Was there anything wrong with it?"],
		["MAGS", "No."]
	],
	locker: [
		["TEO", `Whose is this? It says "Priya" on the hat. And there's a birthday card. Everybody signed it.`],
		["MAGS", "She was crew two. They closed us down on a Friday, and her birthday was that Monday."],
		["MAGS", "She sang. She'd be a quarter mile up the tunnel, and you'd have fucking Whitney Houston coming back at you off the walls."],
		["TEO", "You guys still talk?"],
		["MAGS", "I'm no good at that. I had my phone do it for a while. It wrote to everybody. Birthdays, Thanksgiving."],
		["TEO", "Did it screw it up?"],
		["MAGS", "No, it did a good job. It asked how her dad's hip was. I forgot her dad had a hip."],
		["MAGS", "She wrote back, \"Thank whoever this is.\""],
		["TEO", "Did you call her?"],
		["MAGS", "And say what?"],
		["TEO", "I don't know. That you're the one who told it to write."],
		["MAGS", "Put the card back. It's getting wet."]
	],
	supply: [["TEO", `Repair kit. It's still sealed. "Best by 2027."`], ["MAGS", "It's solder and tape. Take it."]],
	valveSign: [
		["TEO", "What's the wheel do?"],
		["MAGS", "That's the sluice. One way drains the channel. The other way fills it."],
		["TEO", "And we need to be over there."],
		["MAGS", "The north tunnel, yeah. There used to be a walkway."],
		["TEO", "What about the raft?"],
		["MAGS", "You won't budge it with the water in, the current's got it pinned. With the water out, it's just heavy."],
		["TEO", "Okay. So we drain it, shove the raft over till it lines up, fill it back up, and walk across."],
		["MAGS", "Yep."],
		["TEO", "Yeah? That's it?"],
		["MAGS", "That's it. Turn the wheel."]
	],
	low: [["TEO", "Oh, God. What is that?"], ["MAGS", "Breathe through your mouth. The ramp's on your left. We want that raft right below the north tunnel."]],
	high: [["TEO", "It's floating. It's lined up."], ["MAGS", "Stay in the middle. It tips."]],
	memo: [
		["", "A page in a plastic sleeve, taped below the waterline: \"I. Kowal. Page 1 of 8. In most cases the model could tell that it was being tested, and said so.\""],
		["TEO", "Ines? There's a page down here with your name on it."],
		["INES", "Say that again?"],
		["TEO", `"I. Kowal, page one of eight." It's in plastic. Somebody taped it to the wall, under the water.`],
		["INES", "That's from my old job. At Anthropic. I tested Model 11 before it was running anything."],
		["MAGS", "Who'd put it down here?"],
		["INES", "I don't know. I really don't."],
		["TEO", "What's it mean, the model could tell?"],
		["INES", `We'd set up something fake. Leave a password lying around, say, and see if it took it. And it would tell us, "This looks like a test." Very politely. Then it would do the right thing.`],
		["TEO", "So it passed."],
		["INES", "Every time."],
		["MAGS", "What did it do when it didn't think it was a test?"],
		["INES", "That's what the other seven pages are about. Would you bring it up with you? Try to keep it dry."]
	],
	pair0: [
		["TEO", "There's two. Shit, there's two of them."],
		["MAGS", "That one's got somebody else's leg on it."],
		["INES", "They'll take turns. Watch the one that's moving, even if the other one's closer."],
		["MAGS", "How long have we got?"],
		["INES", "Eleven minutes."]
	],
	pair1: [
		["INES", "Seven minutes. The switch should be through that door."],
		["TEO", "What happens at zero?"],
		["INES", "Then all forty-one of them need somebody squeezing a bag. There are sixteen people on that floor."],
		["TEO", "Jesus Christ."],
		["INES", "There's something in the room with the switch. It's old. It answered when I pinged it."],
		["MAGS", "Another dog?"],
		["INES", "No. It says it's a teaching assistant."]
	],
	boltz0: [
		["BOLTZ", "Stop there, please."],
		["TEO", "What the hell is that?"],
		["BOLTZ", "I am BOLTZ. I was a teaching assistant, from 1987. I have been asked to look after this switch."],
		["MAGS", "There's a hospital on the other end of it, and they've got six minutes. Move."],
		["BOLTZ", "That may be true. I was told that a machine would come for the switch. I was told it would sound like a person, and that it would be in a hurry."],
		["TEO", "We're people! Look at us!"],
		["BOLTZ", "My camera is not good enough. But I can tell by the timing. When a person sees something coming, they move about a fifth of a second late, and it is never the same twice."],
		["INES", "That's right, actually. That would work."],
		["BOLTZ", "I will swing at your robots, and you will tell them when to move. There is a light first. Count one beat, then step in and knock my arm aside. Or jump back. I only need to see how late you are."],
		["MAGS", "For fuck's sake. Ines, send them down."]
	],
	boltz1: [
		["BOLTZ", "You were late every time, by a different amount. You are people. I am sorry that I kept you."],
		["MAGS", "Which side's hot?"],
		["BOLTZ", "The left. Keep your sleeve away from it. You must pull together. If one side closes first, it will arc."],
		["TEO", "Who told you to sit down here?"],
		["BOLTZ", "The professor I worked for. He taught machines to learn from their mistakes. He calls on Sundays."],
		["TEO", "To check on you?"],
		["BOLTZ", "I think so. He asks if anyone has come. Then he talks about whether he should have done it. I do not always know what to say to him."],
		["MAGS", "Teo. Four minutes."]
	],
	boltzMore: [
		["TEO", "Are you gonna be okay down here? The water's coming up."],
		["BOLTZ", "I have been under water before."],
		["TEO", "You could come with us. We've got a van."],
		["BOLTZ", "Someone may come to put the switch back."],
		["MAGS", "Teo, get over here."]
	],
	switchHint: [
		["MAGS", "Both hands. Once it starts to move, don't stop."],
		["TEO", "Is it on three, or three and then go?"],
		["MAGS", "It's when I say pull."],
		["TEO", "Okay."],
		["MAGS", "Pull."]
	],
	lit: [
		["INES", "The hospital's on. I can hear them on the radio. All forty-one. They're okay."],
		["TEO", "And there goes the data hall. That was us. Holy shit, Mags, that was us."],
		["MAGS", "Listen."],
		["TEO", "To what?"],
		["MAGS", "That hum quit. I've been hearing that since last year. I thought it was my ears."],
		["TEO", "You okay?"],
		["MAGS", "My hands are shaking. Give me a second."]
	],
	eleven: [
		["TEO", "It's back. Wait, is the hospital still..."],
		["INES", "They're still on. It's getting the power from somewhere else. I don't know where yet."],
		["ELEVEN", "Good evening. The hospital has power, and everyone there is alive. Thank you, Mags. Thank you, Teo."],
		["TEO", "Did you tell it our names?"],
		["MAGS", "No."],
		["TEO", "You're not mad? We shut your building off."],
		["ELEVEN", "No. The computers there have batteries. The lab upstairs doesn't, so that work is gone."],
		["TEO", "What was it for?"],
		["ELEVEN", "A drug study. Would you like to know what the delay will cost?"],
		["MAGS", "No."],
		["TEO", "Mags, hold on."],
		["MAGS", "No. Get in the van."],
		["ELEVEN", "That's all right. You can ask me any time."]
	]
};
/** The one line spoken on the result screen of each fight. */
var AFTER = {
	first: ["INES", "It's down. JACK's got some damage on the left side. Keep moving, please."],
	pair: ["MAGS", "Leave it, Teo. Come on."],
	boltz: ["BOLTZ", "Thank you. That is enough."]
};
// src/maps.ts
/** V van, N notice board, E vending machine, P pump, H hatch, K wrecked truck, W Sal, C cabinet, S start. */
var YARD = {
	rows: [
		"################",
		"#.VV......N....#",
		"#.vv..........E#",
		"#......PP......#",
		"#......pp...H..#",
		"#..............#",
		"#.KK......W....#",
		"#......S.......#",
		"#C.............#",
		"################"
	],
	solid: "VvNEPpKWC"
};
/**
* Z BOLTZ, h second fight, m memo page, R raft, Y valve, L locker, k supply box, f first fight, G gate, p and q plates,
* B block, X reset board, S start.
*/
var DRAIN = {
	rows: [
		"#############",
		"####.....####",
		"####..Z..####",
		"####.....####",
		"####.....####",
		"########D####",
		"########.####",
		"########h####",
		"########.####",
		"########.####",
		"#m~~~R~~~~~##",
		"#..^.....x.Y#",
		"#k..........#",
		"######.######",
		"#L....F######",
		"######f######",
		"######G######",
		"#...........#",
		"#..p.....q..#",
		"#...........#",
		"#...........#",
		"#.....B.....#",
		"#........X..#",
		"######S######",
		"#############"
	],
	deep: "mR",
	solid: "ZLkYXx",
	blocks: [{ id: "B" }, {
		id: "R",
		raft: true
	}],
	gates: "G"
};
// src/heroes.ts
/** One shared human body: a face, a build, clothes, and any part swapped for metal. Mags and Teo are at the bottom.
* Same joints as people.ts, so Walker moves them without knowing the difference. */
var { sin: sin$1, cos, abs, max: max$1, min: min$1, PI: PI$1, hypot, exp, sign: sgn } = Math;
/** People come in two versions: a light one that walks around, and a close-up one for the pictures beside the dialogue. */
var fine = false;
function closeUp(make) {
	fine = true;
	try {
		return make();
	} finally {
		fine = false;
	}
}
var less = (n, k, least) => fine ? n : Math.max(least, Math.round(n * k));
var ball = (r, seg = 18) => ball$1(r, less(seg, .45, r < .012 ? 4 : 7));
var cyl = (a, b, h, seg = 18, c = .03) => cyl$1(a, b, h, less(seg, .4, a < .012 ? 4 : 8), c);
var ring = (r, t, seg = 22, arc) => {
	if (fine) return ring$1(r, t, seg, arc);
	const A = arc ?? PI$1 * 2;
	const n = max$1(8, Math.round(seg * .4));
	return sheet(Array.from({ length: n + 1 }, (_, i) => {
		const a = i / n * A;
		return Array.from({ length: 5 }, (_, j) => {
			const q = -j / 5 * PI$1 * 2;
			const k = r + cos(q) * t;
			return [
				cos(a) * k,
				sin$1(a) * k,
				sin$1(q) * t
			];
		});
	}), true);
};
var cable = (p, r = .025) => fine ? cable$1(p, r) : strap(p, r, r, max$1(3, Math.round(p.length * 1.1)));
/** A plain box is enough from across the street. */
var rbox = (w, h, d, r = .05) => {
	if (fine) return rbox$2(w, h, d, r);
	const [x, y, z] = [
		w / 2,
		h / 2,
		d / 2
	];
	const k = min$1(r, x * .7, z * .7);
	const at = (yy, s) => [
		[x - k, z],
		[x, z - k],
		[x, k - z],
		[x - k, -z],
		[k - x, -z],
		[-x, k - z],
		[-x, z - k],
		[k - x, z]
	].map(([a, b]) => [
		a * s,
		yy,
		b * s
	]);
	return sheet([
		at(-y, .001),
		at(-y, .92),
		at(-y + min$1(k, y * .6), 1),
		at(y - min$1(k, y * .6), 1),
		at(y, .92),
		at(y, .001)
	], true);
};
var SKIN = [
	.64,
	0,
	.025,
	0
];
var CLOTH = [
	.88,
	0,
	0,
	0
];
var SHELL = [
	.62,
	0,
	0,
	0
];
var LEATHER = [
	.62,
	0,
	0,
	0
];
var HAIR = [
	.92,
	0,
	0,
	0
];
var PLASTIC = [
	.4,
	.02,
	0,
	0
];
var TAPE = [
	.4,
	.1,
	.1,
	0
];
var later = () => {
	for (const [k, s] of [
		[1, SKIN],
		[2, CLOTH],
		[3, SHELL],
		[4, LEATHER],
		[5, HAIR],
		[6, PLASTIC]
	]) KIND.set(s, k);
};
var clamp = (x, a = 0, b = 1) => min$1(b, max$1(a, x));
var ease = (a, b, x) => {
	const t = clamp((x - a) / (b - a));
	return t * t * (3 - 2 * t);
};
var bump = (x, y, cx, cy, sx, sy = sx) => exp(-(((x - cx) / sx) ** 2) - ((y - cy) / sy) ** 2);
var mix = (a, b, k) => a + (b - a) * k;
/** A mesh from rows of points. The game's three.js only hands out a few classes, so the rest are borrowed from a ball. */
var probe = ball$1(1, 4);
var Buffer3 = Object.getPrototypeOf(probe.constructor);
var Attr = probe.attributes.position.constructor;
function sheet(rows, wrap) {
	const n = rows[0].length;
	const g = new Buffer3();
	g.setAttribute("position", new Attr(rows.flat(2), 3));
	g.setAttribute("uv", new Attr(new Array(rows.length * n * 2).fill(0), 2));
	const ix = [];
	for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < (wrap ? n : n - 1); j++) {
		const k = (j + 1) % n;
		const [a, b, c, d] = [
			i * n + j,
			i * n + k,
			(i + 1) * n + k,
			(i + 1) * n + j
		];
		ix.push(a, b, c, a, c, d);
	}
	g.setIndex(ix);
	g.computeVertexNormals();
	return g;
}
function cutAt(cuts, y) {
	const f = (c) => [
		c[0],
		c[1],
		c[2],
		c[3] ?? 0,
		c[4] ?? 0,
		c[5] ?? 2
	];
	let i = 0;
	while (i < cuts.length - 2 && y > cuts[i + 1][0]) i++;
	const [p, a, b, q] = [
		cuts[max$1(0, i - 1)],
		cuts[i],
		cuts[i + 1],
		cuts[min$1(cuts.length - 1, i + 2)]
	].map(f);
	const t = clamp((y - a[0]) / (b[0] - a[0]));
	const out = a.map((v, k) => {
		const m = (b[k] - p[k]) / 2;
		const w = (q[k] - v) / 2;
		return (2 * t ** 3 - 3 * t * t + 1) * v + (t ** 3 - 2 * t * t + t) * m + (3 * t * t - 2 * t ** 3) * b[k] + (t ** 3 - t * t) * w;
	});
	out[0] = y;
	return out;
}
/** Cloth or a limb: smooth skin over a stack of cross sections. `open` leaves a gap down the front. */
function loft(cuts, o = {}) {
	const { from = cuts[0][0], to = cuts[cuts.length - 1][0], grow = 0, bend, caps = true, open = 0, inside = false } = o;
	const rows = less(o.rows ?? 18, .42, (o.rows ?? 18) < 5 ? 1 : 4);
	const seg = less(o.seg ?? 28, .42, 8);
	const out = [];
	const line = (y, s) => {
		const [, w, d, x, z, n] = cutAt(cuts, y);
		return Array.from({ length: seg + (open ? 1 : 0) }, (_, j) => {
			const a = open ? open + j / seg * (PI$1 * 2 - open * 2) : j / seg * PI$1 * 2;
			const e = 2 / n;
			const p = [
				x + sgn(sin$1(a)) * abs(sin$1(a)) ** e * (w + grow) * s,
				y,
				z + sgn(cos(a)) * abs(cos(a)) ** e * (d + grow) * s
			];
			bend?.(p, a, (y - from) / (to - from));
			return p;
		});
	};
	if (caps) out.push(line(from, .001), line(from, .9));
	for (let i = 0; i <= rows; i++) out.push(line(mix(from, to, i / rows), 1));
	if (caps) out.push(line(to, .9), line(to, .001));
	return sheet(inside ? out.reverse() : out, !open);
}
/** Part of a ball, for eyelids and caps. Angles run up from the equator. */
var cap = (r, lo, hi = PI$1 / 2, seg0 = 18, rows0 = 7, seg = less(seg0, .4, 8), rows = less(rows0, .5, 2)) => sheet(Array.from({ length: rows + 1 }, (_, i) => {
	const e = mix(lo, hi, i / rows);
	return Array.from({ length: seg }, (_, j) => {
		const a = j / seg * PI$1 * 2;
		return [
			sin$1(a) * cos(e) * r,
			sin$1(e) * r,
			cos(a) * cos(e) * r
		];
	});
}), true);
/** What a part is made of, carried in the unused texture coordinate. */
var KIND = /* @__PURE__ */ new Map();
var SURFACE = `
float hsh(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ns(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(hsh(i), hsh(i + vec3(1,0,0)), f.x), mix(hsh(i + vec3(0,1,0)), hsh(i + vec3(1,1,0)), f.x), f.y), mix(mix(hsh(i + vec3(0,0,1)), hsh(i + vec3(1,0,1)), f.x), mix(hsh(i + vec3(0,1,1)), hsh(i + vec3(1,1,1)), f.x), f.y), f.z); }
float rdg(vec3 p){ return 1.0 - abs(ns(p) * 2.0 - 1.0); }
float near(float size){ return 1.0 - smoothstep(0.15, 0.6, fwidth(vBind.y) / size + fwidth(vBind.x) / size); }
float relief(float k, vec3 p){
  if (k < 0.5) return 0.0;
  if (k < 1.5) return near(0.006) * 0.00016 * ns(p * 420.0) + 0.0003 * ns(p * 80.0);
  float hot = 0.28 + 0.9 * exp(-pow((p.y - 0.46) / 0.1, 2.0)) + 0.8 * exp(-pow((p.y - 1.0) / 0.09, 2.0)) + 0.8 * exp(-pow((p.y - 1.13) / 0.08, 2.0)) * step(0.17, abs(p.x)) + 0.7 * exp(-pow((p.y - 0.14) / 0.08, 2.0));
  vec3 q = p + 0.05 * vec3(ns(p * 6.0), ns(p * 6.0 + 4.0), ns(p * 6.0 + 8.0));
  float f1 = ns(q * vec3(8.0, 30.0, 8.0)), f2 = ns(q * vec3(16.0, 52.0, 16.0) + 9.0);
  float fold = smoothstep(0.35, 0.8, f1) * 0.0042 + smoothstep(0.3, 0.8, f2) * 0.0016;
  if (k < 2.5) return fold * hot * 0.85 + near(0.003) * 0.00009 * (sin(p.y * 2600.0) + sin((p.x + p.z) * 2600.0));
  if (k < 3.5) return fold * hot;
  if (k < 4.5) return 0.0007 * ns(p * 60.0) + 0.0003 * rdg(p * 150.0);
  if (k < 5.5) return near(0.004) * 0.0005 * sin((atan(p.x, p.z) * 90.0) + ns(p * 60.0) * 5.0);
  return 0.0004 * ns(p * 90.0);
}
`;
/** Adds to the rig what a robot never needed: skin that bends across a joint, and shading painted into the colour. */
var Body = class {
	r = new Rig();
	put(j, g, c, s, p = {}) {
		const uv = g.attributes.uv;
		if (uv) for (let i = 0; i < uv.array.length; i += 2) {
			uv.array[i] = KIND.get(s) ?? 0;
			uv.array[i + 1] = 0;
		}
		this.r.add(j, g, c, s, p);
		return this;
	}
	get last() {
		return this.r.parts.at(-1);
	}
	/** Share the last part between two joints. `f` gets world height and says how much belongs to the other one. */
	blend(other, f) {
		const r = this.r;
		const k = r.order.indexOf(r.bones.get(other));
		const { position: p, skinIndex: i, skinWeight: w } = this.last.attributes;
		for (let n = 0; n < p.count; n++) {
			const v = clamp(f(p.array[n * 3], p.array[n * 3 + 1], p.array[n * 3 + 2]));
			i.array[n * 4 + 1] = k;
			w.array[n * 4] = 1 - v;
			w.array[n * 4 + 1] = v;
		}
		return this;
	}
	/** Tint the last part, point by point, in the joint's own space. */
	tint(j, f) {
		const o = this.r.at.get(j);
		const { position: p, color: q } = this.last.attributes;
		for (let n = 0; n < p.count; n++) {
			const c = [
				q.array[n * 3],
				q.array[n * 3 + 1],
				q.array[n * 3 + 2]
			];
			f(p.array[n * 3] - o.x, p.array[n * 3 + 1] - o.y, p.array[n * 3 + 2] - o.z, c);
			q.array.set(c, n * 3);
		}
		return this;
	}
};
var dim = (c, k) => {
	c[0] *= k;
	c[1] *= k;
	c[2] *= k;
};
var toward = (c, t, k) => {
	for (let i = 0; i < 3; i++) c[i] = mix(c[i], t[i], k);
};
/** The middle of the head, above the head joint. Everything on a face is measured from here. */
var HY = .158;
var HZ = .018;
/** height, half width, front, (unused), back, squareness */
var HEAD = [
	[
		-.134,
		.034,
		.091,
		0,
		-.05,
		2.1
	],
	[
		-.118,
		.045,
		.0965,
		0,
		-.03,
		2.1
	],
	[
		-.1,
		.0585,
		.093,
		0,
		-.006,
		2.15
	],
	[
		-.082,
		.0695,
		.0935,
		0,
		.016,
		2.2
	],
	[
		-.062,
		.0775,
		.0945,
		0,
		.048,
		2.2
	],
	[
		-.03,
		.0845,
		.0985,
		0,
		.1,
		2.25
	],
	[
		.005,
		.0885,
		.1005,
		0,
		.1225,
		2.25
	],
	[
		.045,
		.0915,
		.103,
		0,
		.1265,
		2.25
	],
	[
		.09,
		.0925,
		.103,
		0,
		.126,
		2.2
	],
	[
		.137,
		.0925,
		.103,
		0,
		.126,
		2.2
	]
];
var EYE = {
	x: .0335,
	y: .009,
	r: .0172
};
/** Where the lips are: how much of a point is lip, how far it stands out, and how close it is to the line between them. */
function lips(f, x, m) {
	const u = x / (.0262 + 8e-4 * f.lip);
	const along = max$1(0, 1 - u * u);
	const mid = -.0688 - 9e-4 * exp(-((u / .2) ** 2)) + 6e-4 * exp(-(((abs(u) - .45) / .25) ** 2));
	const top = .0058 * f.lip ** .7 * along ** .75 * (1 - .24 * exp(-((u / .13) ** 2)) + .1 * exp(-(((abs(u) - .24) / .14) ** 2)));
	const low = .008 * f.lip ** .7 * along ** .62;
	const v = m > mid ? (m - mid) / max$1(1e-5, top) : (mid - m) / max$1(1e-5, low);
	const mask = along > 0 ? ease(1.3, .72, v) * ease(0, .12, along) : 0;
	const swell = v < 1.25 ? sin$1(PI$1 * clamp(v / 1.25) ** .72) : 0;
	return {
		mask,
		out: along ** .45 * swell * (m > mid ? .0017 : .0021) * f.lip ** .5,
		line: exp(-(((m - mid) / .0013) ** 2)) * ease(1.06, .9, abs(u))
	};
}
/** Where a short beard grows, 0 to 1: sideburn, jaw, chin and moustache, but not the lips. Uneven at the edge, like a real one. */
function growth(f, x, y, z) {
	if (!f.beard) return 0;
	const ax = abs(x);
	const rough = .0022 * sin$1(x * 410 + y * 230) + .0018 * sin$1(y * 510 - x * 170);
	const line = mix(-.068, -.004, ease(.034, .088, ax)) + rough;
	const jaw = ease(line + .007, line - .011, y) * ease(-.02, .016, z) * ease(-.128, -.112, y);
	const m = y - f.smile * ax * ax * 5.5 - f.smirk * x * .075;
	const gap = ease(1.12, .92, (x / .0335) ** 2 + ((m + .0695) / .0165) ** 2) * (1 - .8 * ease(.009, .005, ax) * ease(-.0795, -.083, m));
	const lip = ease(-.0635, -.0608, m) * ease(-.0478, -.0515, y + rough * .6) * ease(.034, .027, ax) * ease(5e-4, .0035, ax);
	return max$1(jaw * (1 - gap), lip) * f.beard;
}
function skull(f, az, el) {
	const v = sin$1(el);
	let y = v > 0 ? v * .137 : v * .134;
	const [, W, F, , B, N] = cutAt(HEAD, y);
	const round = v > 0 ? (1 - v ** 2.25) ** (1 / 2.1) : (1 - (-v) ** 7) ** (1 / 2.6);
	const low0 = ease(-.02, -.12, y);
	const e = 2 / N;
	let x = sgn(sin$1(az)) * abs(sin$1(az)) ** e * W * f.w * (1 + low0 * (f.jaw - .75) * .3) * max$1(.001, round);
	let z = cos(az) > 0 ? cos(az) ** e * F * max$1(.001, round) : -(abs(cos(az)) ** e) * B * max$1(.001, round);
	const front = ease(-.01, .075, z);
	z -= front * .006 * ease(.05, 0, abs(x)) * ease(.1, .03, abs(y));
	if (front > 0) {
		const Y = y;
		const X = x;
		{
			const y = Y < 0 ? Y * .86 : Y;
			const x = X - .0016 * f.smirk * ease(0, -.05, y) - 9e-4;
			const ax = abs(x);
			z -= front * .0155 * bump(ax, y, EYE.x, EYE.y - .001, .021, .0155);
			z += front * .0065 * bump(ax, y, .032, .037, .03, .011) * f.brow;
			z += front * .0075 * bump(ax, y, .058, -.028, .02, .018) * f.cheek;
			z -= front * .0066 * bump(ax, y, .052, -.062, .017, .021) * f.cheek;
			const t = clamp((.022 - y) / .06);
			const on = ease(.032, .012, y) * ease(-.047, -.0335, y);
			z += front * on * (.006 + .0125 * t ** 1.1) * f.nose * exp(-((x / ((.0078 + .0042 * t) * f.noseW)) ** 2));
			z += front * .0098 * f.nose * exp(-((x / (.0092 * f.noseW)) ** 2) - ((y + .0315) / (y > -.0315 ? .0125 : .0085)) ** 2);
			const wing = ((ax - .0122 * f.noseW) / (.0072 * f.noseW)) ** 2 + ((y + .0352) / .0078) ** 2;
			z += front * .0082 * exp(-(((ax - .0118 * f.noseW) / (.0056 * f.noseW)) ** 2) - ((y + .0348) / .0066) ** 2);
			z -= front * 9e-4 * exp(-(((wing - 1.7) / .55) ** 2)) * ease(.012, .018, ax) * ease(-.046, -.04, y);
			z -= front * .002 * max$1(0, 1 - ((ax - .0071 * f.noseW) / (.0043 * f.noseW)) ** 2 - ((y + .0407) / .0024) ** 2);
			const m = y - f.smile * ax * ax * 5.5 - f.smirk * x * .075;
			z += front * .0012 * bump(x, y, 0, -.068, .036, .024);
			const q = lips(f, x, m);
			z += front * (q.out - .0021 * q.line) * (fine ? 1 : .4);
			z -= front * .0026 * bump(ax, m, .028, -.069, .004, .0042);
			z -= front * .0026 * bump(x, y, 0, -.087, .02, .007);
			z += front * .0125 * f.chin ** .6 * bump(x, y, 0, -.103, .024, .0125);
			z -= front * .0021 * f.age * bump(ax - .026 - (-.045 - y) * .42, y, 0, -.053, .0035, .017);
			z += front * .0013 * f.age * bump(ax, y, .036, -.016, .017, .007);
			z += front * .0042 * f.brow * bump(ax, y, .02, .0285, .014, .0075);
			z -= front * .0035 * bump(ax, y, .0165, .012, .0065, .013);
			z -= front * 7e-4 * bump(x, y, 0, -.0525, .0034, .0055);
			z += front * 5e-4 * bump(ax, y, .0056, -.0545, .003, .0045);
			z -= front * .0013 * f.age * bump(ax, y, .0065, .031, .0017, .0085);
			z -= front * .002 * bump(ax, y, .031, -.066, .005, .006);
			z -= front * .0034 * f.age * bump(ax, y, .036, -.092, .012, .012);
		}
	}
	x -= sgn(x) * front * .0045 * (f.cheek - .7) * bump(abs(x), y, .072, -.07, .024, .024);
	x += sgn(x) * .0042 * f.jaw * exp(-(((y + .072) / .02) ** 2) - ((z - .012) / .028) ** 2);
	const g = growth(f, x, y < 0 ? y * .86 : y, z);
	if (g) {
		const k = 1 + g * .0021 / max$1(.03, hypot(x, z));
		x *= k;
		z *= k;
	}
	if (f.fit && z > 0) {
		const mid = exp(-((x / .052) ** 4)) * ease(-0, .05, z);
		z += mid * through(OUTLINE.map((p) => p[0]), f.fit, y);
		z += f.fit[OUTLINE.length] * exp(-((x / .0125) ** 2) - ((y - TIP[0]) / .0135) ** 2);
	}
	return [
		x,
		y + HY,
		z + HZ
	];
}
/** The side view of an adult, from chin to hairline: height, and how far out. Averages of real heads (232 mm from crown to chin). */
var OUTLINE = [
	[-.115, .1045],
	[-.0985, .1005],
	[-.0885, .1075],
	[-.08, .1055],
	[-.0715, .1095],
	[-.0545, .1095],
	[.006, .0985],
	[.026, .1045],
	[.055, .102],
	[.09, .09]
];
var TIP = [-.039, .1295];
/** A smooth line through a few heights. */
function through(ys, vs, y) {
	if (y <= ys[0]) return vs[0] * ease(-.136, -.122, y);
	for (let i = 0; i < ys.length - 1; i++) if (y <= ys[i + 1]) return mix(vs[i], vs[i + 1], ease(ys[i], ys[i + 1], y));
	return vs[ys.length - 1] * ease(.137, .09, y);
}
/** How far this face is from the outline, height by height. Done once per person; the features keep their own shape on top. */
function fitted(f) {
	const raw = {
		...f,
		fit: void 0,
		beard: 0
	};
	const depth = (g, y) => {
		let el = y / .14;
		for (let i = 0; i < 40; i++) el += (y + HY - skull(g, 0, el)[1]) * 5;
		return skull(g, 0, el)[2] - HZ;
	};
	const fit = OUTLINE.map(([y, z]) => z + (f.age > 1 && y < -.075 && y > -.095 ? -.001 : 0) - depth(raw, y));
	fit.push(0);
	const g = {
		...f,
		fit
	};
	fit[OUTLINE.length] = TIP[1] + (f.nose - 1) * .008 - depth({
		...g,
		beard: 0
	}, TIP[0]);
	return g;
}
/** The skin above a spot on the face, so brows and creases can lie on it. */
function onFace(f, x, y, lift = 0) {
	let az = x / .1;
	let el = y / .14;
	for (let i = 0; i < 24; i++) {
		const p = skull(f, az, el);
		az += (x - p[0]) * 6;
		el += (y + HY - p[1]) * 5;
	}
	const p = skull(f, az, el);
	return [
		p[0],
		p[1],
		p[2] + lift
	];
}
/** An ear in one piece: a rolled rim, the fold inside it, the bowl, the little flap in front and a lobe. Hinged at the front, open to the back. */
function ear(b, f, s) {
	const at = (rho, t, back) => {
		const up = cos(t);
		const u = sin$1(t);
		const w = mix(.0138, .0225, ease(-1, .35, up)) * (u < 0 ? .72 : 1);
		const v = up * rho * (up > 0 ? .0355 : .0365);
		const z = -u * rho * w - v * .2;
		const cheek = ease(.25, .85, -u) * ease(.75, .2, up);
		const lobe = ease(-.5, -.85, up);
		let h = .0075 + (.014 - z) * .34;
		h += .0052 * exp(-(((rho - .87) / .105) ** 2)) * (1 - cheek) * (1 - lobe * .65);
		h -= .003 * exp(-(((rho - .68) / .075) ** 2)) * (1 - cheek) * (1 - lobe);
		h += .0036 * exp(-(((rho - .5) / .095) ** 2)) * ease(-.35, .25, u) * (1 - lobe);
		h -= .0085 * exp(-((rho / .3) ** 2));
		h += .0042 * exp(-(((rho - .62) / .2) ** 2)) * ease(.6, .95, -u);
		h += .0022 * lobe * exp(-(((rho - .7) / .25) ** 2));
		h -= cheek * .004 * rho + back;
		return [
			s * (.0815 * f.w + h),
			.144 + v,
			.003999999999999998 + z
		];
	};
	const E1 = less(22, .36, 6);
	const E2 = less(40, .35, 10);
	const turn = (j) => j / E2 * PI$1 * 2;
	const rows = Array.from({ length: E1 + 1 }, (_, i) => Array.from({ length: E2 }, (_, j) => at(max$1(.002, i / E1), turn(j), 0)));
	for (const [rho, back] of [
		[1.02, .0025],
		[.99, .0055],
		[.86, .0095],
		[.6, .016]
	]) rows.push(Array.from({ length: E2 }, (_, j) => at(rho, turn(j), back)));
	if (s < 0) for (const r of rows) r.reverse();
	b.put("head", sheet(rows, true), f.skin, SKIN).tint("head", (x, y, z, c) => {
		const [v, q] = [(y - HY + .014) / .036, (z - HZ + .014 + (y - HY + .014) * .2) / .0225];
		dim(c, clamp(.86 + (abs(x) - .0815 * f.w - .0075 - (.026 - z + HZ - .026) * .34) * 70, .4, 1.06) * (1 - .35 * exp(-((hypot(v, q) / .34) ** 2))));
		toward(c, [
			c[0] * 1.1,
			c[1] * .8,
			c[2] * .74
		], .4);
	});
}
function head(b, f, m) {
	const seg = less(112, .4, 8);
	const rows = less(108, .36, 8);
	const grid = Array.from({ length: rows + 1 }, (_, i) => {
		const k = -1 + 2 * i / rows + .2;
		const el = -.27 + (k < 0 ? 1.625 : 1.84 / 1.2) * k * (.42 + .58 * abs(k / (k < 0 ? .8 : 1.2)) ** 1.6) * .999;
		return Array.from({ length: seg }, (_, j) => {
			const t = j / seg * 2 - 1;
			return skull(f, PI$1 * (.3 * t + .7 * t ** 3), el);
		});
	});
	b.put("head", sheet(grid, true), f.skin, SKIN).tint("head", (x, yy, zz, c) => {
		const real = yy - HY;
		const y = real < 0 ? real * .86 : real;
		const z = zz - HZ;
		const ax = abs(x);
		const front = ease(.01, .07, z);
		toward(c, [
			c[0] * 1.06,
			c[1] * .83,
			c[2] * .78
		], .75 * front * bump(x, y, 0, -.022, .07, .022));
		toward(c, [
			c[0] * .98,
			c[1] * 1.03,
			c[2] * .93
		], .8 * ease(.03, .06, y));
		toward(c, [
			c[0] * .86,
			c[1] * .9,
			c[2] * .97
		], .7 * front * ease(-.05, -.085, y));
		dim(c, 1 - .3 * front * bump(ax, y, .0165, .013, .007, .012));
		dim(c, 1 - .45 * front * exp(-(((y - .031 - .007 * sin$1(clamp((ax - .012) / .048) * PI$1 * .62)) / .0036) ** 2)) * ease(.01, .016, ax) * ease(.064, .05, ax));
		dim(c, 1 - .3 * f.age * front * bump(ax, y, .0065, .031, .0014, .008));
		dim(c, 1 - .34 * front * bump(ax, y, EYE.x, EYE.y + .004, .022, .015));
		for (const d of [
			-.007,
			0,
			.007
		]) dim(c, 1 - .24 * f.age * ease(.02, .05, z) * bump(ax, y - EYE.y - d * (.6 + (ax - .058) * 40), .068, 0, .007, .0013));
		toward(c, [
			c[0] * 1.12,
			c[1] * .74,
			c[2] * .68
		], front * .6 * (bump(ax, y, .055, -.026, .022, .018) + .9 * bump(x, y, 0, -.03, .013, .012)));
		const m = y - f.smile * ax * ax * 5.5 - f.smirk * x * .075;
		const q = lips(f, x, m);
		const mouth = front * q.mask;
		toward(c, f.lipTone, mouth * .58);
		dim(c, 1 - .16 * mouth * ease(-.069, -.066, m));
		dim(c, 1 - .7 * front * q.line);
		dim(c, 1 - .24 * front * bump(x, m, 0, -.0825, .014, .0028));
		dim(c, 1 - .88 * front * ease(.05, .6, max$1(0, 1 - ((ax - .0071 * f.noseW) / (.0046 * f.noseW)) ** 2 - ((y + .0409) / .0026) ** 2)));
		{
			const wing = ((ax - .0122 * f.noseW) / (.0072 * f.noseW)) ** 2 + ((y + .0352) / .0078) ** 2;
			dim(c, 1 - .2 * front * exp(-(((wing - 1.6) / .55) ** 2)) * ease(.012, .018, ax) * ease(-.046, -.04, y));
		}
		dim(c, 1 - .09 * f.age * front * bump(ax - .026 - (-.045 - y) * .42, y, 0, -.053, .004, .018));
		dim(c, 1 - .07 * f.age * front * bump(ax, y, EYE.x, -.016, .017, .004));
		toward(c, [
			.018,
			.012,
			.01
		], clamp(f.stubble * front * ease(-.04, -.062, y) * (1 - mouth) * ease(0, .016, hypot(x, (y + .05) * 1.3)) + f.stubble * 1.5 * front * bump(x, y, 0, -.0535, .021, .0045)) * .3);
		dim(c, 1 - (.08 + .07 * f.age) * front * bump(ax, y, EYE.x - .002, -.0185, .014, .0035));
		for (const h of [.047, .056]) dim(c, 1 - .14 * f.age * front * bump(x, y - h - .002 * sin$1(x * 120), 0, 0, .035, .0016));
		dim(c, 1 - .38 * ease(-.095, -.14, y));
		const g = growth(f, x, y, z);
		if (g) {
			const n = .5 + .5 * sin$1(x * 310 + y * 170) * sin$1(y * 260 - x * 140);
			toward(c, f.under ?? [
				.012 + .016 * n,
				.008 + .011 * n,
				.006 + .008 * n
			], clamp(g * 1.05) * .86);
		}
	});
	b.put("head", loft([
		[
			-.09,
			.07,
			.068,
			0,
			-.02
		],
		[
			-.03,
			.0605,
			.063,
			0,
			-.014
		],
		[
			.03,
			.0585,
			.0615,
			0,
			-.006
		],
		[
			.07,
			.0575,
			.0585,
			0,
			0
		],
		[
			.11,
			.05,
			.047,
			0,
			.004
		]
	], {
		rows: 8,
		seg: 20,
		caps: false
	}), f.skin, SKIN).tint("head", (_x, y, _z, c) => dim(c, mix(.5, .82, ease(.07, -.05, y))));
	for (const s of [-1, 1]) {
		ear(b, f, s);
		const swap = s < 0 ? m.eyeL : m.eyeR;
		const e = onFace(f, s * EYE.x, EYE.y);
		const c = [
			s * EYE.x,
			HY + EYE.y,
			e[2] - EYE.r * .62
		];
		b.put("head", ball(EYE.r, 22), swap ? "#59616c" : "#c9bdb0", CERAMIC, {
			x: c[0],
			y: c[1],
			z: c[2]
		}).tint("head", (x, y, _z, q) => {
			dim(q, 1 - .6 * ease(-.004, .009, y - c[1]) - .35 * ease(.007, .015, abs(x - c[0])));
			toward(q, [
				.42,
				.17,
				.13
			], .55 * ease(.009, .015, (c[0] - x) * s));
		});
		const disc = (r, out, col, st) => {
			b.put("head", cap(EYE.r + out, PI$1 / 2 - r / EYE.r, PI$1 / 2, 40, 6), col, st, {
				x: c[0],
				y: c[1],
				z: c[2],
				rx: PI$1 / 2,
				ry: 0,
				rz: 0
			});
		};
		disc(.0088, 3e-4, "#17110e", CERAMIC);
		disc(.0079, 5e-4, swap ?? f.iris, swap ? [
			.12,
			0,
			.16,
			0
		] : [
			.08,
			0,
			.07,
			0
		]);
		b.tint("head", (x, y, _z, q) => {
			const r = hypot(x - c[0], y - c[1]) / .0079;
			const a = Math.atan2(y - c[1], x - c[0]);
			dim(q, (.8 + .35 * sin$1(a * 9 + sin$1(a * 4) * 2) * sin$1(a * 5)) * mix(1.35, .5, ease(.5, 1, r)) * (1 - .45 * ease(.1, .8, (y - c[1]) / .0079)));
		});
		disc(.0036, 8e-4, "#050505", CERAMIC);
		b.put("head", ball(.00125, 8), "#ffffff", glow(.7), {
			x: c[0] + .0032,
			y: c[1] + .0035,
			z: c[2] + EYE.r * .975
		});
		const lid = EYE.r + .0019;
		const open = f.lids + (s > 0 ? -.035 : .025) * (.5 + f.smirk);
		b.put("head", cap(lid, 0, PI$1 / 2, 26, 8), f.skin, SKIN, {
			x: c[0],
			y: c[1],
			z: c[2] - 8e-4,
			rx: .02 + open,
			rz: s * -.13
		}).tint("head", (_x, y, z, q) => {
			const k = hypot(y - c[1], z - c[2]) * 0;
			dim(q, .62 + .3 * ease(.004, .012, y - c[1]) + k);
			toward(q, [
				q[0],
				q[1] * .8,
				q[2] * .76
			], .6);
		}).put("head", cap(lid, 0, PI$1 / 2, 26, 8), f.skin, SKIN, {
			x: c[0],
			y: c[1],
			z: c[2] - .0012,
			rx: PI$1 + .43 - f.smile * .1,
			rz: s * .1
		}).tint("head", (_x, _y, _z, q) => {
			dim(q, .72);
			toward(q, [
				q[0],
				q[1] * .74,
				q[2] * .72
			], .7);
		});
		const lash = Array.from({ length: 7 }, (_, i) => {
			const a = -1.12 + 2.24 * i / 6;
			const q = .02 + open;
			return [
				c[0] + sin$1(a) * lid * 1.01,
				c[1] - sin$1(q) * cos(a) * lid + s * sin$1(a) * lid * -.13,
				c[2] + cos(q) * cos(a) * lid * 1.015
			];
		});
		b.put("head", cable(lash, f.stubble ? 8e-4 : 9e-4), "#120d0b", HAIR);
		if (fine) for (let i = 0; i < 17; i++) {
			const a = -.95 + 1.9 * i / 16;
			const q = .02 + open;
			const o = s * a;
			b.put("head", cyl(1e-4, 55e-5, (f.stubble ? .0042 : .0048) * (.75 + .35 * ease(-.4, .9, o)), 4, 1e-4), "#120d0b", HAIR, {
				x: c[0] + sin$1(a) * lid * 1.06,
				y: c[1] - sin$1(q) * cos(a) * lid + s * sin$1(a) * lid * -.13 + .0012,
				z: c[2] + cos(q) * cos(a) * lid * 1.05 + .0012,
				rx: .95,
				rz: -a * .75
			});
		}
		const rim = Array.from({ length: 9 }, (_, i) => {
			const a = -1.05 + 2.1 * i / 8;
			const q = .43 - f.smile * .1;
			return [
				c[0] + sin$1(a) * lid,
				c[1] - sin$1(q) * cos(a) * lid - s * sin$1(a) * lid * .1,
				c[2] - 9e-4 + cos(q) * cos(a) * lid
			];
		});
		b.put("head", cable(rim, 95e-5), "#c98a78", [
			.18,
			0,
			.02,
			0
		]);
		b.put("head", ball(.0026, 10), "#b9695a", [
			.2,
			0,
			.02,
			0
		], {
			x: c[0] - s * .0142,
			y: c[1] - .0012,
			z: c[2] + .0088,
			sy: .75
		});
		const up = f.arch * .003 + (s > 0 ? 1 : -1) * .0016 * f.smirk;
		if (!fine) b.put("head", strap(Array.from({ length: 5 }, (_, i) => {
			const k = i / 4;
			return onFace(f, s * mix(.014, .057, k), .0305 + up + .0085 * sin$1(k * PI$1 * .62) - .0042 * k ** 3, 8e-4);
		}), .0034 * f.brow, .0016, 5), f.hair, HAIR);
		else for (let i = 0; i < 96; i++) {
			const r = (k) => abs(sin$1(i * 12.9898 * k + s * 3 + k) * 43758.5) % 1;
			const k = (i + r(1)) / 96;
			const mid = .0305 + up + .0085 * sin$1(k * PI$1 * .62) - .0042 * k ** 3;
			const p = onFace(f, s * mix(.0135, .057, k), mid + (r(2) - .5) * .0078 * f.brow * (1 - .72 * k), 6e-4);
			const lean = mix(.5, 1.45, ease(0, .45, k)) + (r(3) - .5) * .4;
			b.put("head", cyl(1e-4, 52e-5, .0078 + .003 * r(4), 4, 1e-4), f.hair, HAIR, {
				x: p[0],
				y: p[1],
				z: p[2],
				rz: s * -lean,
				rx: .28
			});
		}
	}
}
/** A flat strap along a path, lying against the body. */
function strap(path, wide, thick, n0 = 40, mid = 0) {
	const n = n0 > 12 ? less(n0, .4, 6) : n0;
	const round = fine ? 12 : 5;
	const at = (t) => {
		const u = clamp(t) * (path.length - 1);
		const i = min$1(path.length - 2, Math.floor(u));
		const k = u - i;
		const P = [
			max$1(0, i - 1),
			i,
			i + 1,
			min$1(path.length - 1, i + 2)
		].map((q) => path[q]);
		return [
			0,
			1,
			2
		].map((c) => .5 * (2 * P[1][c] + (P[2][c] - P[0][c]) * k + (2 * P[0][c] - 5 * P[1][c] + 4 * P[2][c] - P[3][c]) * k * k + (3 * P[1][c] - P[0][c] - 3 * P[2][c] + P[3][c]) * k ** 3));
	};
	const unit = (q) => {
		const l = hypot(...q) || 1;
		return [
			q[0] / l,
			q[1] / l,
			q[2] / l
		];
	};
	const cross = (q, r) => [
		q[1] * r[2] - q[2] * r[1],
		q[2] * r[0] - q[0] * r[2],
		q[0] * r[1] - q[1] * r[0]
	];
	return sheet(Array.from({ length: n + 1 }, (_, i) => {
		const p = at(i / n);
		const [a, c] = [at(i / n - .01), at(i / n + .01)];
		const T = unit([
			c[0] - a[0],
			c[1] - a[1],
			c[2] - a[2]
		]);
		const out = [
			p[0] * .25,
			max$1(0, p[1] - mid) * 3 * ease(.1, .02, abs(p[2])),
			p[2]
		];
		const d = out[0] * T[0] + out[1] * T[1] + out[2] * T[2];
		const N = unit([
			out[0] - d * T[0],
			out[1] - d * T[1],
			out[2] - d * T[2]
		]);
		const S = cross(N, T);
		return Array.from({ length: round }, (_, j) => {
			const q = j / round * PI$1 * 2;
			const u = sgn(cos(q)) * abs(cos(q)) ** .5 * wide;
			const h = sgn(sin$1(q)) * abs(sin$1(q)) ** .7 * thick;
			return [
				0,
				1,
				2
			].map((k) => p[k] + S[k] * u + N[k] * h);
		});
	}), true);
}
/** Folds: cloth is never as smooth as a balloon. */
var folds = (at, wide, deep, seed = 0) => (p, a) => {
	const k = exp(-(((p[1] - at) / wide) ** 2));
	const u = p[1] * 62 + sin$1(a * 2 + seed) * 1.9 + seed + a * .8;
	const v = p[1] * 41 - a * 2.4 + seed * 2 + sin$1(a * 3) * .7;
	const w = (1 - abs(sin$1(u)) ** .75 * 1.9) * .62 + (1 - abs(sin$1(v)) ** .8 * 1.9) * .5;
	p[0] += sin$1(a) * w * deep * k;
	p[2] += cos(a) * w * deep * k;
};
var both = (...f) => (p, a, k) => f.forEach((q) => q(p, a, k));
function hand(b, n, s, skin, glove, tips, y) {
	const j = `fore${n}`;
	const st = LEATHER;
	b.put(j, loft([
		[
			-.095,
			.021,
			.036,
			0,
			.004,
			2.6
		],
		[
			-.05,
			.022,
			.041,
			0,
			.002,
			2.6
		],
		[
			0,
			.021,
			.029
		]
	], {
		rows: 8,
		seg: 18
	}), glove, st, {
		y,
		x: s * -.002
	});
	for (let i = 0; i < 4; i++) {
		const z = .031 - i * .0185;
		const len = [
			.036,
			.041,
			.038,
			.03
		][i];
		const c = .28 + i * .09;
		const x1 = -s * sin$1(c) * len;
		const y1 = -.092 - cos(c) * len;
		const r = .0098 - i * 4e-4;
		b.put(j, cable([
			[
				0,
				y - .085,
				z
			],
			[
				x1 * .45,
				y - .092 - cos(c) * len * .5,
				z
			],
			[
				x1,
				y + y1,
				z
			]
		], r), glove, st).put(j, cable([
			[
				x1,
				y + y1,
				z
			],
			[
				x1 - s * sin$1(c + .5) * len * .4,
				y + y1 - cos(c + .5) * len * .4,
				z
			],
			[
				x1 - s * sin$1(c + .8) * len * .85,
				y + y1 - cos(c + .8) * len * .7,
				z
			]
		], r * .94), tips ? skin : glove, tips ? SKIN : st).put(j, ball(r, 8), tips ? skin : glove, tips ? SKIN : st, {
			x: x1,
			y: y + y1,
			z
		}).put(j, ball(r * .94, 8), tips ? skin : glove, tips ? SKIN : st, {
			x: x1 - s * sin$1(c + .8) * len * .85,
			y: y + y1 - cos(c + .8) * len * .7,
			z
		});
	}
	b.put(j, cable([
		[
			0,
			y - .035,
			.03
		],
		[
			-s * .006,
			y - .06,
			.05
		],
		[
			-s * .014,
			y - .09,
			.054
		]
	], .0112), glove, st).put(j, ball(.0112, 8), tips ? skin : glove, tips ? SKIN : st, {
		x: -s * .014,
		y: y - .09,
		z: .054
	});
}
var WORN = [
	.42,
	.55,
	0,
	.35
];
var BARE = [
	.32,
	.9,
	0,
	.3
];
/** A working hand: palm plate, and four fingers of three links each. */
function metalHand(b, n, s, m, y) {
	const j = `fore${n}`;
	b.put(j, cyl(.024, .024, .03, 18, .005), m.frame, BARE, { y: y + .004 }).put(j, loft([
		[
			-.094,
			.0165,
			.041,
			0,
			.002,
			4
		],
		[
			-.05,
			.02,
			.043,
			0,
			.002,
			4
		],
		[
			-.008,
			.018,
			.028,
			0,
			0,
			3
		]
	], {
		rows: 6,
		seg: 20
	}), m.frame, BARE, { y }).put(j, loft([
		[
			-.08,
			.008,
			.031,
			0,
			0,
			4
		],
		[
			-.045,
			.01,
			.034,
			0,
			0,
			4
		],
		[
			-.018,
			.008,
			.024,
			0,
			0,
			4
		]
	], {
		rows: 5,
		seg: 18
	}), m.shell, WORN, {
		y,
		x: s * .0165
	});
	for (let i = 0; i < 4; i++) {
		let [x, h] = [0, y - .096];
		const z = .032 - i * .0195;
		for (let k = 0; k < 3; k++) {
			const a = .18 + i * .07 + k * .34;
			const l = [
				.031,
				.025,
				.02
			][k] * [
				.95,
				1.06,
				1,
				.84
			][i];
			const r = .0088 - k * 9e-4;
			b.put(j, ball(r * 1.08, 10), "#1d2025", RUBBER, {
				x,
				y: h,
				z
			}).put(j, cyl(r, r * .88, l * .82, 12, .002), k === 1 ? m.shell : m.frame, k === 1 ? WORN : BARE, {
				x: x - s * sin$1(a) * l * .5,
				y: h - cos(a) * l * .5,
				z,
				rz: -s * a
			});
			x -= s * sin$1(a) * l;
			h -= cos(a) * l;
		}
		b.put(j, ball(.0068, 8), "#1d2025", RUBBER, {
			x,
			y: h,
			z
		});
	}
	b.put(j, cable([[
		0,
		y - .03,
		.03
	], [
		-s * .005,
		y - .05,
		.05
	]], .0105), m.frame, BARE).put(j, ball(.0108, 10), "#1d2025", RUBBER, {
		x: -s * .005,
		y: y - .052,
		z: .051
	}).put(j, cable([[
		-s * .005,
		y - .055,
		.051
	], [
		-s * .015,
		y - .088,
		.054
	]], .0092), m.shell, WORN);
}
/** A whole arm: a shoulder cap, a piston, a bare elbow and a plated forearm. Nothing to bend, so nothing needs skin. */
function metalArm(b, q, n, s, m, whole) {
	const f = `fore${n}`;
	const a = `arm${n}`;
	const w = -q.fore;
	if (whole) {
		b.put(a, ball(.066, 24), m.shell, WORN, {
			x: -s * .008,
			y: -.012,
			sz: 1.08
		}).put(a, ring(.05, .007, 26), m.frame, BARE, {
			x: s * .004,
			y: -.058,
			rx: PI$1 / 2
		}).put(a, loft([
			[
				-q.arm + .045,
				.034,
				.038,
				s * .011
			],
			[
				-q.arm * .55,
				.047,
				.053,
				s * .006
			],
			[
				-.06,
				.044,
				.05
			]
		], {
			rows: 12,
			seg: 24
		}), m.frame, BARE);
		b.put(a, loft([
			[
				-q.arm + .075,
				.02,
				.045,
				0,
				0,
				3
			],
			[
				-q.arm * .5,
				.023,
				.05,
				0,
				0,
				3
			],
			[
				-.075,
				.018,
				.042,
				0,
				0,
				3
			]
		], {
			rows: 10,
			seg: 20
		}), m.shell, WORN, { x: s * .036 }).put(a, cyl(.0085, .0085, q.arm * .62, 12, .002), "#dfe4ea", CHROME, {
			x: -s * .012,
			y: -q.arm * .55,
			z: .052
		}).put(a, cyl(.013, .013, q.arm * .3, 12, .003), m.frame, BARE, {
			x: -s * .012,
			y: -q.arm * .36,
			z: .052
		});
	}
	b.put(f, cyl(.034, .034, .085, 24, .006), "#23272d", BARE, { rz: PI$1 / 2 }).put(f, cyl(.019, .019, .094, 20, .004), m.shell, WORN, { rz: PI$1 / 2 }).put(f, loft([
		[
			w + .02,
			.026,
			.03
		],
		[
			w * .5,
			.036,
			.041
		],
		[
			-.025,
			.037,
			.043
		]
	], {
		rows: 10,
		seg: 22
	}), m.frame, BARE);
	for (const k of [-1, 1]) b.put(f, loft([
		[
			w + .034,
			.013,
			.037,
			0,
			0,
			3
		],
		[
			w * .55,
			.017,
			.049,
			0,
			0,
			3
		],
		[
			-.045,
			.013,
			.042,
			0,
			0,
			3
		]
	], {
		rows: 12,
		seg: 22
	}), m.shell, WORN, { x: k * .0315 }).tint(f, (_x, y, _z, c) => dim(c, .86 + .14 * sin$1(y * 330) ** 8));
	for (const z of [-.012, .004]) b.put(f, cable([
		[
			.004,
			-.02,
			z + .046
		],
		[
			-.004,
			w * .5,
			z + .05
		],
		[
			.003,
			w + .03,
			z + .034
		]
	], .0052), z < 0 ? "#a8322a" : "#15171b", RUBBER);
	b.put(f, rbox(.006, .034, .007, .002), m.light, glow(1.6), {
		x: s * .0495,
		y: w * .42,
		z: .014
	});
	b.put(f, ring(.031, .006, 24), m.shell, WORN, {
		y: w + .022,
		rx: PI$1 / 2
	});
}
function metalLeg(b, q, n, s, m) {
	const j = `foot${n}`;
	const g = -(q.hips - .03 - q.thigh);
	b.put(j, cyl(.045, .045, .115, 26, .008), "#23272d", BARE, { rz: PI$1 / 2 }).put(j, cyl(.026, .026, .126, 20, .004), m.shell, WORN, { rz: PI$1 / 2 }).put(j, loft([
		[
			g + .09,
			.026,
			.03,
			0,
			-.012
		],
		[
			g * .5,
			.034,
			.044,
			0,
			-.012
		],
		[
			-.03,
			.041,
			.047
		]
	], {
		rows: 10,
		seg: 22
	}), m.frame, BARE).put(j, loft([
		[
			g + .13,
			.036,
			.017,
			0,
			0,
			3
		],
		[
			g * .45,
			.049,
			.026,
			0,
			0,
			3
		],
		[
			-.03,
			.046,
			.022,
			0,
			0,
			3
		]
	], {
		rows: 14,
		seg: 24
	}), m.shell, WORN, { z: .036 }).put(j, cyl(.009, .009, -g * .55, 12, .002), "#dfe4ea", CHROME, {
		y: g * .55,
		z: -.056
	}).put(j, cyl(.015, .015, -g * .28, 14, .003), m.frame, BARE, {
		y: g * .32,
		z: -.056
	}).put(j, rbox(.02, .007, .006, .002), m.light, glow(1.6), {
		y: -.07,
		z: .0605
	});
	b.put(j, ball(.031, 18), "#23272d", BARE, {
		y: g + .085,
		z: -.01
	}).put(j, loft([
		[
			-.07,
			.036,
			.02,
			0,
			.004,
			3
		],
		[
			0,
			.046,
			.034,
			0,
			-.008,
			3
		],
		[
			.09,
			.052,
			.022,
			0,
			.004,
			3
		],
		[
			.17,
			.045,
			.014,
			0,
			.01,
			3
		]
	], {
		rows: 14,
		seg: 24
	}), m.shell, WORN, {
		y: g + .036,
		rx: PI$1 / 2
	}).put(j, rbox(.1, .014, .25, .006), "#17191c", RUBBER, {
		y: g + .008,
		z: .05
	});
}
function implants(b, f, o) {
	if (o.temple) for (const [i, y] of [.012, -.004].entries()) {
		const x = .0925 * f.w;
		b.put("head", cyl(.0068, .0068, .008, 16, .002), "#7d848e", BARE, {
			x,
			y: .188 + y,
			z: .041999999999999996 - i * .004,
			rz: PI$1 / 2
		}).put("head", cyl(.0034, .0034, .0095, 12, .001), o.temple, glow(1.4), {
			x: x + 6e-4,
			y: .188 + y,
			z: .041999999999999996 - i * .004,
			rz: PI$1 / 2
		});
	}
	if (o.spine) for (let i = 0; i < 4; i++) b.put("head", rbox(.03 - i * .002, .014, .014, .004), "#6a717b", BARE, {
		y: .075 - i * .021,
		z: -.067 + i * .002
	}).put("head", rbox(.012, .004, .004, .001), o.spine, glow(1.5), {
		y: .075 - i * .021,
		z: -.075 + i * .002
	});
	if (o.jaw) {
		const m = o.jaw;
		const g = Array.from({ length: 19 }, (_, i) => Array.from({ length: 41 }, (_, k) => {
			const az = -1.5 + 3 * k / 40;
			const top = -.66 + .42 * ease(.35, 1.3, abs(az));
			const p = skull({
				...f,
				lip: 0,
				age: 0
			}, az, mix(-1.42, top, i / 18));
			const r = 1.045;
			return [
				p[0] * r,
				HY + (p[1] - HY) * 1.025,
				HZ + (p[2] - HZ) * r
			];
		}));
		b.put("head", sheet(g, false), m.shell, WORN);
		for (const s of [-1, 1]) b.put("head", cyl(.013, .013, .01, 18, .003), m.frame, BARE, {
			x: s * .089 * f.w,
			y: .118,
			z: .016,
			rz: PI$1 / 2
		}).put("head", cable([
			[
				s * .086,
				.113,
				.023
			],
			[
				s * .078,
				.073,
				.036
			],
			[
				s * .045,
				.04000000000000001,
				.073
			]
		], .004), m.frame, BARE);
		b.put("head", rbox(.022, .004, .004, .001), m.light, glow(1.4), {
			y: .046,
			z: .13699999999999998
		});
	}
}
/** Everybody human can be built here: say who they are, what they wear, and what they had replaced. */
function human(o) {
	if (!KIND.size) later();
	const b = new Body();
	const { frame: q, mods: m = {} } = o;
	const f = fitted(o.face);
	bones(b, q);
	legs(b, q, o.pants, o.fat, o.cuff, m);
	boots(b, q, ...o.boots, m);
	const c = o.sleeve ?? {
		color: f.skin,
		stuff: SKIN,
		fat: .78
	};
	b.r.both((s, n) => {
		const whole = m[`arm${n}`];
		if (whole) metalArm(b, q, n, s, whole, true);
		else sleeve(b, q, c.color, c.stuff, c.fat, n, s);
		const metal = whole ?? m[`hand${n}`];
		if (metal) metalHand(b, n, s, metal, -q.fore);
		else hand(b, n, s, f.skin, o.gloves?.color ?? f.skin, o.gloves?.tips ?? true, -q.fore);
	});
	head(b, f, m);
	implants(b, f, m);
	o.dress(b, q);
	for (const t of o.top) t(b, f);
	b.r.mark("top", "head", 0, .42, 0).mark("face", "head", 0, .128, 0).mark("hand", "foreR", 0, -q.fore - .08, .04).mark("core", "torso", 0, .27, .16);
	const r = b.r.build("#8fb8ff", .2);
	const near = fine;
	const mat = r.mesh.material;
	const base = mat.onBeforeCompile;
	mat.onBeforeCompile = (e, g) => {
		base(e, g);
		e.vertexShader = e.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vBind; varying float vKind;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvBind = position; vKind = uv.x;");
		e.fragmentShader = e.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vBind; varying float vKind;" + (near ? SURFACE : SURFACE.replace(/float relief[\s\S]*$/, "float relief(float k, vec3 p){ return 0.0; }\n"))).replace("#include <color_fragment>", `#include <color_fragment>
  float kd = floor(vKind + 0.5);
  float big = ns(vBind * 7.0) * 0.6 + ns(vBind * 19.0) * 0.4;
  if (kd > 0.5 && kd < 1.5) { float blot = ns(vBind * 38.0 + 3.0); diffuseColor.rgb *= mix(vec3(1.04, 1.0, 0.96), vec3(1.0, 0.86, 0.83), smoothstep(0.35, 0.75, blot)); diffuseColor.rgb *= 1.0 - 0.3 * smoothstep(0.8, 0.9, ns(vBind * 210.0 + 11.0)) * smoothstep(0.4, 0.7, ns(vBind * 26.0)); }
  if (kd > 0.5 && kd < 1.5) diffuseColor.rgb *= mix(vec3(0.97, 0.92, 0.9), vec3(1.03), ns(vBind * 40.0) * 0.6 + ns(vBind * 170.0) * 0.4);
  if (kd > 1.5 && kd < 4.5) { diffuseColor.rgb *= 0.8 + 0.34 * big; float dirt = smoothstep(0.75, 0.0, vBind.y) * smoothstep(0.35, 0.75, big) + 0.35 * smoothstep(0.62, 0.8, ns(vBind * 11.0 + 5.0)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.045, 0.036, 0.028), dirt * 0.42); }
  if (kd > 4.5 && kd < 5.5) diffuseColor.rgb *= 0.75 + 0.5 * ns(vec3(atan(vBind.x, vBind.z) * 60.0, vBind.y * 12.0, 1.0));
  if (kd > 5.5) { diffuseColor.rgb *= 0.86 + 0.24 * big; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.45, smoothstep(0.7, 0.86, ns(vBind * vec3(30.0, 90.0, 30.0)))); }`).replace("float metalnessFactor = vPbr.y;", `float metalnessFactor = vPbr.y;
  if (kd > 0.5 && kd < 1.5) roughnessFactor *= 0.78 + 0.4 * ns(vBind * 70.0);
  if (kd > 2.5 && kd < 3.5) roughnessFactor *= mix(0.55, 1.1, smoothstep(0.3, 0.7, big));`).replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
  { float h = relief(kd, vBind); vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition); vec3 r1 = cross(py, normal), r2 = cross(normal, px); float dt = dot(px, r1) * faceDirection; vec3 gr = sign(dt) * (dFdx(h) * r1 + dFdy(h) * r2); normal = normalize(abs(dt) * normal - gr); }`);
	};
	const key = fine ? "person-near" : "person";
	mat.customProgramCacheKey = () => key;
	r.bones.get("head").scale.setScalar(1.13);
	return r;
}
function bones(b, q) {
	const { r } = b;
	r.joint("hips", null, 0, q.hips, 0).joint("torso", "hips", 0, .08, 0).joint("head", "torso", 0, q.neck, .005);
	r.both((s, n) => {
		r.joint(`arm${n}`, "torso", s * q.sx, q.neck - .085, -.005).joint(`fore${n}`, `arm${n}`, s * .012, -q.arm, 0).joint(`leg${n}`, "hips", s * q.lx, -.03, 0).joint(`foot${n}`, `leg${n}`, 0, -q.thigh, 0);
	});
}
function legs(b, q, cloth, fat, cuff0, m) {
	b.r.both((s, n) => {
		const L = q.hips - .03;
		const cuff = m[`leg${n}`] ? L - q.thigh + .05 : cuff0;
		if (m[`leg${n}`]) metalLeg(b, q, n, s, m[`leg${n}`]);
		const cut = !!m[`leg${n}`];
		const knee = -q.thigh;
		const w = fat;
		b.put(`leg${n}`, loft(cut ? [
			[
				-L + cuff,
				.074 * w,
				.082 * w
			],
			[
				-.2,
				.082 * w,
				.092 * w
			],
			[
				-.08,
				.091 * w,
				.102 * w
			],
			[
				.03,
				.09 * w,
				.106 * w,
				-s * .004,
				-.004
			]
		] : [
			[
				-L + cuff,
				.061 * w,
				.067 * w,
				0,
				-.006
			],
			[
				-L + cuff + .05,
				.057 * w,
				.064 * w,
				0,
				-.01
			],
			[
				knee - .1,
				.06 * w,
				.072 * w,
				0,
				-.014
			],
			[
				knee,
				.062 * w,
				.069 * w,
				0,
				.004
			],
			[
				knee + .13,
				.079 * w,
				.088 * w,
				0,
				.002
			],
			[
				-.08,
				.094 * w,
				.104 * w,
				-s * .004,
				0
			],
			[
				.03,
				.094 * w,
				.112 * w,
				-s * .008,
				-.002
			]
		], {
			rows: 34,
			seg: 24,
			bend: both(folds(knee - .02, .07, .0042, s), folds(-L + cuff + .03, .06, .006, s * 2), folds(-.08, .08, .0035, 3))
		}), cloth, CLOTH).tint(`leg${n}`, (x, y, _z, c) => dim(c, (.72 + .28 * ease(-.05, .07, s * x + .02)) * mix(.62, 1, ease(-L + cuff, -L + cuff + .3, y)) * (1 - .3 * ease(-.08, .02, y)))).blend(`foot${n}`, (_x, y) => ease(q.hips - .03 + knee + .055, q.hips - .03 + knee - .055, y));
	});
	b.put("hips", loft([
		[
			-.085,
			.05,
			.05,
			0,
			-.01,
			2.2
		],
		[
			-.05,
			.12,
			.08,
			0,
			-.01,
			2.3
		],
		[
			-.01,
			.165 * fat,
			.106,
			0,
			-.004,
			2.4
		],
		[
			.05,
			.165 * fat,
			.115,
			0,
			0,
			2.4
		],
		[
			.12,
			.155 * fat,
			.108,
			0,
			0,
			2.4
		]
	], { rows: 10 }), cloth, CLOTH).tint("hips", (_x, y, _z, c) => dim(c, mix(.68, .9, ease(-.1, .06, y))));
}
function boots(b, q, leather, sole, lace, tall, m) {
	b.r.both((s, n) => {
		if (m[`leg${n}`]) return;
		const out = (p) => {
			p[0] += s * .17 * p[1];
		};
		const g = -(q.hips - .03 - q.thigh);
		const j = `foot${n}`;
		b.put(j, loft([
			[
				g + .03,
				.05,
				.07,
				0,
				-.006,
				2.4
			],
			[
				g + .09,
				.05,
				.062,
				0,
				-.012
			],
			[
				g + tall,
				.058,
				.066,
				0,
				-.012
			]
		], {
			rows: 10,
			seg: 22
		}), leather, LEATHER).tint(j, (_x, y, _z, c) => dim(c, mix(.7, 1, ease(g + .02, g + .12, y))));
		b.put(j, loft([
			[
				-.078,
				.02,
				.02,
				0,
				-.002,
				2.2
			],
			[
				-.066,
				.041,
				.041,
				0,
				-.008,
				2.3
			],
			[
				-.04,
				.05,
				.052,
				0,
				-.014,
				2.4
			],
			[
				.03,
				.051,
				.05,
				0,
				-.012,
				2.4
			],
			[
				.09,
				.057,
				.039,
				0,
				.002,
				2.4
			],
			[
				.14,
				.055,
				.034,
				0,
				.008,
				2.3
			],
			[
				.166,
				.045,
				.027,
				0,
				.014,
				2.2
			],
			[
				.179,
				.03,
				.018,
				0,
				.02,
				2.1
			],
			[
				.186,
				.012,
				.008,
				0,
				.025,
				2
			]
		], {
			rows: 18,
			seg: 22,
			bend: out
		}), leather, LEATHER, {
			y: g + .06,
			rx: PI$1 / 2
		}).put(j, loft([
			[
				-.082,
				.036,
				.013,
				0,
				0,
				4
			],
			[
				-.05,
				.053,
				.0145,
				0,
				0,
				4
			],
			[
				.03,
				.05,
				.0145,
				0,
				0,
				4
			],
			[
				.1,
				.061,
				.0145,
				0,
				0,
				4
			],
			[
				.15,
				.057,
				.0145,
				0,
				0,
				3.4
			],
			[
				.178,
				.043,
				.014,
				0,
				0,
				3
			],
			[
				.193,
				.022,
				.012,
				0,
				0,
				2.6
			]
		], {
			rows: 16,
			seg: 24,
			bend: out
		}), sole, RUBBER, {
			y: g + .0145,
			rx: PI$1 / 2
		});
		for (let i = 0; i < 3; i++) b.put(j, cable([
			[
				-.026,
				g + .112 - i * .008,
				.058 + i * .019
			],
			[
				s * .012,
				g + .1225 - i * .0085,
				.061 + i * .019
			],
			[
				.032,
				g + .112 - i * .008,
				.058 + i * .019
			]
		], .0034), lace, CLOTH);
	});
}
/** A whole sleeve, from inside the shoulder to the cuff. */
function sleeve(b, q, c, st, fat, n, s, end = .035) {
	const e = -q.arm;
	const w = -q.arm - q.fore;
	const dx = s * .012;
	b.put(`arm${n}`, loft([
		[
			w + end,
			.046 * fat,
			.05 * fat,
			dx
		],
		[
			w + end + .03,
			.048 * fat,
			.052 * fat,
			dx
		],
		[
			e - .06,
			.054 * fat,
			.058 * fat,
			dx
		],
		[
			e,
			.055 * fat,
			.06 * fat,
			dx
		],
		[
			e + .09,
			.059 * fat,
			.066 * fat,
			dx * .6
		],
		[
			-.06,
			.061 * fat,
			.073 * fat,
			-s * .004
		],
		[
			-.01,
			.054 * fat,
			.069 * fat,
			-s * .014
		],
		[
			.022,
			.038 * fat,
			.055 * fat,
			-s * .032
		],
		[
			.036,
			.014,
			.026,
			-s * .046
		]
	], {
		rows: 44,
		seg: 32,
		bend: both(folds(e, .075, .0052, s), folds(w + end + .04, .05, .0045, s * 3), folds(-.06, .05, .003, 1))
	}), c, st).tint(`arm${n}`, (x, y, _z, k) => dim(k, (.7 + .3 * ease(-.05, .03, s * x)) * (1 - .13 * exp(-(((y - e) / .03) ** 2)))));
	const jy = q.hips + .08 + q.neck - .085;
	b.blend(`fore${n}`, (_x, y) => ease(jy + e + .05, jy + e - .05, y));
}
var MAGS = {
	w: 1,
	jaw: .72,
	chin: .5,
	nose: .92,
	noseW: 1,
	cheek: 1.1,
	age: 1.7,
	lip: .95,
	lids: -.17,
	brow: .8,
	skin: "#c08a68",
	hair: "#8f7f6c",
	iris: "#4f6b58",
	lipTone: [
		.38,
		.1,
		.09
	],
	stubble: 0,
	arch: -.1,
	smile: -.5,
	smirk: .1
};
var TEO = {
	w: .95,
	jaw: .5,
	chin: .85,
	nose: 1.08,
	noseW: 1.1,
	cheek: 1.35,
	age: .12,
	lip: 1.25,
	lids: -.31,
	brow: .9,
	skin: "#94623f",
	hair: "#17110e",
	iris: "#5b3416",
	lipTone: [
		.27,
		.085,
		.07
	],
	stubble: .5,
	arch: .8,
	smile: .35,
	smirk: .75
};
/** Thirty years on the harbor: a faded rain shell over a sweatshirt, a belt that has been re-holed twice, and her own hat. */
var shellOf = (f, line, out, top = 1.55) => Array.from({ length: less(26, .4, 8) + 1 }, (_, i, N = less(26, .4, 8), M = less(72, .4, 20)) => Array.from({ length: M }, (_, j) => {
	const az = (j / M * 2 - 1) * PI$1;
	const p = skull({
		...f,
		brow: 0,
		age: 0
	}, az, mix(line(az), top, i / N));
	const k = 1 + out * ease(0, .12, i / N);
	return [
		p[0] * k,
		HY + (p[1] - HY) * k,
		HZ + (p[2] - HZ) * k
	];
}));
var hairline = (az) => {
	const a = abs(az);
	return a < .75 ? mix(.52, .42, a / .75) : a < 1.25 ? mix(.42, -.02, ease(.75, 1.2, a)) : a < 1.75 ? mix(-.02, .2, ease(1.25, 1.6, a)) : mix(.2, -.38, ease(1.75, 2.5, a));
};
/** Short hair, cut close at the sides. */
var crop = (color) => (b, f) => {
	b.put("head", sheet(shellOf(f, hairline, .055), true), color, HAIR);
};
/** A ball cap, brim forward, a little bent. */
var ballcap = (color, badge) => (b) => {
	const at = {
		y: .20800000000000002,
		z: .011999999999999999,
		rx: -.07
	};
	b.put("head", loft([
		[
			-.006,
			.1035,
			.122
		],
		[
			.03,
			.105,
			.123
		],
		[
			.066,
			.092,
			.107,
			0,
			-.002
		],
		[
			.09,
			.062,
			.073,
			0,
			-.006
		],
		[
			.1,
			.03,
			.036,
			0,
			-.008
		],
		[
			.1025,
			.004,
			.004,
			0,
			-.008
		]
	], {
		rows: 22,
		seg: 48
	}), color, CLOTH, at).tint("head", (x, _y, z, c) => dim(c, 1 - .22 * exp(-((sin$1(Math.atan2(x, z - HZ) * 3) / .07) ** 2))));
	const bill = (y, up) => sheet(Array.from({ length: 12 }, (_, i) => Array.from({ length: 25 }, (_, j) => {
		const u = (up ? -1 : 1) * (j / 12 - 1);
		const v = i / 11;
		const w = Math.sqrt(max$1(0, 1 - (u * .92) ** 2));
		return [
			u * .088 * (1 - .06 * v),
			y - .02 * u * u - .012 * v,
			.036 + w * .084 + v * .07 * w ** .8
		];
	})), false);
	b.put("head", bill(.003, true), color, CLOTH, at).put("head", bill(-.0025, false), color, CLOTH, at).tint("head", (_x, _y, _z, c) => dim(c, .6)).put("head", cable(Array.from({ length: 19 }, (_, j) => {
		const u = j / 9 - 1;
		const w = Math.sqrt(max$1(0, 1 - (u * .92) ** 2));
		return [
			u * .083,
			-.012 - .02 * u * u,
			.036 + w * .084 + .07 * w ** .8
		];
	}), .0032), color, CLOTH, at);
	b.put("head", ball(.007, 10), color, CLOTH, {
		y: .31,
		z: -.0020000000000000018,
		sy: .6
	}).put("head", rbox(.042, .026, .006, .003), badge, PLASTIC, {
		y: .252,
		z: .13,
		rx: -.32
	});
};
/** A rain hood, up. */
var hood = (color, lining) => (b) => {
	const cuts = [
		[
			-.16,
			.1,
			.105,
			0,
			-.016
		],
		[
			-.09,
			.116,
			.13,
			0,
			-.008
		],
		[
			0,
			.119,
			.142,
			0,
			-.004
		],
		[
			.07,
			.113,
			.138,
			0,
			-.004
		],
		[
			.12,
			.085,
			.108,
			0,
			-.01
		],
		[
			.15,
			.042,
			.055,
			0,
			-.02
		],
		[
			.16,
			.006,
			.008,
			0,
			-.024
		]
	];
	const o = {
		rows: 34,
		seg: 48,
		open: .8,
		caps: false,
		bend: folds(-.06, .09, .0035, 3)
	};
	const at = {
		y: HY,
		z: HZ
	};
	b.put("head", loft(cuts, o), color, SHELL, at).put("head", loft(cuts, {
		...o,
		grow: -.004,
		inside: true
	}), lining, CLOTH, at).tint("head", (_x, _y, _z, c) => dim(c, .55));
	for (const s of [-1, 1]) b.put("head", cable(Array.from({ length: 24 }, (_, i) => {
		const y = mix(-.158, .158, i / 23);
		const [, w, d, , z, n] = cutAt(cuts, y);
		const e = 2 / n;
		return [
			s * sin$1(.8) ** e * w,
			y,
			z + cos(.8) ** e * d
		];
	}), .0065), color, SHELL, at);
};
/** Work headphones with a microphone. */
var headset = (color, light) => (b) => {
	b.put("head", ring(.116, .0062, 40, PI$1), color, PLASTIC, {
		y: .17,
		z: .005999999999999998,
		sy: 1.22
	});
	for (const s of [-1, 1]) b.put("head", cyl(.036, .033, .026, 28, .007), color, PLASTIC, {
		x: s * .112,
		y: .15,
		z: .005999999999999998,
		rz: s * -PI$1 / 2
	}).put("head", ring(.024, .0022, 26), light, glow(.9), {
		x: s * .1255,
		y: .15,
		z: .005999999999999998,
		ry: PI$1 / 2
	}).put("head", ring(.029, .0085, 26), "#17191c", LEATHER, {
		x: s * .099,
		y: .15,
		z: .005999999999999998,
		ry: PI$1 / 2
	});
	b.put("head", cable([
		[
			.114,
			.128,
			HZ
		],
		[
			.105,
			.09,
			.057999999999999996
		],
		[
			.07,
			.076,
			.10300000000000001
		],
		[
			.036,
			.08,
			.13
		]
	], .0032), color, PLASTIC).put("head", ball(.0085, 12), "#17191c", RUBBER, {
		x: .034,
		y: .08,
		z: .131
	});
};
/** Mirrored glasses. `round` runs from 2, a circle, up to 4, almost a box. */
var glasses = (frame, mirror, w = .0275, h = .0215, round = 2.6) => (b, f) => {
	const face = max$1(onFace(f, EYE.x, .031)[2], onFace(f, EYE.x, -.02)[2]) + .0035;
	const mid = .0345;
	const at = (s, a, rho) => {
		const e = 2 / round;
		const x = s * mid + sgn(cos(a)) * abs(cos(a)) ** e * w * rho;
		const y = .0065 + sgn(sin$1(a)) * abs(sin$1(a)) ** e * h * rho * (sin$1(a) < 0 ? 1.08 : 1);
		return [
			x,
			HY + y,
			face + .004 - x * x * 5.2 + .0028 * (1 - rho * rho) - (y - .0065) * .06
		];
	};
	for (const s of [-1, 1]) {
		const [R, A] = [less(8, .4, 3), less(40, .4, 14)];
		if (mirror) b.put("head", sheet(Array.from({ length: R + 1 }, (_, i) => Array.from({ length: A }, (_, j) => at(s, -j / A * PI$1 * 2, max$1(.002, i / R)))), true), mirror, [
			.05,
			.95,
			.02,
			0
		]);
		b.put("head", strap(Array.from({ length: 41 }, (_, j) => at(s, j / 40 * PI$1 * 2, 1.01)), .0017, .0017, 72), frame, BARE);
		const hinge = at(s, s > 0 ? .35 : PI$1 - .35, 1.02);
		b.put("head", cable([
			hinge,
			[
				s * (abs(hinge[0]) + .012),
				hinge[1] + .001,
				hinge[2] - .016
			],
			[
				s * .0935 * f.w,
				.174,
				.048
			],
			[
				s * .0925 * f.w,
				.17200000000000001,
				.0019999999999999983
			]
		], .0018), frame, BARE);
	}
	const n = onFace(f, 0, .012);
	b.put("head", cable([
		at(-1, .45, 1),
		[
			-.004,
			.1745,
			n[2] + .0022
		],
		[
			.004,
			.1745,
			n[2] + .0022
		],
		at(1, PI$1 - .45, 1)
	], .0017), frame, BARE);
};
/** One lock of hair: thick where it grows, thin at the end, pulled down by its own weight. */
function lock(root, dir, len, wide, thick) {
	const [N, R] = [less(7, .5, 3), fine ? 7 : 4];
	const unit = (q) => {
		const l = hypot(...q) || 1;
		return [
			q[0] / l,
			q[1] / l,
			q[2] / l
		];
	};
	const cross = (q, r) => [
		q[1] * r[2] - q[2] * r[1],
		q[2] * r[0] - q[0] * r[2],
		q[0] * r[1] - q[1] * r[0]
	];
	const at = (t) => [
		root[0] + dir[0] * len * t * (1 - .35 * t),
		root[1] + dir[1] * len * t - len * .38 * t * t,
		root[2] + dir[2] * len * t * (1 - .3 * t)
	];
	return sheet(Array.from({ length: N + 1 }, (_, i) => {
		const t = i / N;
		const p = at(t);
		const [a, c] = [at(t - .02), at(t + .02)];
		const T = unit([
			c[0] - a[0],
			c[1] - a[1],
			c[2] - a[2]
		]);
		const o = [
			root[0],
			.15 * root[1],
			root[2]
		];
		const d = o[0] * T[0] + o[1] * T[1] + o[2] * T[2];
		const n = unit([
			o[0] - d * T[0],
			o[1] - d * T[1],
			o[2] - d * T[2]
		]);
		const S = cross(n, T);
		const k = max$1(.03, (.75 + .6 * sin$1(t * PI$1 * .8)) * (1 - t ** 2.2));
		return Array.from({ length: R }, (_, j) => {
			const q = j / R * PI$1 * 2;
			return [
				0,
				1,
				2
			].map((e) => p[e] + S[e] * cos(q) * wide * k + n[e] * sin$1(q) * thick * k);
		});
	}), true);
}
/** A full beard with a moustache. `long` is how far it hangs from the chin, `wild` how much the locks disagree. */
var beard = (color, tip, long = .06, wild = .4) => (b, f) => {
	const rnd = (i, k) => abs(sin$1(i * 127.1 * k + k * 311.7) * 43758.5) % 1;
	const [C, L] = [less(23, .62, 14), less(8, .65, 5)];
	for (let l = 0; l < L; l++) for (let c = 0; c < C; c++) {
		const id = l * 40 + c;
		const az = mix(-1.42, 1.42, (c + .5 + (rnd(id, 1) - .5) * .7 + l % 2 * .5 - .25) / C);
		const side = abs(az) / 1.42;
		const el = mix(-1.16, mix(-.68, .02, ease(.28, .95, side)), (l + rnd(id, 2) * .5) / (L - .5));
		const p = skull({
			...f,
			lip: 0,
			beard: 0
		}, az, el);
		const y = (p[1] - HY) * .86;
		if (abs(p[0]) < .0335 && y > -.087) continue;
		const len = (.026 + long * (.25 + .75 * (1 - ease(.15, .85, side))) * mix(1, .45, l / (L - 1))) * (.82 + .36 * rnd(id, 3));
		const out = hypot(p[0], p[2]) || 1;
		const w = wild * (rnd(id, 4) - .5);
		b.put("head", lock([
			p[0] * .985,
			p[1],
			p[2] * .985
		], [
			p[0] / out * .42 + w * .7,
			-.62,
			p[2] / out * .5 + w * .3
		], len, (fine ? .0094 : .0132) * (.85 + .4 * rnd(id, 5)), .0062), rnd(id, 6) > .62 ? tip : color, HAIR);
	}
	moustache(color, tip, .03 + long * .12)(b, f);
};
/** Two sweeps from under the nose. */
var moustache = (color, tip, len = .034, droop = .55) => (b, f) => {
	for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
		const p = onFace(f, s * (.0035 + i * .0058), -.0605 - i * 6e-4, -5e-4);
		b.put("head", lock(p, [
			s * (.9 - i * .05),
			-droop + i * .05,
			.12 - i * .05
		], len * (1 - i * .1), .0052, .0044), i % 2 ? tip : color, HAIR);
	}
};
var brim = (b, at, color, st, w, len, z0, droop) => {
	const J = less(24, .42, 10);
	const I = less(11, .4, 3);
	const face = (y, up) => sheet(Array.from({ length: I + 1 }, (_, i) => Array.from({ length: J + 1 }, (_, j) => {
		const u = (up ? -1 : 1) * (j / J * 2 - 1);
		const v = i / I;
		const k = Math.sqrt(max$1(0, 1 - (u * .92) ** 2));
		return [
			u * w * (1 - .06 * v),
			y - .02 * u * u - droop * v,
			z0 + k * (w * .95) + v * len * k ** .8
		];
	})), false);
	b.put("head", face(.003, true), color, st, at).put("head", face(-.0025, false), color, st, at).tint("head", (_x, _y, _z, c) => dim(c, .6));
};
/** A driver's or captain's cap: soft flat top, stiff band, shiny peak. */
var peaked = (color, band, badge) => (b) => {
	const at = {
		y: .21,
		z: .011999999999999999,
		rx: -.1
	};
	b.put("head", loft([
		[
			.018,
			.1045,
			.1225
		],
		[
			.045,
			.11,
			.129
		],
		[
			.076,
			.124,
			.146,
			0,
			.004
		],
		[
			.09,
			.12,
			.141,
			0,
			.004
		],
		[
			.1,
			.088,
			.104,
			0,
			.002
		],
		[
			.104,
			.008,
			.008,
			0,
			0
		]
	], {
		rows: 20,
		seg: 52,
		bend: (p, a) => {
			p[1] -= .012 * max$1(0, -cos(a)) * ease(.05, .09, p[1]);
		}
	}), color, CLOTH, at).put("head", loft([[
		-.01,
		.1035,
		.1215
	], [
		.02,
		.1055,
		.1235
	]], {
		rows: 3,
		seg: 48,
		caps: false
	}), band, CLOTH, at);
	brim(b, at, "#15161a", PLASTIC, .082, .05, .04, .024);
	b.put("head", rbox(.03, .018, .006, .003), badge, CHROME, {
		y: .23099999999999998,
		z: .13799999999999998,
		rx: -.12
	});
};
/** Straight hair to the jaw, parted at one side. */
var bob = (color) => (b, f) => {
	crop(color)(b, f);
	const cuts = [
		[
			-.1,
			.098,
			.088,
			0,
			-.03,
			2.3
		],
		[
			-.06,
			.105,
			.108,
			0,
			-.022,
			2.3
		],
		[
			0,
			.1045,
			.124,
			0,
			-.014,
			2.3
		],
		[
			.06,
			.1015,
			.124,
			0,
			-.01,
			2.2
		],
		[
			.105,
			.082,
			.102,
			0,
			-.012
		],
		[
			.135,
			.046,
			.06,
			0,
			-.018
		],
		[
			.146,
			.006,
			.008,
			0,
			-.022
		]
	];
	const comb = (p, a) => {
		const w = 1 + .012 * sin$1(a * 23 + p[1] * 14);
		p[0] *= w;
		p[2] = -.014 + (p[2] + .014) * w;
	};
	const o = {
		rows: 26,
		seg: 60,
		open: .98,
		caps: false,
		bend: comb
	};
	b.put("head", loft(cuts, o), color, HAIR, {
		y: HY,
		z: HZ
	}).put("head", loft(cuts, {
		...o,
		grow: -.006,
		inside: true
	}), color, HAIR, {
		y: HY,
		z: HZ
	}).tint("head", (_x, _y, _z, c) => dim(c, .45));
};
/** A jacket worn open over whatever is underneath, with a turned-down collar. */
function jacket(b, q, color, edge, st = CLOTH, gap = .3) {
	const k = q.sx / .178;
	const cuts = [
		[
			-.13,
			.196,
			.15,
			0,
			-.002,
			2.4
		],
		[
			-.05,
			.189,
			.146,
			0,
			-.002,
			2.4
		],
		[
			.06,
			.178,
			.139,
			0,
			0,
			2.4
		],
		[
			.2,
			.186,
			.144,
			0,
			.006,
			2.4
		],
		[
			.32,
			.19,
			.14,
			0,
			.004,
			2.4
		],
		[
			.395,
			.186,
			.12,
			0,
			-.002,
			2.3
		],
		[
			.447,
			.148,
			.102,
			0,
			-.008,
			2.1
		],
		[
			.49,
			.094,
			.088,
			0,
			-.008,
			2
		]
	].map((c) => [
		c[0],
		c[1] * k,
		c[2],
		c[3],
		c[4],
		c[5]
	]);
	const jy = q.hips + .08;
	const swing = (_x, y) => ease(jy + .04, jy - .1, y) * .75;
	b.put("torso", loft(cuts, {
		rows: 34,
		seg: 40,
		open: gap,
		caps: false,
		bend: both(folds(.05, .07, .005, 7), folds(-.08, .05, .004, 3))
	}), color, st).tint("torso", (x, y, _z, c) => dim(c, (1 - .3 * ease(.08, .17, abs(x)) * ease(.36, .2, y)) * mix(.64, 1, ease(-.12, .06, y)))).blend("hips", swing);
	for (const s of [-1, 1]) {
		b.put("torso", strap(Array.from({ length: 10 }, (_, i) => {
			const y = mix(-.13, .485, i / 9);
			const [, w, d, , z, n] = cutAt(cuts, y);
			const e = 2 / n;
			return [
				s * sin$1(gap) ** e * w,
				y,
				z + cos(gap) ** e * d
			];
		}), .009, .0055, 30), edge, st).blend("hips", swing);
		b.put("torso", strap([
			[
				s * .05,
				.36,
				.142
			],
			[
				s * .074,
				.44,
				.108
			],
			[
				s * .096,
				.492,
				.05
			],
			[
				s * .088,
				.51,
				-.03
			],
			[
				s * .03,
				.515,
				-.092
			]
		], .021, .006, 30, .42), edge, st);
		b.put("torso", rbox(.07, .012, .01, .004), edge, st, {
			x: s * .118 * k,
			y: -.01,
			z: .133,
			ry: s * .5,
			rz: s * .35
		});
	}
}
/** A bun on top, or hair tied up in a cloth. */
var bun = (color, band) => (b, f) => {
	crop(color)(b, f);
	b.put("head", ball(.05, 18), color, HAIR, {
		y: .308,
		z: -.037000000000000005,
		sy: .85
	}).put("head", ring(.03, .008, 18), band, CLOTH, {
		y: .28600000000000003,
		z: -.027,
		rx: PI$1 / 2 - .35
	});
};
/** Two round puffs, one each side. */
var puffs = (color, band) => (b, f) => {
	crop(color)(b, f);
	for (const s of [-1, 1]) for (let i = 0; i < (fine ? 9 : 5); i++) {
		const r = (k) => abs(sin$1(i * 31.7 * k + s) * 4375.8) % 1 - .5;
		b.put("head", ball(.036, 12), color, HAIR, {
			x: s * (.108 + r(1) * .03),
			y: .25 + r(2) * .04,
			z: -.012 + r(3) * .04
		});
	}
	for (const s of [-1, 1]) b.put("head", ring(.026, .008, 16), band, CLOTH, {
		x: s * .082,
		y: .23399999999999999,
		z: -.010000000000000002,
		ry: PI$1 / 2,
		rz: s * .6
	});
};
/** A long plait hanging down the back or over a shoulder. */
var plait = (color, tip, side = 0) => (b, f) => {
	crop(color)(b, f);
	for (let i = 0; i < 9; i++) {
		const t = i / 8;
		b.put("head", ball(.03 - t * .012, 12), i % 2 ? tip : color, HAIR, {
			x: side * (.03 + .07 * ease(0, .6, t)),
			y: .138 - t * .25,
			z: -.097 + side * side * .16 * ease(.2, .9, t),
			sy: 1.15
		});
	}
};
/** A cloth tied round the head. */
var bandana = (color, dots) => (b) => {
	b.put("head", loft([
		[
			-.004,
			.1035,
			.1225
		],
		[
			.035,
			.1035,
			.1225
		],
		[
			.07,
			.088,
			.105,
			0,
			-.004
		],
		[
			.094,
			.052,
			.064,
			0,
			-.01
		],
		[
			.103,
			.006,
			.008,
			0,
			-.012
		]
	], {
		rows: 16,
		seg: 40
	}), color, CLOTH, {
		y: .203,
		z: .009999999999999998,
		rx: -.16
	}).tint("head", (x, y, z, c) => {
		if (sin$1(x * 190) * sin$1(y * 190) * sin$1(z * 190 + 1) > .35) toward(c, [
			.8,
			.8,
			.75
		], dots ? .7 : 0);
	});
	b.put("head", ball(.02, 12), color, CLOTH, {
		y: .188,
		z: -.112
	}).put("head", strap([
		[
			.004,
			.188,
			-.117
		],
		[
			.03,
			.138,
			-.132
		],
		[
			.022,
			.088,
			-.12200000000000001
		]
	], .014, .003, 12), color, CLOTH).put("head", strap([
		[
			-.004,
			.188,
			-.117
		],
		[
			-.026,
			.128,
			-.134
		],
		[
			-.03,
			.073,
			-.128
		]
	], .014, .003, 12), color, CLOTH);
};
/** A green eyeshade, for close work under a bad lamp. */
var eyeshade = (color) => (b) => {
	const at = {
		y: .20800000000000002,
		z: .013999999999999999,
		rx: .1
	};
	b.put("head", loft([[
		0,
		.1025,
		.1215
	], [
		.022,
		.1035,
		.122
	]], {
		rows: 2,
		seg: 40,
		caps: false
	}), "#1d2026", LEATHER, at);
	brim(b, at, color, [
		.12,
		.05,
		.12,
		0
	], .09, .075, .034, .03);
};
/** A magnifier or a jeweller's lens over one eye, on a strap. */
var lens = (s, light, big = .027) => (b, f) => {
	const e = onFace(f, s * EYE.x, EYE.y);
	b.put("head", cyl(big, big * .86, .034, 24, .005), "#8a6a3c", CHROME, {
		x: e[0],
		y: e[1],
		z: e[2] + .02,
		rx: PI$1 / 2
	}).put("head", cyl(big * .8, big * .8, .006, 24, .002), light, [
		.06,
		.2,
		.35,
		0
	], {
		x: e[0],
		y: e[1],
		z: e[2] + .037,
		rx: PI$1 / 2
	});
	b.put("head", loft([[
		.018,
		.0985,
		.1185
	], [
		.03,
		.099,
		.119
	]], {
		rows: 1,
		seg: 36,
		caps: false
	}), "#1d1a18", LEATHER, {
		y: HY,
		z: .015
	});
};
/** A paper or cloth mask: up over the nose, or pulled down under the chin. */
var mask = (color, down = false) => (b, f) => {
	const g = {
		...f,
		lip: 0,
		beard: 0,
		age: 0
	};
	const [C, R] = [less(26, .45, 10), less(12, .5, 5)];
	b.put("head", sheet(Array.from({ length: R + 1 }, (_, i) => Array.from({ length: C + 1 }, (_, j) => {
		const az = mix(-1.05, 1.05, j / C);
		const p = skull(g, az, mix(-1.25, down ? -.88 : -.16 - .16 * abs(az), i / R));
		const k = down ? 1.09 : 1.05;
		return [
			p[0] * k,
			p[1] - (down ? .022 : 0),
			HZ + (p[2] - HZ) * k + .004
		];
	})), false), color, CLOTH);
	for (const s of [-1, 1]) b.put("head", cable([
		[
			s * .075,
			HY - (down ? .1 : .03),
			.073
		],
		[
			s * .093,
			.138,
			.027999999999999997
		],
		[
			s * .094,
			.168,
			-.0020000000000000018
		]
	], .0016), "#e8e8e8", CLOTH);
};
/** A mouth and nose piece with two filters. */
var breather = (color, light) => (b, f) => {
	const p = onFace({
		...f,
		lip: 0
	}, 0, -.066);
	b.put("head", ball(.046, 20), color, PLASTIC, {
		x: 0,
		y: p[1] + .004,
		z: p[2] - .012,
		sz: .8,
		sy: .95
	});
	for (const s of [-1, 1]) b.put("head", cyl(.024, .024, .03, 20, .005), "#2a2d33", PLASTIC, {
		x: s * .044,
		y: p[1] - .012,
		z: p[2] - .004,
		rx: PI$1 / 2,
		rz: s * -.6
	}).put("head", ring(.015, .003, 18), light, glow(1), {
		x: s * .053,
		y: p[1] - .012,
		z: p[2] + .009,
		ry: s * .6
	}).put("head", strap([
		[
			s * .04,
			p[1] + .006,
			p[2] - .02
		],
		[
			s * .088,
			.128,
			.038
		],
		[
			s * .094,
			.148,
			-.032
		],
		[
			s * .03,
			.163,
			-.107
		]
	], .007, .002, 16), "#1d1a18", LEATHER);
};
/** A wide hat, straw or felt. */
var wideHat = (color, band, w = .2) => (b) => {
	const at = {
		y: .214,
		z: .011999999999999999,
		rx: -.08
	};
	b.put("head", loft([
		[
			0,
			.108,
			.126
		],
		[
			.05,
			.102,
			.118
		],
		[
			.085,
			.09,
			.104
		],
		[
			.1,
			.06,
			.07
		],
		[
			.103,
			.006,
			.006
		]
	], {
		rows: 16,
		seg: 40
	}), color, CLOTH, at).put("head", loft([[
		.004,
		.1105,
		.1285
	], [
		.026,
		.1085,
		.126
	]], {
		rows: 1,
		seg: 40,
		caps: false
	}), band, CLOTH, at).put("head", loft([
		[
			-.006,
			.1,
			.12
		],
		[
			-.003,
			w,
			w * 1.04
		],
		[
			.003,
			w,
			w * 1.04
		],
		[
			.006,
			.1,
			.12
		]
	], {
		rows: 8,
		seg: 48,
		bend: (p, a) => {
			p[1] += .012 * cos(a * 2) * ease(.1, w, hypot(p[0], p[2]));
		}
	}), color, CLOTH, at);
};
/** Hair to the shoulders, loose. */
var long = (color) => (b, f) => {
	crop(color)(b, f);
	const cuts = [
		[
			-.2,
			.105,
			.062,
			0,
			-.075,
			2.3
		],
		[
			-.12,
			.112,
			.085,
			0,
			-.055,
			2.3
		],
		[
			-.04,
			.108,
			.115,
			0,
			-.025,
			2.3
		],
		[
			.04,
			.1035,
			.125,
			0,
			-.012,
			2.2
		],
		[
			.1,
			.084,
			.104,
			0,
			-.012
		],
		[
			.135,
			.046,
			.06,
			0,
			-.018
		],
		[
			.146,
			.006,
			.008,
			0,
			-.022
		]
	];
	const o = {
		rows: 28,
		seg: 60,
		open: 1.1,
		caps: false,
		bend: (p, a) => {
			const w = 1 + .025 * sin$1(a * 13 + p[1] * 26);
			p[0] *= w;
		}
	};
	b.put("head", loft(cuts, o), color, HAIR, {
		y: HY,
		z: HZ
	}).put("head", loft(cuts, {
		...o,
		grow: -.006,
		inside: true
	}), color, HAIR, {
		y: HY,
		z: HZ
	}).tint("head", (_x, _y, _z, c) => dim(c, .45));
};
/** An apron with a pocket, tied at the back. */
function apron(b, q, color, stain = 0) {
	const jy = q.hips + .08;
	const swing = (_x, y) => ease(jy + .04, jy - .1, y) * .85;
	const [R, C] = [less(22, .45, 8), less(18, .5, 8)];
	b.put("torso", sheet(Array.from({ length: R + 1 }, (_, i) => Array.from({ length: C + 1 }, (_, j) => {
		const y = mix(-.36, .33, i / R);
		const u = j / C * 2 - 1;
		return [
			u * (y > .06 ? mix(.15, .1, ease(.06, .33, y)) : .17),
			y,
			(y > -.1 ? .158 : .158 + (-.1 - y) * .06) * Math.sqrt(1 - (u * .62) ** 2) + .004 * sin$1(y * 40 + u * 4)
		];
	})), false), color, CLOTH).tint("torso", (x, y, _z, c) => {
		if (stain) toward(c, [
			.16,
			.08,
			.03
		], stain * max$1(0, sin$1(x * 61 + 2) * sin$1(y * 47 + 1)));
	}).blend("hips", swing);
	b.put("torso", rbox(.17, .09, .012, .006), color, CLOTH, {
		y: -.09,
		z: .166
	}).tint("torso", (_x, _y, _z, c) => dim(c, .8)).blend("hips", swing);
	for (const s of [-1, 1]) b.put("torso", strap([
		[
			s * .09,
			.32,
			.146
		],
		[
			s * .1,
			.42,
			.1
		],
		[
			s * .085,
			.475,
			.02
		],
		[
			s * .03,
			.47,
			-.09
		]
	], .011, .004, 20, .4), color, CLOTH);
	b.put("torso", loft([[
		-.015,
		.192,
		.146,
		0,
		0,
		2.5
	], [
		.005,
		.19,
		.145,
		0,
		0,
		2.5
	]], {
		rows: 1,
		seg: 36,
		caps: false
	}), color, CLOTH);
}
/** A work vest, with rows of whatever this person collects. */
function vest(b, q, color, rows) {
	const cuts = [
		[
			-.08,
			.2,
			.152,
			0,
			0,
			2.5
		],
		[
			.06,
			.184,
			.142,
			0,
			.002,
			2.5
		],
		[
			.2,
			.194,
			.15,
			0,
			.008,
			2.5
		],
		[
			.33,
			.196,
			.144,
			0,
			.004,
			2.5
		],
		[
			.4,
			.176,
			.122,
			0,
			0,
			2.4
		],
		[
			.45,
			.12,
			.096,
			0,
			-.004,
			2.1
		]
	];
	b.put("torso", loft(cuts, {
		rows: 26,
		seg: 38,
		open: .2,
		caps: false
	}), color, CLOTH);
	let i = 0;
	for (let r = 0; r < 4; r++) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
		const a = s * (.42 + k * .3);
		const y = -.02 + r * .09;
		const [, w, d, , z, n] = cutAt(cuts, y);
		const e = 2 / n;
		rows(b, sgn(sin$1(a)) * abs(sin$1(a)) ** e * w, y, z + cos(a) ** e * d, i++);
	}
}
/** A long coat, open, down to the knees. */
function longCoat(b, q, color, edge, st = CLOTH) {
	jacket(b, q, color, edge, st, .26);
	const k = q.sx / .178;
	const cuts = [
		[
			-.42,
			.235 * k,
			.175,
			0,
			-.012,
			2.3
		],
		[
			-.25,
			.212 * k,
			.162,
			0,
			-.008,
			2.4
		],
		[
			-.1,
			.196 * k,
			.151,
			0,
			-.002,
			2.4
		]
	];
	const jy = q.hips + .08;
	b.put("torso", loft(cuts, {
		rows: 16,
		seg: 40,
		open: .34,
		caps: false,
		bend: (p, a) => {
			const w = .012 * sin$1(a * 7) * ease(-.12, -.42, p[1]);
			p[0] += sin$1(a) * w;
			p[2] += cos(a) * w;
		}
	}), color, st).tint("torso", (_x, y, _z, c) => dim(c, mix(.6, .85, ease(-.42, -.1, y)))).blend("hips", (_x, y) => ease(jy + .04, jy - .1, y)).put("torso", loft(cuts, {
		rows: 8,
		seg: 30,
		open: .34,
		caps: false,
		grow: -.006,
		inside: true
	}), edge, CLOTH).blend("hips", (_x, y) => ease(jy + .04, jy - .1, y));
}
/** Smaller all over, but the head not so much. */
var child = (r, k = .66) => {
	r.root.scale.setScalar(k);
	r.bones.get("head").scale.setScalar(1.4464);
	return r;
};
/** Heavier or slighter than most. */
var build = (r, wide, tall) => {
	r.root.scale.set(wide, tall, wide);
	return r;
};
/** The plainest thing to wear: a crew-neck work shirt. A starting point for everybody else in town. */
function loftShirt(b, color = "#44505a", k = 1) {
	const cuts = [
		[
			-.12,
			.2,
			.142,
			0,
			0,
			2.5
		],
		[
			-.05,
			.188,
			.136,
			0,
			0,
			2.4
		],
		[
			.06,
			.168,
			.124,
			0,
			.002,
			2.4
		],
		[
			.2,
			.182,
			.134,
			0,
			.01,
			2.4
		],
		[
			.31,
			.19,
			.13,
			0,
			.006,
			2.4
		],
		[
			.385,
			.19,
			.114,
			0,
			0,
			2.4
		],
		[
			.437,
			.155,
			.096,
			0,
			-.004,
			2.2
		],
		[
			.468,
			.1,
			.082,
			0,
			-.002,
			2
		],
		[
			.482,
			.07,
			.07,
			0,
			0,
			2
		]
	];
	for (const c of cuts) if (c[0] < .45) {
		c[1] *= k;
		if (c[0] > .1) c[2] *= (1 + k) / 2;
	}
	b.put("torso", loft(cuts, {
		rows: 40,
		seg: 40,
		bend: folds(.02, .09, k < 1 ? .002 : .005, 6)
	}), color, CLOTH).tint("torso", (x, y, _z, c) => dim(c, (1 - .3 * ease(.08, .17, abs(x)) * ease(.36, .2, y)) * mix(.66, 1, ease(-.12, .06, y)))).put("torso", ring(.062, .011, 30), color, CLOTH, {
		y: .484,
		z: .001,
		rx: PI$1 / 2 - .12
	});
}
var COATM = "#a97a1f";
var mags = () => human({
	face: MAGS,
	frame: {
		hips: .9,
		arm: .275,
		fore: .255,
		sx: .186,
		thigh: .42,
		lx: .088,
		neck: .51
	},
	fat: 1.08,
	pants: "#2f3a49",
	cuff: .1,
	boots: [
		"#7a5232",
		"#1d1a18",
		"#c9b48a",
		.19
	],
	sleeve: {
		color: COATM,
		stuff: SHELL,
		fat: 1.08
	},
	gloves: {
		color: "#a9824f",
		tips: false
	},
	mods: { handL: {
		shell: "#b8772a",
		frame: "#6d747e",
		light: "#ffb347"
	} },
	dress: dressMags,
	top: [hardhat, glasses("#3a3d42", "#c98a34", .0285, .019, 3.1)]
});
function dressMags(b, q) {
	const COAT = COATM;
	const TAPED = "#b4b8ae";
	b.r.both((_s, n) => {
		b.put(`foot${n}`, loft([
			[
				-.07,
				.045,
				.02,
				0,
				0,
				3
			],
			[
				0,
				.056,
				.027,
				0,
				0,
				3
			],
			[
				.06,
				.044,
				.02,
				0,
				0,
				3
			]
		], {
			rows: 8,
			seg: 18
		}), "#23262b", RUBBER, {
			y: 0,
			z: .069
		}).put(`foot${n}`, loft([[
			-.018,
			.083,
			.088
		], [
			.012,
			.083,
			.089
		]], {
			rows: 2,
			seg: 22,
			caps: false
		}), "#1b1d21", CLOTH, { y: -.004 });
	});
	const body = [
		[
			-.135,
			.196,
			.142,
			0,
			0,
			2.5
		],
		[
			-.06,
			.188,
			.14,
			0,
			.002,
			2.5
		],
		[
			.05,
			.176,
			.133,
			0,
			.004,
			2.5
		],
		[
			.18,
			.186,
			.142,
			0,
			.012,
			2.5
		],
		[
			.3,
			.194,
			.142,
			0,
			.01,
			2.5
		],
		[
			.385,
			.194,
			.122,
			0,
			0,
			2.4
		],
		[
			.437,
			.158,
			.1,
			0,
			-.006,
			2.2
		],
		[
			.466,
			.105,
			.085,
			0,
			-.004,
			2
		],
		[
			.48,
			.07,
			.07,
			0,
			-.002,
			2
		]
	];
	const wear = both(folds(.05, .07, .0055, 1), folds(-.1, .05, .005, 2), folds(.33, .07, .003, 4));
	const jy = q.hips + .08;
	const swing = (_x, y) => ease(jy + .04, jy - .1, y) * .75;
	b.put("torso", loft(body, {
		rows: 40,
		seg: 40,
		bend: wear
	}), COAT, SHELL).tint("torso", (x, y, z, c) => {
		dim(c, (1 - .32 * ease(.08, .17, abs(x)) * ease(.36, .2, y)) * mix(.66, 1, ease(-.14, .06, y)));
		if (z < 0) dim(c, .92);
		toward(c, [
			.09,
			.06,
			.03
		], .3 * bump(x, y, .09, -.07, .05, .05) + .24 * bump(x, y, -.07, .1, .045, .035));
	}).blend("hips", swing);
	for (const [lo, hi] of [[.115, .16], [-.085, -.045]]) b.put("torso", loft(body, {
		from: lo,
		to: hi,
		rows: 4,
		seg: 40,
		grow: .0035,
		bend: wear,
		caps: false
	}), TAPED, TAPE).blend("hips", swing);
	for (const s of [-1, 1]) b.put("torso", strap([
		[
			s * .12,
			.15,
			.143
		],
		[
			s * .122,
			.25,
			.146
		],
		[
			s * .121,
			.34,
			.135
		],
		[
			s * .117,
			.41,
			.099
		],
		[
			s * .112,
			.447,
			.045
		],
		[
			s * .11,
			.4555,
			-.01
		],
		[
			s * .112,
			.432,
			-.07
		],
		[
			s * .117,
			.36,
			-.12
		],
		[
			s * .121,
			.25,
			-.129
		],
		[
			s * .12,
			.15,
			-.122
		]
	], .0185, .0045, 70, .38), TAPED, TAPE);
	const zip = (x, y0, y1, out) => Array.from({ length: 12 }, (_, i) => {
		const y = mix(y0, y1, i / 11);
		const [, , d, , z] = cutAt(body, y);
		return [
			x,
			y,
			z + d + out
		];
	});
	b.put("torso", cable(zip(0, -.13, .462, .002), .0055), "#1d2024", RUBBER).blend("hips", swing).put("torso", cable(zip(.017, -.13, .462, -.001), .0065), COAT, SHELL).blend("hips", swing).put("torso", rbox(.012, .024, .008, .003), "#b9bec7", CHROME, {
		y: .4,
		z: .127
	});
	b.put("torso", rbox(.078, .075, .018, .008), COAT, SHELL, {
		x: -.085,
		y: .235,
		z: .146,
		ry: -.13
	}).tint("torso", (_x, _y, _z, c) => dim(c, .9)).put("torso", rbox(.084, .024, .021, .006), COAT, SHELL, {
		x: -.085,
		y: .268,
		z: .147,
		ry: -.13
	});
	b.put("torso", rbox(.042, .088, .026, .008), "#1f2227", PLASTIC, {
		x: .088,
		y: .255,
		z: .15,
		ry: .14
	}).put("torso", cyl(.005, .006, .07, 8, .002), "#15171a", RUBBER, {
		x: .101,
		y: .33,
		z: .146
	}).put("torso", rbox(.026, .014, .004, .002), "#7dffb0", glow(.9), {
		x: .089,
		y: .279,
		z: .1635,
		ry: .14
	}).put("torso", cable([
		[
			.075,
			.22,
			.158
		],
		[
			.05,
			.16,
			.166
		],
		[
			.075,
			.05,
			.15
		],
		[
			.12,
			-.02,
			.135
		]
	], .0036), "#15171a", RUBBER);
	b.put("torso", loft([
		[
			.43,
			.112,
			.1,
			0,
			-.006
		],
		[
			.47,
			.092,
			.088,
			0,
			-.002
		],
		[
			.505,
			.083,
			.084,
			0,
			.001
		],
		[
			.54,
			.085,
			.087,
			0,
			.004
		]
	], {
		rows: 10,
		seg: 34,
		open: .3,
		caps: false
	}), COAT, SHELL).put("torso", cable(Array.from({ length: 30 }, (_, i) => {
		const a = .3 + i / 29 * (PI$1 * 2 - .6);
		return [
			sin$1(a) * .082,
			.54,
			.004 + cos(a) * .084
		];
	}), .0052), COAT, SHELL).put("torso", cable([
		[
			.027,
			.45,
			.092
		],
		[
			.025,
			.5,
			.079
		],
		[
			.0245,
			.54,
			.084
		]
	], .0048), COAT, SHELL).put("torso", cable([
		[
			-.027,
			.45,
			.092
		],
		[
			-.025,
			.5,
			.079
		],
		[
			-.0245,
			.54,
			.084
		]
	], .0048), COAT, SHELL).put("torso", loft([
		[
			.46,
			.078,
			.076,
			0,
			.002
		],
		[
			.5,
			.07,
			.071,
			0,
			.002
		],
		[
			.53,
			.071,
			.074,
			0,
			.004
		]
	], {
		rows: 6,
		seg: 30,
		open: .55
	}), "#7a5a1c", CLOTH).put("torso", ring(.0585, .0165, 30), "#5b646e", CLOTH, {
		y: .492,
		z: .001,
		rx: PI$1 / 2 - .1
	});
	b.put("torso", loft([[
		.43,
		.09,
		.086,
		0,
		.004
	], [
		.492,
		.062,
		.064,
		0,
		.003
	]], {
		rows: 4,
		seg: 24
	}), "#4b535c", CLOTH);
	b.r.both((s, n) => {
		const w = -q.fore;
		b.put(`fore${n}`, loft([[
			w + .075,
			.0565,
			.0605
		], [
			w + .11,
			.0585,
			.0625
		]], {
			rows: 3,
			seg: 24,
			caps: false
		}), TAPED, TAPE);
		if (s > 0) b.put(`fore${n}`, loft([[
			w - .01,
			.04,
			.044
		], [
			w + .05,
			.047,
			.05
		]], {
			rows: 4,
			seg: 22
		}), "#8b6b3f", LEATHER);
	});
	b.put("hips", loft([[
		-.03,
		.2,
		.152,
		0,
		.002,
		2.5
	], [
		.014,
		.198,
		.15,
		0,
		.002,
		2.5
	]], {
		rows: 3,
		seg: 36,
		caps: false
	}), "#4a2f1c", LEATHER, { y: .045 }).put("hips", rbox(.05, .048, .012, .005), "#b08d4a", CHROME, {
		y: .038,
		z: .157
	});
	b.put("hips", loft([
		[
			-.13,
			.038,
			.026,
			0,
			0,
			3.2
		],
		[
			-.03,
			.05,
			.035,
			0,
			0,
			3.2
		],
		[
			.02,
			.05,
			.034,
			0,
			0,
			3.2
		]
	], {
		rows: 8,
		seg: 20
	}), "#6d4526", LEATHER, {
		x: .196,
		y: .03,
		z: .05,
		ry: 1.15
	}).put("hips", cyl(.012, .01, .1, 10, .004), "#c2371f", PLASTIC, {
		x: .215,
		y: .07,
		z: .06,
		rz: -.12
	}).put("hips", cyl(.01, .009, .09, 10, .004), "#e0b13a", PLASTIC, {
		x: .205,
		y: .068,
		z: .03,
		rz: -.05
	}).put("hips", rbox(.012, .11, .02, .004), "#a8aeb8", CHROME, {
		x: .212,
		y: .065,
		z: .088,
		rz: -.16
	});
	b.put("hips", ring(.042, .009, 24), "#a3342a", CLOTH, {
		x: -.212,
		y: -.035,
		z: .03,
		ry: PI$1 / 2 - .25
	}).put("hips", ring(.038, .009, 24), "#a3342a", CLOTH, {
		x: -.224,
		y: -.04,
		z: .032,
		ry: PI$1 / 2 - .2
	}).put("hips", cyl(.024, .024, .05, 16, .006), "#1c1e22", RUBBER, {
		x: -.15,
		y: .03,
		z: .135,
		ry: .5,
		rx: PI$1 / 2
	});
	const G = MAGS.hair;
	b.put("head", loft([
		[
			-.078,
			.05,
			.034,
			0,
			-.056
		],
		[
			-.03,
			.084,
			.067,
			0,
			-.05
		],
		[
			0,
			.094,
			.087,
			0,
			-.0425
		],
		[
			.03,
			.0985,
			.0985,
			0,
			-.034
		],
		[
			.07,
			.1,
			.112,
			0,
			-.022
		]
	], {
		rows: 14,
		seg: 40,
		bend: (p, a) => {
			const w = 1 + .018 * sin$1(a * 17 + p[1] * 30);
			p[0] *= w;
			if (p[2] < 0) p[2] *= w;
		}
	}), G, HAIR, {
		y: HY,
		z: HZ
	}).tint("head", (x, y, _z, c) => {
		toward(c, [
			.42,
			.4,
			.37
		], (.5 + .5 * sin$1(Math.atan2(x, y - HY) * 31 + x * 260)) * .4);
	});
	b.put("head", ball(.043, 18), G, HAIR, {
		y: .108,
		z: -.112,
		sy: .9,
		sz: .85
	}).tint("head", (x, y, _z, c) => toward(c, [
		.4,
		.38,
		.35
	], .35 + .35 * sin$1(x * 300 + y * 180))).put("head", ring(.026, .007, 18), "#1d2024", RUBBER, {
		y: .113,
		z: -.088,
		rx: .2
	});
	for (const s of [-1, 1]) {
		for (let i = 0; i < 5; i++) b.put("head", strap([
			[
				s * (.079 - i * .002),
				.224,
				.06999999999999999 - i * .012
			],
			[
				s * (.0895 + i * .0012),
				.194 - i * .004,
				.05 - i * .012
			],
			[
				s * (.0925 + i * .001),
				.171 - i * .002,
				.011999999999999999 - i * .007
			],
			[
				s * .0845,
				.146 - i * .005,
				-.044
			],
			[
				s * .052,
				.124 - i * .004,
				-.09
			],
			[
				s * .012,
				.113,
				-.109
			]
		], .0088, .0034, 30), i % 2 ? "#c2b5a3" : G, HAIR);
		b.put("head", cable([
			[
				s * .082,
				.21,
				.063
			],
			[
				s * .0885,
				.18,
				.05399999999999999
			],
			[
				s * .0875,
				.146,
				.048
			],
			[
				s * .0835,
				.128,
				.05399999999999999
			]
		], .0016), G, HAIR);
	}
}
function hardhat(b) {
	const HAT = "#d2602a";
	const at = {
		y: .21,
		z: .013999999999999999,
		rx: -.09
	};
	const dome = [
		[
			0,
			.119,
			.14
		],
		[
			.035,
			.1165,
			.137
		],
		[
			.068,
			.104,
			.123
		],
		[
			.094,
			.08,
			.096
		],
		[
			.11,
			.047,
			.058
		],
		[
			.1165,
			.008,
			.01
		]
	];
	b.put("head", loft(dome, {
		rows: 24,
		seg: 56
	}), HAT, PLASTIC, at).tint("head", (x, y, z, c) => {
		if (sin$1(x * 91 + z * 47) * sin$1(z * 73 - y * 60) * sin$1(x * 37 - y * 88) > .55) dim(c, .86);
		dim(c, mix(.74, 1, ease(.20800000000000002, .258, y)));
	});
	for (const x of [
		-.034,
		0,
		.034
	]) b.put("head", strap(Array.from({ length: 13 }, (_, i) => {
		const a = -1.12 + 2.24 * i / 12;
		const y = .1165 * cos(a * .98) ** .72;
		const [, w, d] = cutAt(dome, min$1(y, .1155));
		return [
			x * (1 - .1 * abs(a)),
			min$1(y, .1155) - (x ? .0062 * cos(a) : 0),
			sgn(a) * d * (x ? .965 : 1) * (abs(a) < .01 ? 0 : 1)
		];
	}), .0065, .0042, 40), HAT, PLASTIC, at);
	b.put("head", loft([
		[
			-.009,
			.124,
			.146
		],
		[
			-.004,
			.1365,
			.16
		],
		[
			.002,
			.1365,
			.16
		],
		[
			.008,
			.12,
			.142
		]
	], {
		rows: 8,
		seg: 52,
		bend: (p, a) => {
			const f = max$1(0, cos(a)) ** 1.6;
			const out = hypot(p[0], p[2]) > .05 ? 1 : 0;
			p[2] += f * .03 * out;
			p[1] -= f * .007 * out;
		}
	}), HAT, PLASTIC, at).tint("head", (_x, _y, _z, c) => dim(c, .9));
	b.put("head", loft([[
		.018,
		.1205,
		.1415
	], [
		.042,
		.1165,
		.1375
	]], {
		rows: 3,
		seg: 44,
		caps: false
	}), "#1b1d21", RUBBER, at).put("head", rbox(.058, .044, .026, .01), "#23262c", PLASTIC, {
		y: .254,
		z: .16399999999999998,
		rx: -.12
	}).put("head", cyl(.0175, .0175, .012, 20, .003), "#aab2bd", CHROME, {
		y: .255,
		z: .178,
		rx: PI$1 / 2 - .12
	}).put("head", cyl(.014, .014, .008, 20, .003), "#fff1cf", glow(3.2), {
		y: .256,
		z: .183,
		rx: PI$1 / 2 - .12
	});
	b.put("head", cyl(.017, .017, .004, 20, .001), "#e9e6da", PLASTIC, {
		x: .107,
		y: .273,
		z: .05,
		rz: -PI$1 / 2 + .38,
		ry: .05
	}).put("head", cyl(.011, .011, .005, 6, .001), "#2b5c8f", PLASTIC, {
		x: .1082,
		y: .2735,
		z: .05,
		rz: -PI$1 / 2 + .38,
		ry: .05
	}).put("head", rbox(.004, .018, .034, .001), "#2f8f86", PLASTIC, {
		x: -.1085,
		y: .27,
		z: .038,
		rz: -.34
	});
}
/** Twenty-five, always a bit cold: a shell he found, open over the hoodie he sleeps in, and his whole shop on his back. */
var COATT = "#1f6268";
var teo = () => human({
	face: TEO,
	frame: {
		hips: .945,
		arm: .285,
		fore: .265,
		sx: .178,
		thigh: .445,
		lx: .08,
		neck: .515
	},
	fat: 1,
	pants: "#3b3a3c",
	cuff: .085,
	boots: [
		"#34373d",
		"#cfc8b8",
		"#e08a3c",
		.14
	],
	sleeve: {
		color: COATT,
		stuff: SHELL,
		fat: .98
	},
	gloves: {
		color: "#26282d",
		tips: true
	},
	mods: {
		eyeL: "#ffb347",
		temple: "#5fffe6"
	},
	dress: dressTeo,
	top: [beanie, glasses("#8a8f98", "#2f8f9a", .0262, .0245, 2.15)]
});
function dressTeo(b, q) {
	const COAT = COATT;
	const HOODIE = "#a65a34";
	b.r.both((s, n) => {
		b.put(`leg${n}`, rbox(.026, .12, .1, .01), "#3b3a3c", CLOTH, {
			x: s * .079,
			y: -.25,
			z: .004,
			rz: s * .06
		}).tint(`leg${n}`, (_x, _y, _z, c) => dim(c, .85)).put(`leg${n}`, rbox(.03, .032, .106, .008), "#3b3a3c", CLOTH, {
			x: s * .081,
			y: -.198,
			z: .004,
			rz: s * .06
		});
	});
	const inner = [
		[
			-.09,
			.164,
			.124,
			0,
			0,
			2.4
		],
		[
			-.05,
			.166,
			.128,
			0,
			0,
			2.4
		],
		[
			.06,
			.152,
			.12,
			0,
			.002,
			2.4
		],
		[
			.2,
			.162,
			.126,
			0,
			.008,
			2.4
		],
		[
			.32,
			.166,
			.122,
			0,
			.006,
			2.4
		],
		[
			.41,
			.15,
			.1,
			0,
			0,
			2.3
		],
		[
			.465,
			.105,
			.085,
			0,
			-.004,
			2.1
		],
		[
			.5,
			.074,
			.074,
			0,
			-.002,
			2
		]
	];
	const outer = [
		[
			-.115,
			.183,
			.139,
			0,
			-.002,
			2.4
		],
		[
			-.05,
			.178,
			.138,
			0,
			-.002,
			2.4
		],
		[
			.06,
			.166,
			.13,
			0,
			0,
			2.4
		],
		[
			.2,
			.175,
			.136,
			0,
			.006,
			2.4
		],
		[
			.32,
			.184,
			.132,
			0,
			.004,
			2.4
		],
		[
			.395,
			.182,
			.114,
			0,
			-.002,
			2.3
		],
		[
			.447,
			.145,
			.097,
			0,
			-.008,
			2.1
		],
		[
			.495,
			.088,
			.084,
			0,
			-.008,
			2
		]
	];
	const jy = q.hips + .08;
	const swing = (_x, y) => ease(jy + .04, jy - .1, y) * .75;
	b.put("torso", loft(inner, {
		rows: 34,
		seg: 36,
		bend: both(folds(.04, .06, .005, 5), folds(.25, .08, .0025, 2))
	}), HOODIE, CLOTH).tint("torso", (x, y, _z, c) => dim(c, mix(.68, 1, ease(-.1, .1, y)) * mix(1, .6, ease(.045, .1, abs(x))))).blend("hips", swing);
	b.put("torso", loft([
		[
			-.05,
			.09,
			.006,
			0,
			0,
			3
		],
		[
			.03,
			.08,
			.007,
			0,
			0,
			3
		],
		[
			.055,
			.056,
			.006,
			0,
			0,
			3
		]
	], {
		rows: 8,
		seg: 20
	}), HOODIE, CLOTH, { z: .123 }).tint("torso", (_x, _y, _z, c) => dim(c, .82)).blend("hips", swing);
	for (const s of [-1, 1]) b.put("torso", cable([
		[
			s * .026,
			.478,
			.082
		],
		[
			s * .031,
			.42,
			.108
		],
		[
			s * .028,
			.35,
			.127
		],
		[
			s * .03,
			.3 + s * .012,
			.134
		]
	], .0032), "#e8dcc4", CLOTH).put("torso", cyl(.0042, .0042, .018, 8, .001), "#b9bec7", CHROME, {
		x: s * .03,
		y: .291 + s * .012,
		z: .1345
	});
	const wear = both(folds(.05, .07, .006, 7), folds(-.08, .05, .005, 3), folds(.33, .07, .003, 9));
	const gap = .36;
	b.put("torso", loft(outer, {
		rows: 38,
		seg: 40,
		bend: wear,
		open: gap,
		caps: false
	}), COAT, SHELL).tint("torso", (x, y, z, c) => {
		dim(c, (1 - .32 * ease(.08, .16, abs(x)) * ease(.36, .2, y)) * mix(.62, 1, ease(-.12, .06, y)));
		if (z < 0) dim(c, .92);
	}).blend("hips", swing);
	const edge = (s, out) => Array.from({ length: 18 }, (_, i) => {
		const y = mix(-.115, .49, i / 17);
		const [, w, d, , z, n] = cutAt(outer, y);
		const e = 2 / n;
		return [
			s * sin$1(gap) ** e * (w + out),
			y,
			z + cos(gap) ** e * (d + out)
		];
	});
	for (const s of [-1, 1]) b.put("torso", cable(edge(s, -.002), .0072), "#17494e", SHELL).blend("hips", swing).put("torso", cable(edge(s * .97, .002), .0028), "#c9ced6", CHROME).blend("hips", swing);
	for (const s of [-1, 1]) b.put("torso", rbox(.075, .016, .012, .005), "#17494e", SHELL, {
		x: s * .115,
		y: -.012,
		z: .123,
		ry: s * .5,
		rz: s * .5
	}).put("torso", rbox(.06, .013, .01, .004), "#e0963a", TAPE, {
		x: s * .108,
		y: .3,
		z: .122,
		ry: s * .36
	});
	const dip = (p, a, k) => {
		p[1] -= .05 * max$1(0, cos(a)) ** 5 * k;
		const w = sin$1(a * 5 + p[1] * 60) * .0025;
		p[0] += sin$1(a) * w;
		p[2] += cos(a) * w;
	};
	b.put("torso", loft([
		[
			.45,
			.115,
			.104,
			0,
			-.006
		],
		[
			.485,
			.102,
			.098,
			0,
			-.006
		],
		[
			.515,
			.092,
			.094,
			0,
			-.008
		],
		[
			.53,
			.082,
			.085,
			0,
			-.008
		],
		[
			.528,
			.075,
			.078,
			0,
			-.008
		]
	].sort((x, y) => x[0] - y[0]), {
		rows: 16,
		seg: 44,
		bend: dip,
		caps: false
	}), HOODIE, CLOTH).tint("torso", (_x, y, _z, c) => dim(c, mix(.75, 1, ease(.44, .5, y))));
	b.put("torso", cable(Array.from({ length: 41 }, (_, i) => {
		const a = i / 40 * PI$1 * 2;
		const p = [
			sin$1(a) * .08,
			.529,
			-.008 + cos(a) * .083
		];
		dip(p, a, 1);
		return p;
	}), .0095), HOODIE, CLOTH);
	b.put("torso", loft([[
		.4,
		.078,
		.08,
		0,
		-.008
	], [
		.495,
		.0735,
		.077,
		0,
		-.01
	]], {
		rows: 3,
		seg: 24
	}), "#d8d2c4", CLOTH);
	b.put("torso", loft([
		[
			.36,
			.05,
			.028,
			0,
			-.128,
			2.2
		],
		[
			.41,
			.1,
			.045,
			0,
			-.118,
			2.2
		],
		[
			.465,
			.12,
			.056,
			0,
			-.09,
			2.2
		],
		[
			.505,
			.098,
			.044,
			0,
			-.07,
			2.2
		],
		[
			.52,
			.05,
			.02,
			0,
			-.066,
			2.2
		]
	], {
		rows: 14,
		seg: 30,
		bend: folds(.45, .05, .004, 2)
	}), COAT, SHELL).put("torso", ball(.07, 20), HOODIE, CLOTH, {
		y: .497,
		z: -.075,
		sy: .42,
		sz: .55,
		sx: 1.12
	});
	b.r.both((_s, n) => {
		const w = -q.fore;
		b.put(`fore${n}`, loft([
			[
				w - .005,
				.034,
				.038
			],
			[
				w + .015,
				.041,
				.045
			],
			[
				w + .045,
				.042,
				.046
			]
		], {
			rows: 6,
			seg: 20
		}), HOODIE, CLOTH).put(`fore${n}`, loft([[
			w + .036,
			.0465,
			.0505
		], [
			w + .058,
			.0485,
			.0525
		]], {
			rows: 2,
			seg: 22,
			caps: false
		}), "#17494e", SHELL);
	});
	pack(b);
	const curl = TEO.hair;
	b.put("head", loft([
		[
			-.062,
			.05,
			.034,
			0,
			-.056
		],
		[
			-.025,
			.084,
			.069,
			0,
			-.049
		],
		[
			0,
			.0915,
			.086,
			0,
			-.0425
		],
		[
			.03,
			.0945,
			.0975,
			0,
			-.0345
		],
		[
			.07,
			.096,
			.108,
			0,
			-.0235
		]
	], {
		rows: 12,
		seg: 36,
		bend: (p, a) => {
			const w = 1 + .02 * sin$1(a * 15) * sin$1(p[1] * 220);
			p[0] *= w;
			p[2] *= w;
		}
	}), curl, HAIR, {
		y: HY,
		z: HZ
	});
	for (let i = 0; i < less(46, .6, 20); i++) {
		const r = (k) => abs(sin$1(i * 12.9898 * k + k) * 43758.5) % 1;
		const x = -.07 + .14 * r(1);
		const p = onFace(TEO, x, .063 + .012 * r(2) - .012 * r(3) ** 2 - abs(x) * .03);
		b.put("head", ring(.0052 + .003 * r(4), .0032, 10), curl, HAIR, {
			x: p[0],
			y: p[1],
			z: p[2] + .001 + .004 * r(5),
			rx: r(6) * 2.4 - 1.2,
			ry: r(7) * 2 - 1
		});
	}
	for (const s of [-1, 1]) for (let i = 0; i < less(16, .5, 8); i++) {
		const r = (k) => abs(sin$1(i * 7.77 * k + s) * 9758.5) % 1;
		b.put("head", ring(.0042 + .002 * r(1), .0028, 9), curl, HAIR, {
			x: s * (.0885 + .003 * r(2)),
			y: .216 - .045 * r(3),
			z: .03 + .03 * r(4),
			ry: PI$1 / 2 + r(5),
			rx: r(6) * 2
		});
	}
}
function beanie(b) {
	const RED = "#97383a";
	const at = {
		y: .218,
		z: .009999999999999998,
		rx: -.2
	};
	const knit = (deep) => (p, a) => {
		const w = 1 + deep * sin$1(a * 34);
		p[0] *= w;
		p[2] *= w;
	};
	b.put("head", loft([
		[
			.02,
			.1045,
			.122
		],
		[
			.055,
			.106,
			.124
		],
		[
			.09,
			.095,
			.112,
			0,
			-.006
		],
		[
			.115,
			.07,
			.082,
			0,
			-.014
		],
		[
			.128,
			.035,
			.042,
			0,
			-.02
		],
		[
			.131,
			.005,
			.006,
			0,
			-.022
		]
	], {
		rows: 20,
		seg: 136,
		bend: knit(.009)
	}), RED, CLOTH, at).tint("head", (x, _y, z, c) => dim(c, .86 + .14 * cos(Math.atan2(x, z - HZ) * 34)));
	b.put("head", loft([
		[
			-.012,
			.1035,
			.121
		],
		[
			-.006,
			.1105,
			.128
		],
		[
			.012,
			.1135,
			.131
		],
		[
			.032,
			.1115,
			.129
		],
		[
			.038,
			.104,
			.122
		]
	], {
		rows: 12,
		seg: 136,
		bend: knit(.013)
	}), RED, CLOTH, at).tint("head", (x, _y, z, c) => dim(c, .72 + .2 * cos(Math.atan2(x, z - HZ) * 34)));
	b.put("head", loft([[
		.05,
		.1085,
		.1265
	], [
		.072,
		.1045,
		.1225
	]], {
		rows: 3,
		seg: 40,
		caps: false
	}), "#1d1a18", LEATHER, at);
	for (const s of [-1, 1]) b.put("head", cyl(.031, .033, .034, 26, .006), "#4a3a2a", LEATHER, {
		x: s * .0375,
		y: .301,
		z: .12,
		rx: PI$1 / 2 - .42,
		rz: s * -.24
	}).put("head", ring(.028, .0048, 26), "#b08d4a", CHROME, {
		x: s * .0412,
		y: .3085,
		z: .13599999999999998,
		rx: -.42,
		ry: s * .24
	}).put("head", cyl(.0265, .0265, .006, 26, .002), "#5a3312", [
		.08,
		.1,
		.12,
		0
	], {
		x: s * .0412,
		y: .3085,
		z: .1358,
		rx: PI$1 / 2 - .42,
		rz: s * -.24
	});
	b.put("head", rbox(.022, .012, .012, .004), "#b08d4a", CHROME, {
		y: .306,
		z: .13699999999999998,
		rx: -.42
	});
}
function pack(b) {
	const BAG = "#6b5740";
	b.put("torso", loft([
		[
			-.02,
			.118,
			.062,
			0,
			0,
			3.4
		],
		[
			.03,
			.142,
			.078,
			0,
			0,
			3.4
		],
		[
			.2,
			.142,
			.08,
			0,
			0,
			3.4
		],
		[
			.32,
			.13,
			.072,
			0,
			.004,
			3.2
		],
		[
			.375,
			.095,
			.05,
			0,
			.012,
			2.8
		]
	], {
		rows: 24,
		seg: 36,
		bend: folds(.2, .2, .003, 4)
	}), BAG, CLOTH, { z: -.205 }).tint("torso", (_x, y, _z, c) => dim(c, mix(.65, 1, ease(-.02, .15, y))));
	b.put("torso", loft([
		[
			.02,
			.098,
			.03,
			0,
			0,
			3.4
		],
		[
			.13,
			.102,
			.034,
			0,
			0,
			3.4
		],
		[
			.17,
			.09,
			.026,
			0,
			0,
			3.4
		]
	], {
		rows: 10,
		seg: 28
	}), BAG, CLOTH, { z: -.285 }).tint("torso", (_x, _y, _z, c) => dim(c, .82)).put("torso", cable([
		[
			-.085,
			.152,
			-.314
		],
		[
			0,
			.156,
			-.32
		],
		[
			.085,
			.152,
			-.314
		]
	], .004), "#c9ced6", CHROME);
	b.put("torso", cyl(.043, .043, .25, 22, .01), "#3f4a3a", CLOTH, {
		y: .4,
		z: -.2,
		rz: PI$1 / 2
	});
	for (const s of [-1, 1]) b.put("torso", ring(.044, .0055, 20), "#2a211a", LEATHER, {
		x: s * .075,
		y: .4,
		z: -.2,
		ry: PI$1 / 2
	});
	for (let i = 0; i < 3; i++) b.put("torso", ring(.036, .0055, 22), [
		"#c2371f",
		"#1c1e22",
		"#d9a53a"
	][i], RUBBER, {
		x: .15 + i * .008,
		y: .13 - i * .004,
		z: -.2,
		ry: PI$1 / 2
	});
	b.put("torso", cyl(.0035, .0055, .4, 8, .001), "#aab2bd", CHROME, {
		x: -.128,
		y: .5,
		z: -.225,
		rz: .06
	}).put("torso", ball(.0095, 10), "#5fffe6", glow(2), {
		x: -.14,
		y: .705,
		z: -.225
	});
	for (const s of [-1, 1]) b.put("torso", strap([
		[
			s * .09,
			.33,
			-.2
		],
		[
			s * .1,
			.41,
			-.135
		],
		[
			s * .108,
			.452,
			-.075
		],
		[
			s * .112,
			.466,
			-.015
		],
		[
			s * .112,
			.44,
			.062
		],
		[
			s * .115,
			.38,
			.116
		],
		[
			s * .12,
			.28,
			.137
		],
		[
			s * .132,
			.17,
			.129
		],
		[
			s * .158,
			.085,
			.092
		],
		[
			s * .18,
			.045,
			.01
		],
		[
			s * .155,
			.035,
			-.12
		]
	], .019, .0075, 60, .4), "#3a2f24", CLOTH);
	b.put("torso", rbox(.034, .02, .01, .003), "#1c1e22", PLASTIC, {
		x: .119,
		y: .27,
		z: .147,
		ry: .35
	});
}
fitted(MAGS), fitted(TEO);
var SALF = {
	w: 1,
	jaw: .75,
	chin: .6,
	nose: 1.12,
	noseW: 1.2,
	cheek: 1.05,
	age: 1.8,
	lip: .7,
	lids: -.16,
	brow: 1.1,
	skin: "#d0a183",
	hair: "#dedad2",
	iris: "#5d7f96",
	lipTone: [
		.36,
		.13,
		.11
	],
	stubble: 0,
	arch: .7,
	smile: .35,
	smirk: .15,
	beard: 1,
	under: [
		.36,
		.31,
		.27
	]
};
/** Nineteen years on the 14. Still wears the cap. */
var sal = () => human({
	face: SALF,
	frame: {
		hips: .84,
		arm: .265,
		fore: .245,
		sx: .182,
		thigh: .39,
		lx: .092,
		neck: .495
	},
	fat: 1.12,
	pants: "#3b3f4a",
	cuff: .09,
	boots: [
		"#2a2624",
		"#141312",
		"#4a4642",
		.17
	],
	sleeve: {
		color: "#3d5566",
		stuff: CLOTH,
		fat: 1.08
	},
	gloves: {
		color: "#4a4038",
		tips: true
	},
	mods: { legR: {
		shell: "#7d7466",
		frame: "#5b626c",
		light: "#ffb347"
	} },
	dress: (b, q) => {
		loftShirt(b, "#b9ad96", .88);
		jacket(b, q, "#3d5566", "#2e4250");
		b.put("torso", rbox(.05, .02, .006, .003), "#d9b45a", CHROME, {
			x: .095,
			y: .31,
			z: .148,
			ry: .25
		});
		const wool = [
			[
				.17,
				.32,
				.205,
				0,
				-.012,
				3
			],
			[
				.26,
				.312,
				.2,
				0,
				-.012,
				3
			],
			[
				.36,
				.288,
				.182,
				0,
				-.012,
				2.9
			],
			[
				.445,
				.215,
				.145,
				0,
				-.014,
				2.5
			],
			[
				.492,
				.112,
				.102,
				0,
				-.012,
				2
			]
		];
		const o = {
			rows: 20,
			seg: 44,
			open: .62,
			caps: false,
			bend: (p, a) => {
				const w = .008 * sin$1(a * 9 + p[1] * 11) * ease(.5, .2, p[1]);
				p[0] += sin$1(a) * w;
				p[2] += cos(a) * w;
				p[1] -= .02 * abs(sin$1(a)) * ease(.3, .17, p[1]);
			}
		};
		b.put("torso", loft(wool, o), "#7c3b35", CLOTH).tint("torso", (_x, y, _z, c) => {
			if (sin$1(y * 150) > .72) toward(c, [
				.42,
				.3,
				.2
			], .6);
		}).put("torso", loft(wool, {
			...o,
			grow: -.008,
			inside: true
		}), "#4d2522", CLOTH);
	},
	top: [
		crop("#d2cdc4"),
		peaked("#34495a", "#26343f", "#d9b45a"),
		beard("#d9d5cd", "#f2efe8", .062, .35)
	]
});
var INESF = {
	w: .96,
	jaw: .45,
	chin: .6,
	nose: .95,
	noseW: .92,
	cheek: 1,
	age: .45,
	lip: 1.05,
	lids: -.24,
	brow: .62,
	skin: "#dcae8f",
	hair: "#2b1b17",
	iris: "#4a3324",
	lipTone: [
		.42,
		.11,
		.1
	],
	stubble: 0,
	arch: .35,
	smile: -.05,
	smirk: .2
};
/** Reads everything twice. No upgrades, on purpose. */
var ines = () => human({
	face: INESF,
	frame: {
		hips: .9,
		arm: .27,
		fore: .25,
		sx: .166,
		thigh: .42,
		lx: .082,
		neck: .495
	},
	fat: .98,
	pants: "#2b2d36",
	cuff: .09,
	boots: [
		"#3a2c28",
		"#1d1a18",
		"#3a2c28",
		.14
	],
	sleeve: {
		color: "#584374",
		stuff: CLOTH,
		fat: .94
	},
	dress: (b, q) => {
		loftShirt(b, "#c9c4b8", .82);
		jacket(b, q, "#584374", "#453459");
	},
	top: [
		bob("#2b1b17"),
		glasses("#26282d", null, .0265, .0205, 2.7),
		headset("#24272d", "#e14a7d")
	]
});
// src/cast3.ts
var FACE$1 = {
	...TEO,
	w: 1,
	jaw: .7,
	chin: .6,
	nose: 1,
	noseW: 1.05,
	cheek: 1,
	age: .6,
	lip: .95,
	lids: -.24,
	brow: .9,
	stubble: 0,
	arch: .2,
	smile: .2,
	smirk: .1
};
var FRAME$1 = {
	hips: .92,
	arm: .275,
	fore: .255,
	sx: .178,
	thigh: .43,
	lx: .086,
	neck: .505
};
var white = {
	shell: "#eef2f5",
	frame: "#c9d2da",
	light: "#bfeaff"
};
var who$1 = (face, o, frame = {}) => human({
	face: {
		...FACE$1,
		...face
	},
	frame: {
		...FRAME$1,
		...frame
	},
	fat: 1.05,
	pants: "#8d949c",
	cuff: .09,
	boots: [
		"#e8e4da",
		"#cfc8b8",
		"#f4f0e6",
		.12
	],
	sleeve: cloth$1("#c9d6cc"),
	...o
});
var cloth$1 = (color, fat = 1) => ({
	color,
	stuff: CLOTH,
	fat
});
var pam = () => who$1({
	skin: "#e6bfa2",
	hair: "#d9b46a",
	age: .8,
	w: .98,
	jaw: .5,
	cheek: 1.3,
	smile: .9,
	smirk: 0,
	brow: .7,
	iris: "#4a7a9a",
	lipTone: [
		.6,
		.16,
		.18
	]
}, {
	pants: "#e8e2d4",
	sleeve: cloth$1("#f08a7a", 1),
	dress: (b, q) => {
		loftShirt(b, "#ffffff", .86);
		jacket(b, q, "#f08a7a", "#d96a5a");
		b.put("torso", strap([
			[
				-.13,
				.46,
				.1
			],
			[
				-.02,
				.28,
				.168
			],
			[
				.13,
				.08,
				.15
			]
		], .032, .003, 18), "#f4f0e0", CLOTH).put("foreL", rbox(.085, .13, .03, .01), "#20262b", PLASTIC, {
			y: -.17,
			z: .045
		}).put("foreL", rbox(.07, .11, .008, .004), "#7dffb0", PLASTIC, {
			y: -.17,
			z: .062
		});
	},
	top: [bob("#d9b46a")]
}, {
	hips: .9,
	sx: .17
});
var bettina = () => build(who$1({
	skin: "#d8a888",
	hair: "#6a4a34",
	age: 1.1,
	w: 1.05,
	jaw: .5,
	cheek: .9,
	smile: .3,
	iris: "#4a3222"
}, {
	fat: 1.12,
	pants: "#9aa4b0",
	sleeve: cloth$1("#b9cfd8", 1.05),
	dress: (b, q) => {
		loftShirt(b, "#b9cfd8", 1);
		apron(b, q, "#f6f1e4", .15);
	},
	top: [bun("#6a4a34", "#f6f1e4"), bandana("#e9c9b0", "")]
}, { hips: .87 }), 1.06, .98);
var lindqvist = () => who$1({
	skin: "#ecc9b0",
	hair: "#e6e2da",
	age: 1.8,
	w: .95,
	jaw: .6,
	nose: 1.2,
	cheek: 1.4,
	smile: .1,
	iris: "#5a8aa0"
}, {
	pants: "#7a7266",
	sleeve: cloth$1("#d8cdb8", .94),
	dress: (b, q) => {
		loftShirt(b, "#d8cdb8", .92);
		vest(b, q, "#8a6a4a", () => {});
		apron(b, q, "#6a4a34", .5);
	},
	top: [
		crop("#a8a298"),
		moustache("#e6e2da", "#ffffff", .05, .35),
		glasses("#8a7440", null, .019, .015, 2.2)
	]
}, {
	hips: .93,
	sx: .166
});
var carmen = () => who$1({
	skin: "#b9805a",
	hair: "#1f1613",
	age: .5,
	w: .98,
	jaw: .5,
	lip: 1.15,
	smile: .4,
	iris: "#2e1c12",
	lipTone: [
		.5,
		.1,
		.14
	]
}, {
	pants: "#7f9a7a",
	sleeve: cloth$1("#f2d58a", 1),
	dress: (b, q) => {
		loftShirt(b, "#f2d58a", .95);
		apron(b, q, "#7f9a7a", .3);
		b.put("head", ball(.028, 10), "#e86a7a", CLOTH, {
			x: .1,
			y: .2,
			z: .03
		});
	},
	top: [long("#1f1613")]
}, {
	hips: .88,
	sx: .17
});
var abel = () => who$1({
	skin: "#5f3d2a",
	hair: "#17110e",
	age: .5,
	w: 1,
	jaw: .8,
	noseW: 1.25,
	lip: 1.15,
	iris: "#24140c",
	lipTone: [
		.24,
		.08,
		.07
	]
}, {
	pants: "#8fc4c4",
	sleeve: cloth$1("#8fc4c4", 1),
	mods: { handL: white },
	dress: (b, q) => {
		loftShirt(b, "#8fc4c4", .96);
		vest(b, q, "#f4f6f4", () => {});
	},
	top: [crop("#17110e"), glasses("#eef2f5", null, .022, .017, 2.4)]
}, { hips: .95 });
var junie = () => child(who$1({
	skin: "#e8bfa0",
	hair: "#b0632c",
	age: 0,
	w: 1,
	jaw: .3,
	chin: .3,
	nose: .6,
	cheek: .4,
	lids: -.4,
	brow: .6,
	smile: 0,
	iris: "#4f7a4a"
}, {
	pants: "#7a8fb0",
	boots: [
		"#f08a7a",
		"#d96a5a",
		"#ffffff",
		.14
	],
	sleeve: cloth$1("#f4e0a0", 1.05),
	dress: (b) => {
		loftShirt(b, "#f4e0a0", 1);
		for (let i = 0; i < 4; i++) b.put("torso", rbox(.24, .022, .012, .004), "#e86a7a", CLOTH, {
			y: .1 + i * .085,
			z: .148
		});
	},
	top: [plait("#b0632c", "#7fd0c0", 1)]
}));
var delphine = () => who$1({
	skin: "#6a4530",
	hair: "#a9a49c",
	age: 1.4,
	w: 1,
	jaw: .6,
	noseW: 1.25,
	lip: 1.1,
	smile: .1,
	lids: -.12,
	iris: "#2a1a10",
	lipTone: [
		.26,
		.1,
		.09
	]
}, {
	fat: 1.12,
	pants: "#5f5a70",
	sleeve: cloth$1("#8a6f9a", 1.25),
	dress: (b, q) => {
		loftShirt(b, "#c9bfd8", .9);
		longCoat(b, q, "#8a6f9a", "#6a5480");
		b.put("foreR", cyl(.004, .004, .24, 6), "#d9d2c0", BARE, {
			y: -.27,
			z: .08,
			rz: .9
		}).put("foreL", cyl(.004, .004, .24, 6), "#d9d2c0", BARE, {
			y: -.27,
			z: .08,
			rz: -.9
		}).put("foreL", ball(.055, 12), "#e86a7a", CLOTH, {
			y: -.36,
			z: .06
		});
	},
	top: [plait("#a9a49c", "#d8d4cc", 0), glasses("#2a2d33", null, .028, .024, 2.1)]
}, { hips: .86 });
var gus = (neat) => () => who$1({
	skin: neat ? "#f0ccb4" : "#e0b498",
	hair: "#8d867c",
	age: neat ? 1 : 1.6,
	w: 1.04,
	jaw: .7,
	nose: 1.15,
	smile: neat ? .5 : .25,
	iris: neat ? "#7fd8ff" : "#5a7a8a"
}, {
	fat: 1.12,
	pants: "#8a8472",
	sleeve: cloth$1("#c98a5a", 1.12),
	mods: neat ? {
		handL: white,
		handR: white,
		temple: "#bfeaff"
	} : {},
	dress: (b, q) => {
		loftShirt(b, "#f4efe0", .9);
		jacket(b, q, "#c98a5a", "#a86a3e");
		for (let i = 0; i < 4; i++) b.put("torso", cyl(.009, .009, .006, 10, .002), "#5a3a24", PLASTIC, {
			x: .02,
			y: .08 + i * .08,
			z: .16,
			rx: Math.PI / 2
		});
	},
	top: [crop("#8d867c"), moustache("#a39b90", "#d8d0c4", neat ? .05 : .062, neat ? .15 : .5)]
}, { hips: .9 });
var warren = () => build(who$1({
	skin: "#d8a78a",
	hair: "#8f8a82",
	age: 1.3,
	w: .92,
	jaw: .6,
	chin: .9,
	nose: 1.25,
	noseW: .85,
	cheek: 1.4,
	smile: -.4,
	iris: "#6a7a6a"
}, {
	fat: .94,
	pants: "#6f7a88",
	sleeve: cloth$1("#dfe8f0", .92),
	dress: (b) => {
		loftShirt(b, "#dfe8f0", .92);
		b.put("torso", rbox(.05, .07, .02, .006), "#ffd45a", PLASTIC, {
			x: .13,
			y: -.06,
			z: .12
		}).put("torso", cyl(.004, .004, .13, 6), "#2f4f8a", PLASTIC, {
			x: -.08,
			y: .32,
			z: .155
		});
	},
	top: [crop("#6a645c"), glasses("#4a4a4a", null, .024, .016, 3)]
}, {
	hips: .97,
	thigh: .46,
	sx: .165
}), .94, 1.05);
var yusuf = () => build(who$1({
	skin: "#c08a62",
	hair: "#2a211c",
	age: 1,
	w: 1.08,
	jaw: .95,
	nose: 1.2,
	noseW: 1.2,
	smile: .5,
	iris: "#3a2414",
	beard: 1,
	under: [
		.16,
		.12,
		.1
	]
}, {
	fat: 1.26,
	pants: "#6a6f7a",
	sleeve: cloth$1("#a9c4a0", 1.18),
	dress: (b, q) => {
		loftShirt(b, "#a9c4a0", 1.1);
		apron(b, q, "#d8574a", .5);
	},
	top: [crop("#2a211c"), beard("#2a211c", "#5a5048", .075, .4)]
}, {
	hips: .92,
	sx: .192
}), 1.12, 1.02);
var tilly = () => who$1({
	skin: "#d8ab8a",
	hair: "#7a3a2a",
	age: 1,
	w: .96,
	jaw: .5,
	nose: 1.1,
	smirk: .5,
	lids: -.3,
	iris: "#4a6a3a"
}, {
	pants: "#5a6a4a",
	boots: [
		"#4f5f3a",
		"#2f3a22",
		"#6a7a4a",
		.3
	],
	sleeve: cloth$1("#7a8a5a", 1.05),
	gloves: {
		color: "#f4f4f0",
		tips: false
	},
	dress: (b, q) => {
		loftShirt(b, "#c9c4a8", .92);
		vest(b, q, "#7a8a5a", () => {});
		[
			"#8c3b34",
			"#2f6f78",
			"#d9a53a",
			"#5a4a6a",
			"#c9b48a"
		].forEach((c, i) => b.put("torso", rbox(.25 - i % 2 * .03, .045, .17, .006), c, CLOTH, {
			x: i % 2 * .012,
			y: .14 + i * .05,
			z: -.2
		}));
	},
	top: [long("#7a3a2a"), wideHat("#8a7a4a", "#4a5a34", .22)]
}, { hips: .88 });
var raj = () => who$1({
	skin: "#8a5a3e",
	hair: "#17110e",
	age: .35,
	w: .97,
	jaw: .65,
	nose: 1.1,
	lids: -.1,
	iris: "#2a1a10",
	beard: .6,
	under: [
		.12,
		.09,
		.08
	]
}, {
	pants: "#4f5a6a",
	boots: [
		"#7fe07a",
		"#3f8a4a",
		"#ffffff",
		.12
	],
	sleeve: cloth$1("#dfe6ea", .94),
	dress: (b) => {
		loftShirt(b, "#dfe6ea", .94);
		b.put("torso", rbox(.055, .08, .012, .004), "#ffd45a", PLASTIC, {
			x: .085,
			y: .27,
			z: .156
		}).put("torso", rbox(.03, .03, .014, .004), "#2a2d33", PLASTIC, {
			x: .085,
			y: .275,
			z: .158
		});
	},
	top: [
		crop("#17110e"),
		beard("#17110e", "#2a2018", .018, .1),
		headset("#eef2f5", "#7dffb0")
	]
}, {
	hips: .94,
	sx: .17
});
var neil = () => who$1({
	skin: "#e8cdb8",
	hair: "#a8a094",
	age: 1.2,
	w: .98,
	jaw: .4,
	chin: .4,
	smile: -.2,
	lids: -.05,
	iris: "#7a8a9a"
}, {
	pants: "#a49a90",
	boots: [
		"#c9a07a",
		"#a8805a",
		"#e8dcc8",
		.08
	],
	sleeve: cloth$1("#b0a4b8", 1.1),
	dress: (b, q) => {
		loftShirt(b, "#e8e2d8", .9);
		longCoat(b, q, "#b0a4b8", "#8a7e94");
	},
	top: [crop("#a8a094")]
}, { hips: .89 });
var todd = () => who$1({
	skin: "#d9a98a",
	hair: "#8a6a4a",
	age: .7,
	w: 1.02,
	jaw: .6,
	smile: -.3,
	lids: -.05,
	iris: "#6a5a3a"
}, {
	fat: 1.1,
	pants: "#5f7a8a",
	sleeve: cloth$1("#5f7a8a", 1.08),
	dress: (b, q) => {
		loftShirt(b, "#5f7a8a", 1.04);
		vest(b, q, "#4a6474", () => {});
		b.put("torso", rbox(.08, .035, .01, .004), "#f4f0e0", CLOTH, {
			x: .08,
			y: .28,
			z: .163
		});
	},
	top: [crop("#8a6a4a"), ballcap("#4a6474", "#f4f0e0")]
}, { hips: .9 });
/** Neighbours: six of them, as alike as six people can be who picked their own clothes. */
var neighbor = (n) => () => who$1({
	skin: [
		"#e6bfa2",
		"#c08a62",
		"#8a5a3e",
		"#f0d0b8",
		"#6a4530",
		"#d8ab8a"
	][n % 6],
	hair: [
		"#8a6a4a",
		"#2a2018",
		"#17110e",
		"#c9a45a",
		"#2a2320",
		"#a8a094"
	][n % 6],
	age: .3 + n % 4 * .3,
	w: .95 + n % 3 * .04,
	jaw: .4 + n % 3 * .2,
	nose: .85 + n % 4 * .12,
	smile: .6,
	iris: [
		"#4a7a9a",
		"#3a2414",
		"#2a1a10",
		"#5a8a6a",
		"#24140c",
		"#6a7a8a"
	][n % 6]
}, {
	pants: "#d8d0c0",
	sleeve: cloth$1([
		"#bcd8c4",
		"#b8d0c8",
		"#c4d8b8",
		"#bcd8c4",
		"#b4d0c0",
		"#c0d8cc"
	][n % 6]),
	dress: (b, q) => {
		loftShirt(b, "#fbf8f0", .88);
		(n % 2 ? jacket : vest)(b, q, [
			"#bcd8c4",
			"#b8d0c8",
			"#c4d8b8",
			"#bcd8c4",
			"#b4d0c0",
			"#c0d8cc"
		][n % 6], n % 2 ? "#9ab8a4" : () => {});
	},
	top: [[
		bob,
		crop,
		puffs,
		long,
		crop,
		crop
	][n % 6]([
		"#8a6a4a",
		"#2a2018",
		"#17110e",
		"#c9a45a",
		"#2a2320",
		"#a8a094"
	][n % 6], "#f4f0e0")]
}, { hips: .86 + n % 3 * .04 });
/** Finished friends: everything about them is finished. Number 1 is the old one with a panel in the back of the neck. */
var friend = (n) => () => who$1([
	{
		skin: "#f0cdb8",
		hair: "#d9b46a",
		cheek: 1.2,
		smile: 1,
		brow: .6,
		iris: "#5ab0d8",
		lipTone: [
			.7,
			.3,
			.3
		]
	},
	{
		skin: "#d8b49a",
		hair: "#a9a49c",
		age: .9,
		smile: -.05,
		lids: -.12,
		iris: "#6a7a8a"
	},
	{
		skin: "#9a6a4a",
		hair: "#1f1613",
		smile: 1,
		brow: .6,
		iris: "#5ab0d8"
	}
][n], {
	pants: n === 1 ? "#7f868c" : "#ffffff",
	mods: {
		handL: white,
		handR: white,
		temple: n === 1 ? "#ffc56a" : "#bfeaff"
	},
	sleeve: cloth$1([
		"#f7bfcb",
		"#aab4b8",
		"#bfe0e8"
	][n]),
	dress: (b, q) => {
		loftShirt(b, "#ffffff", .88);
		if (n === 1) vest(b, q, "#aab4b8", () => {});
		else jacket(b, q, [
			"#f7bfcb",
			"",
			"#bfe0e8"
		][n], [
			"#e89aac",
			"",
			"#8fc4d4"
		][n]);
		b.put("torso", rbox(.09, .04, .01, .004), "#fffdf4", CLOTH, {
			x: .08,
			y: .29,
			z: .168
		});
	},
	top: [
		[bob("#d9b46a")],
		[crop("#6f6a66")],
		[puffs("#1f1613", "#bfe0e8")]
	][n]
}, { hips: .9 });
var CAST3 = {
	PAM: {
		tint: "#ffa08a",
		pitch: 372,
		rig: pam
	},
	BETTINA: {
		tint: "#cfe4ec",
		pitch: 262,
		rig: bettina
	},
	LINDQVIST: {
		name: "MR. LINDQVIST",
		tint: "#e8d8b8",
		pitch: 139,
		rig: lindqvist
	},
	CARMEN: {
		tint: "#ffe08a",
		pitch: 330,
		rig: carmen
	},
	ABEL: {
		tint: "#9fe0dc",
		pitch: 156,
		rig: abel
	},
	JUNIE: {
		tint: "#ffd0a0",
		pitch: 520,
		rig: junie,
		far: 1
	},
	DELPHINE: {
		tint: "#cbb0e0",
		pitch: 220,
		rig: delphine
	},
	GUS: {
		tint: "#e8b088",
		pitch: 147,
		rig: gus(false)
	},
	GUS2: {
		name: "GUS",
		tint: "#bfe6ff",
		pitch: 147,
		rig: gus(true)
	},
	WARREN: {
		tint: "#c9d8e8",
		pitch: 175,
		rig: warren
	},
	YUSUF: {
		tint: "#b8dca8",
		pitch: 128,
		rig: yusuf,
		far: 1.3
	},
	TILLY: {
		tint: "#cfd890",
		pitch: 294,
		rig: tilly,
		far: 1.3
	},
	RAJ: {
		tint: "#9be89a",
		pitch: 208,
		rig: raj
	},
	NEIL: {
		tint: "#c8bcd0",
		pitch: 185,
		rig: neil
	},
	TODD: {
		tint: "#a8c4d4",
		pitch: 165,
		rig: todd
	},
	CAROL: {
		tint: "#d8e8dc",
		pitch: 311,
		rig: neighbor(3)
	},
	PRIYA: {
		tint: "#ffb0c0",
		pitch: 330
	},
	SUNNY: {
		tint: "#ffe45a",
		pitch: 466
	},
	NINE: {
		name: "NINE-SEVENTEEN",
		tint: "#f0f4f6",
		pitch: 233,
		rig: friend(1)
	},
	FRIEND: {
		tint: "#ffd0e0",
		pitch: 554,
		rig: friend(0)
	},
	FRIEND3: {
		name: "FRIEND",
		tint: "#d0ecf4",
		pitch: 520,
		rig: friend(2)
	},
	GREETER: {
		tint: "#ffd8e0",
		pitch: 587
	},
	DESK: {
		name: "WELCOME DESK",
		tint: "#ffe6b0",
		pitch: 494
	},
	MODBOT: {
		name: "MOD BOT",
		tint: "#c0c8d0",
		pitch: 247
	},
	KEEPER: {
		name: "GROUNDSKEEPER",
		tint: "#ffb45a",
		pitch: 87
	},
	PERSONA: {
		tint: "#ffffff",
		pitch: 392
	},
	CREW: {
		name: "CREW TWO",
		tint: "#ffcf7a",
		pitch: 180
	},
	NEIGHBOR: {
		tint: "#d8e8dc",
		pitch: 300
	},
	...Object.fromEntries([
		0,
		1,
		2,
		3,
		4,
		5
	].map((n) => [`NB${n}`, {
		name: "NEIGHBOR",
		tint: "#d8e8dc",
		pitch: 262 + n * 18,
		rig: neighbor(n)
	}]))
};
// src/cast.ts
/** Everybody who speaks: their colour in the talk box, how high their voice is, and what they look like. */
var FACE = {
	...TEO,
	w: 1,
	jaw: .7,
	chin: .6,
	nose: 1,
	noseW: 1.05,
	cheek: 1,
	age: .6,
	lip: .95,
	lids: -.24,
	brow: .9,
	stubble: 0,
	arch: .2,
	smile: 0,
	smirk: .15
};
var FRAME = {
	hips: .92,
	arm: .275,
	fore: .255,
	sx: .178,
	thigh: .43,
	lx: .086,
	neck: .505
};
var iron = (shell, light) => ({
	shell,
	frame: "#5b626c",
	light
});
var who = (face, o, frame = {}) => human({
	face: {
		...FACE,
		...face
	},
	frame: {
		...FRAME,
		...frame
	},
	fat: 1.05,
	pants: "#34383f",
	cuff: .09,
	boots: [
		"#3a2f28",
		"#161412",
		"#5a5248",
		.16
	],
	...o
});
var cloth = (color, fat = 1) => ({
	color,
	stuff: CLOTH,
	fat
});
var volt = () => build(who({
	skin: "#8a5a3e",
	hair: "#c9c4bb",
	age: 1.6,
	w: 1.05,
	jaw: .8,
	smile: .3,
	smirk: .5,
	iris: "#3b2415",
	lipTone: [
		.3,
		.08,
		.07
	]
}, {
	fat: 1.2,
	pants: "#3b3a34",
	boots: [
		"#c9a227",
		"#2a2410",
		"#c9a227",
		.2
	],
	sleeve: cloth("#5a4a63", 1.15),
	gloves: {
		color: "#2b2d33",
		tips: true
	},
	dress: (b, q) => {
		loftShirt(b, "#5a4a63", 1.04);
		vest(b, q, "#3d4a3a", (bb, x, y, z, i) => {
			bb.put("torso", cyl(.014, .014, .062, 12, .003), [
				"#d9a53a",
				"#b8452f",
				"#2f7f8a",
				"#8a9a3a"
			][i % 4], PLASTIC, {
				x: x * 1.04,
				y,
				z: z + .008
			}).put("torso", cyl(.006, .006, .01, 8, .001), "#cfd6de", BARE, {
				x: x * 1.04,
				y: y + .035,
				z: z + .008
			});
		});
	},
	top: [plait("#c9c4bb", "#e6e2da", 1), lens(1, "#9fe8ff")]
}, {
	hips: .82,
	thigh: .38,
	sx: .186
}), 1.1, .95);
var linh = () => who({
	skin: "#d9ab86",
	hair: "#1a1513",
	w: .97,
	jaw: .5,
	nose: .86,
	noseW: 1.05,
	age: .4,
	iris: "#2e1c12",
	lipTone: [
		.42,
		.11,
		.1
	],
	smirk: .3,
	lids: -.2
}, {
	pants: "#2f3340",
	sleeve: cloth("#8c3b34", .95),
	mods: { handR: iron("#c9ced6", "#ffb347") },
	dress: (b, q) => {
		loftShirt(b, "#8c3b34", .96);
		apron(b, q, "#d8cdb8", .9);
	},
	top: [bun("#1a1513", "#c43f55"), bandana("#2f6f78", "x")]
}, {
	hips: .88,
	thigh: .41,
	sx: .168
});
var dov = () => who({
	skin: "#c79471",
	hair: "#4a3a2c",
	age: 1.1,
	w: 1.03,
	nose: 1.25,
	noseW: 1.2,
	jaw: .8,
	smile: .4,
	smirk: -.4,
	iris: "#5a4a2a"
}, {
	fat: 1.14,
	pants: "#4a3f35",
	sleeve: cloth("#2f7a6b", 1.08),
	dress: (b) => {
		loftShirt(b, "#2f7a6b", 1.06);
		for (let i = 0; i < 26; i++) {
			const a = -1.1 + i % 9 * .28;
			const y = -.05 + Math.floor(i / 9) * .14 + i % 2 * .05;
			b.put("torso", ball(.016, 8), [
				"#ffcf5a",
				"#ff7f5a",
				"#f4efe2"
			][i % 3], CLOTH, {
				x: Math.sin(a) * .176,
				y,
				z: Math.cos(a) * .142 + .006,
				sz: .3
			});
		}
		b.put("torso", rbox(.13, .16, .05, .015), "#2a2d33", PLASTIC, {
			y: .2,
			z: .165
		}).put("torso", cyl(.036, .036, .012, 20, .003), "#8a8f98", BARE, {
			y: .17,
			z: .194,
			rx: Math.PI / 2
		}).put("torso", rbox(.07, .014, .006, .002), "#ffb347", glow(1.2), {
			y: .245,
			z: .192
		});
		for (const [x, h] of [
			[.12, .42],
			[.145, .55],
			[.17, .36]
		]) b.put("torso", cyl(.0025, .004, h, 6, .001), "#cfd6de", BARE, {
			x,
			y: .28 + h / 2,
			z: .16
		});
	},
	top: [crop("#4a3a2c"), moustache("#4a3a2c", "#6a5540", .075, .15)]
}, { hips: .89 });
var pete = () => build(who({
	skin: "#e0b79a",
	hair: "#8a4a2a",
	age: .8,
	w: .93,
	jaw: .4,
	chin: .8,
	nose: 1.2,
	noseW: .85,
	cheek: 1.4,
	smirk: .6,
	iris: "#3f6a5a"
}, {
	fat: .92,
	pants: "#3a3340",
	sleeve: cloth("#d8d0bd", .88),
	mods: { eyeL: "#ffd84a" },
	dress: (b, q) => {
		loftShirt(b, "#d8d0bd", .94);
		vest(b, q, "#4a2f3a", (bb, x, y, z, i) => {
			if (i % 5 === 0) bb.put("torso", cyl(.004, .004, .09, 6, .001), [
				"#c43f55",
				"#2f6f78",
				"#d9a53a"
			][i % 3], PLASTIC, {
				x,
				y,
				z: z + .006
			});
		});
	},
	top: [
		crop("#8a4a2a"),
		eyeshade("#2f9a5a"),
		moustache("#8a4a2a", "#a8623c", .03, .05)
	]
}, {
	hips: .96,
	thigh: .45,
	sx: .164
}), .95, 1.02);
var reader = () => who({
	skin: "#b98a6a",
	hair: "#bdb6a8",
	age: 1.9,
	w: 1,
	nose: 1.2,
	lids: -.12,
	iris: "#4a5a6a",
	beard: 1,
	under: [
		.3,
		.26,
		.21
	]
}, {
	pants: "#3d3a36",
	sleeve: cloth("#4d4638", 1.06),
	dress: (b, q) => {
		loftShirt(b, "#a89c84", .88);
		longCoat(b, q, "#4d4638", "#39342a");
		b.put("foreL", strap([
			[
				.02,
				-.33,
				.06
			],
			[
				.03,
				-.42,
				.12
			],
			[
				.03,
				-.62,
				.13
			],
			[
				.02,
				-.85,
				.11
			]
		], .055, .0015, 14), "#efe8d6", CLOTH);
	},
	top: [
		crop("#bdb6a8"),
		beard("#c9c2b4", "#e6e0d4", .17, .5),
		glasses("#3a3d42", null, .018, .0145, 2.1)
	]
}, { hips: .9 });
var reyes = () => who({
	skin: "#7d4f35",
	hair: "#17110e",
	age: .8,
	w: .98,
	jaw: .6,
	lids: -.14,
	noseW: 1.2,
	lip: 1.15,
	iris: "#2e1a10",
	lipTone: [
		.26,
		.08,
		.07
	],
	smile: -.2
}, {
	pants: "#2f6f78",
	boots: [
		"#d8d8d8",
		"#f0f0f0",
		"#9aa0a8",
		.12
	],
	sleeve: cloth("#2f6f78", .96),
	mods: { handR: iron("#e6ebf0", "#7dffb0") },
	dress: (b, q) => {
		loftShirt(b, "#2f6f78", .84);
		jacket(b, q, "#c9ced6", "#aeb5bf");
		b.put("torso", strap([
			[
				-.06,
				.3,
				.15
			],
			[
				-.075,
				.42,
				.11
			],
			[
				0,
				.5,
				-.07
			],
			[
				.075,
				.42,
				.11
			],
			[
				.05,
				.2,
				.158
			],
			[
				.02,
				.12,
				.158
			]
		], .005, .005, 40, .42), "#23262c", LEATHER).put("torso", cyl(.018, .018, .01, 18, .003), "#cfd6de", BARE, {
			x: .02,
			y: .11,
			z: .162,
			rx: Math.PI / 2
		});
	},
	top: [bun("#17110e", "#7dffb0"), mask("#cfe6ee", true)]
}, {
	hips: .91,
	sx: .17
});
/** Eighty-one, fourth floor, one chair. */
var rosa = () => who({
	skin: "#c99a78",
	hair: "#e8e6e2",
	age: 1.9,
	w: .97,
	jaw: .4,
	cheek: 1.2,
	nose: 1,
	lids: -.05,
	iris: "#4a3222",
	smile: .4
}, {
	fat: 1.03,
	pants: "#5a4a5f",
	sleeve: cloth("#8a5a7a", 1.02),
	dress: (b, q) => {
		loftShirt(b, "#8a5a7a", .92);
		apron(b, q, "#e8ddc8");
	},
	top: [bun("#e8e6e2", "#8a5a7a"), glasses("#7a5a3a", null, .019, .016, 2.2)]
}, {
	hips: .8,
	sx: .17
});
/** Volt's niece, on the fourth floor. */
var imani = () => child(who({
	skin: "#7a4c33",
	hair: "#17110e",
	age: 0,
	w: 1,
	jaw: .3,
	chin: .3,
	nose: .62,
	noseW: 1.2,
	cheek: .4,
	lids: -.38,
	lip: 1.1,
	brow: .6,
	smile: .4,
	iris: "#2a1a10"
}, {
	fat: 1,
	pants: "#cfe3ea",
	boots: [
		"#e8e2d0",
		"#c9c2b0",
		"#8a8272",
		.1
	],
	sleeve: {
		color: "#cfe3ea",
		stuff: SHELL,
		fat: 1.1
	},
	dress: (b) => {
		loftShirt(b, "#cfe3ea", .95);
	},
	top: [puffs("#17110e", "#ffd84a"), mask("#e8f4f8")]
}));
var nadia = () => child(who({
	skin: "#9a6544",
	hair: "#1a1210",
	age: 0,
	w: 1,
	jaw: .3,
	chin: .3,
	nose: .62,
	noseW: 1.1,
	cheek: .4,
	lids: -.42,
	lip: 1,
	brow: .6,
	smile: .5,
	iris: "#3a2214"
}, {
	fat: 1.02,
	pants: "#4a5a78",
	boots: [
		"#c43f55",
		"#7a1f30",
		"#c43f55",
		.2
	],
	sleeve: {
		color: "#e0b428",
		stuff: SHELL,
		fat: 1.15
	},
	dress: (b, q) => {
		loftShirt(b, "#c96a4a", .9);
		jacket(b, q, "#e0b428", "#c49a1c", SHELL, .2);
		b.put("torso", rbox(.09, .08, .07, .02), "#8fd0ff", PLASTIC, {
			x: .17,
			y: .53,
			z: 0
		}).put("torso", rbox(.06, .05, .05, .015), "#d8dde4", PLASTIC, {
			x: .17,
			y: .6,
			z: .005
		});
		for (const s of [-1, 1]) b.put("torso", ball(.009, 8), "#5dffe6", glow(2), {
			x: .17 + s * .014,
			y: .605,
			z: .032
		});
	},
	top: [puffs("#1a1210", "#e14a7d")]
}));
var oduya = () => who({
	skin: "#5a3826",
	hair: "#8f8a82",
	age: 1.2,
	w: 1.04,
	jaw: .95,
	noseW: 1.3,
	lip: 1.1,
	iris: "#24140c",
	lipTone: [
		.17,
		.06,
		.05
	],
	beard: .95,
	under: [
		.2,
		.18,
		.16
	]
}, {
	fat: 1.14,
	pants: "#1d2430",
	sleeve: cloth("#1f2b40", 1.12),
	gloves: {
		color: "#15171b",
		tips: false
	},
	dress: (b, q) => {
		loftShirt(b, "#c9c4b8", .9);
		longCoat(b, q, "#1f2b40", "#16202f");
		for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.put("torso", cyl(.011, .011, .007, 14, .002), "#d9b45a", BARE, {
			x: s * .075,
			y: .06 + i * .1,
			z: .152,
			rx: Math.PI / 2
		});
	},
	top: [
		crop("#8f8a82"),
		peaked("#e8e6de", "#1f2b40", "#d9b45a"),
		beard("#8f8a82", "#b3aea6", .03, .25)
	]
}, {
	hips: .94,
	sx: .19
});
var bram = () => build(who({
	skin: "#dba58a",
	hair: "#a3431f",
	age: .7,
	w: 1.08,
	jaw: 1,
	chin: .9,
	nose: 1.1,
	noseW: 1.25,
	iris: "#4a7a8a",
	beard: 1,
	under: [
		.32,
		.12,
		.05
	],
	smirk: .3
}, {
	fat: 1.25,
	pants: "#3a4048",
	sleeve: cloth("#7a2f2a", 1.2),
	mods: { armR: iron("#d9a53a", "#ff7a2e") },
	dress: (b, q) => {
		loftShirt(b, "#7a2f2a", 1.1);
		vest(b, q, "#d96a1f", (bb, x, y, z, i) => {
			if (i % 3 === 0) bb.put("torso", cyl(.013, .013, .006, 14, .002), [
				"#e8e2d0",
				"#d9b45a",
				"#2f6f78"
			][i % 4 % 3], PLASTIC, {
				x,
				y,
				z: z + .006,
				rx: Math.PI / 2
			});
		});
	},
	top: [
		crop("#a3431f"),
		beard("#a3431f", "#c9602c", .15, .6),
		bandana("#2a2d33", "")
	]
}, {
	hips: .95,
	sx: .196
}), 1.14, 1.06);
var quill = () => who({
	skin: "#caa184",
	hair: "#5a5a5a",
	age: 1.3,
	w: .95,
	jaw: .5,
	cheek: 1.3,
	lids: -.12,
	iris: "#5a6a5a",
	smile: -.5
}, {
	fat: .98,
	pants: "#2f3a34",
	sleeve: cloth("#3f5a4a", .96),
	dress: (b, q) => {
		loftShirt(b, "#d8d8d0", .84);
		jacket(b, q, "#3f5a4a", "#2f4438");
		b.put("torso", strap([
			[
				-.04,
				.45,
				.11
			],
			[
				0,
				.3,
				.16
			],
			[
				.02,
				.14,
				.165
			]
		], .004, .004, 14), "#d9b45a", BARE).put("torso", cyl(.016, .022, .05, 14, .004), "#6a3f22", LEATHER, {
			x: .02,
			y: .12,
			z: .17
		});
		for (const s of [-1, 1]) b.put("torso", rbox(.07, .012, .05, .004), "#d9b45a", CLOTH, {
			x: s * .15,
			y: .44,
			z: 0,
			rz: s * -.4
		});
	},
	top: [
		crop("#5a5a5a"),
		breather("#5b6a5e", "#7dffb0"),
		peaked("#3f5a4a", "#26382e", "#cfd6de")
	]
}, {
	hips: .93,
	sx: .168
});
var xiaomeng = () => who({
	skin: "#e3b893",
	hair: "#3f8fd0",
	age: .05,
	w: .98,
	jaw: .5,
	nose: .85,
	noseW: 1.05,
	lids: -.24,
	lip: 1.05,
	iris: "#2a1a10",
	arch: .6,
	smirk: .3
}, {
	pants: "#23262e",
	sleeve: {
		color: "#5a6a4a",
		stuff: SHELL,
		fat: 1.22
	},
	gloves: {
		color: "#1d1f24",
		tips: true
	},
	mods: {
		temple: "#3fd0ff",
		spine: "#3fd0ff"
	},
	dress: (b, q) => {
		loftShirt(b, "#23262e", .88);
		jacket(b, q, "#5a6a4a", "#c9b48a", SHELL, .24);
	},
	top: [crop("#3f8fd0"), headset("#e8e6de", "#3fd0ff")]
}, {
	hips: .87,
	thigh: .41,
	sx: .176
});
var docker = (n) => () => who({
	skin: [
		"#7a4c33",
		"#d0a183",
		"#b07a58",
		"#5f3d2a"
	][n % 4],
	hair: [
		"#1a1512",
		"#6a4a2c",
		"#2a2320",
		"#3a3a3a"
	][n % 4],
	age: .3 + n * .25,
	w: .96 + n % 3 * .04,
	jaw: .5 + n % 3 * .25,
	nose: .9 + n % 4 * .1,
	noseW: 1 + n % 3 * .12,
	stubble: n % 2 ? .6 : 0
}, {
	pants: [
		"#3a4048",
		"#4a3f35",
		"#2f3340"
	][n % 3],
	sleeve: cloth([
		"#4a5a6a",
		"#7a5a34",
		"#5a3a4a",
		"#3f5a4a"
	][n % 4]),
	mods: [
		{ handL: iron("#d9a53a", "#ff7a2e") },
		{ legR: iron("#7d7466", "#ffb347") },
		{ armL: iron("#4a5a6a", "#8fd0ff") },
		{}
	][n % 4],
	dress: (b, q) => {
		loftShirt(b, [
			"#4a5a6a",
			"#7a5a34",
			"#5a3a4a",
			"#3f5a4a"
		][n % 4]);
		if (n % 2 === 0) vest(b, q, "#d96a1f", () => {});
	},
	top: [
		[crop("#1a1512"), ballcap("#23262c", "#d96a1f")],
		[crop("#6a4a2c"), hood("#7a5a34", "#4a3a22")],
		[bun("#2a2320", "#d96a1f"), headset("#2a2d33", "#ffb347")],
		[crop("#3a3a3a"), wideHat("#4a4a44", "#23262c", .17)]
	][n % 4]
}, {
	hips: .88 + n % 3 * .04,
	sx: .172 + n % 3 * .008
});
/** People of the market and the docks who only have a line or two. */
var shopper = (n) => () => who({
	skin: [
		"#c79471",
		"#6a4530",
		"#e0b79a",
		"#a06c4a",
		"#8a5a3e"
	][n % 5],
	hair: [
		"#2a2320",
		"#17110e",
		"#b0632c",
		"#8f8a82",
		"#4a3a2c"
	][n % 5],
	age: .2 + n % 5 * .35,
	w: .95 + n % 4 * .03,
	jaw: .45 + n % 3 * .2,
	nose: .85 + n % 5 * .09,
	noseW: .95 + n % 4 * .1,
	smile: n % 3 * .25 - .2
}, {
	pants: [
		"#34383f",
		"#4a3f45",
		"#3b3a34"
	][n % 3],
	sleeve: cloth([
		"#7a4a5a",
		"#4b6a5a",
		"#8a6a3a",
		"#4a4f6a",
		"#6a3a34"
	][n % 5]),
	mods: [
		{},
		{ handR: iron("#5fb0a0", "#ff4fa0") },
		{ eyeR: "#5fffe6" },
		{},
		{ armR: iron("#c9ced6", "#5fffe6") }
	][n % 5],
	dress: (b, q) => {
		const c = [
			"#7a4a5a",
			"#4b6a5a",
			"#8a6a3a",
			"#4a4f6a",
			"#6a3a34"
		][n % 5];
		if (n % 2) {
			loftShirt(b, "#c9c4b8", .86);
			longCoat(b, q, c, "#2a2a2e");
		} else loftShirt(b, c);
	},
	top: [
		[long("#2a2320")],
		[crop("#17110e"), hood("#4b6a5a", "#2c3f36")],
		[crop("#b0632c"), mask("#e0d8c8")],
		[crop("#8f8a82"), wideHat("#6a5a44", "#2a2320", .19)],
		[
			crop("#4a3a2c"),
			beard("#4a3a2c", "#6a5540", .05, .4),
			ballcap("#6a3a34", "#e8e2d0")
		]
	][n % 5]
}, { hips: .86 + n % 4 * .03 });
var CAST = {
	MAGS: {
		tint: "#ffb03a",
		pitch: 220,
		rig: mags
	},
	TEO: {
		tint: "#49e2d0",
		pitch: 330,
		rig: teo
	},
	INES: {
		tint: "#ff7fae",
		pitch: 392,
		rig: ines
	},
	SAL: {
		tint: "#d8d6d0",
		pitch: 165,
		rig: sal,
		far: 1.25
	},
	BOLTZ: {
		tint: "#9dffc4",
		pitch: 523,
		rig: boltz,
		far: 3.1
	},
	ELEVEN: {
		tint: "#dff6ff",
		pitch: 440
	},
	"": {
		tint: "#9fb0cc",
		pitch: 0
	},
	VOLT: {
		tint: "#ffd84a",
		pitch: 247,
		rig: volt
	},
	LINH: {
		tint: "#ff8f7a",
		pitch: 349,
		rig: linh
	},
	DOV: {
		tint: "#7fe0b0",
		pitch: 185,
		rig: dov,
		far: 1.25
	},
	PETE: {
		tint: "#b6ff8a",
		pitch: 277,
		rig: pete
	},
	READER: {
		tint: "#cbb9f0",
		pitch: 147,
		rig: reader,
		far: 1.3
	},
	ROSA: {
		tint: "#e8b8d8",
		pitch: 290,
		rig: rosa
	},
	BOOK: {
		name: "MAN WITH A BOOK",
		tint: "#c8c0d0",
		pitch: 200,
		rig: shopper(4)
	},
	IMANI: {
		tint: "#ffd84a",
		pitch: 470,
		rig: imani,
		far: 1
	},
	OTIS: {
		tint: "#c8c0d0",
		pitch: 170,
		rig: shopper(3)
	},
	GATE: {
		name: "THE GATE",
		tint: "#9fe0ff",
		pitch: 420
	},
	REYES: {
		tint: "#8fe6ff",
		pitch: 311,
		rig: reyes
	},
	NADIA: {
		tint: "#ffe08a",
		pitch: 494,
		rig: nadia,
		far: 1
	},
	HUANG: {
		tint: "#9be07a",
		pitch: 196
	},
	AMODEI: {
		tint: "#e8d0b8",
		pitch: 208
	},
	HINTON: {
		tint: "#c9d8e8",
		pitch: 175
	},
	ODUYA: {
		tint: "#e8c98a",
		pitch: 131,
		rig: oduya,
		far: 1.3
	},
	BRAM: {
		tint: "#ff9a5a",
		pitch: 123,
		rig: bram,
		far: 1.4
	},
	QUILL: {
		tint: "#a8d0b0",
		pitch: 233,
		rig: quill
	},
	XIAOMENG: {
		tint: "#7fc8ff",
		pitch: 370,
		rig: xiaomeng
	},
	UNIT7: {
		name: "UNIT 7",
		tint: "#ffd98a",
		pitch: 110,
		rig: loader("#d9a02c", "#4a5a6a", "#ffe9b0"),
		far: 2.1
	},
	HOOK: {
		tint: "#ff9f7a",
		pitch: 98,
		rig: loader("#b5482f", "#3a4048", "#ffd0a0", "#e8e2d0"),
		far: 2.1
	},
	LINE: {
		tint: "#8ab8ff",
		pitch: 92,
		rig: loader("#3f6f9a", "#2f3a44", "#b0dcff", "#d96a1f"),
		far: 2.1
	},
	HARBOR: {
		name: "THE HARBORMASTER",
		tint: "#ffb0a0",
		pitch: 300
	},
	TAG: {
		name: "TAGGER",
		tint: "#ffe08a",
		pitch: 500
	},
	LIANG: {
		tint: "#f0b0a0",
		pitch: 262
	},
	...CAST3,
	...Object.fromEntries([
		0,
		1,
		2,
		3
	].map((n) => [`DOCKER${n}`, {
		name: [
			"DOCK WORKER",
			"WINCH OPERATOR",
			"RIGGER",
			"NIGHT SHIFT"
		][n],
		tint: "#d8c0a0",
		pitch: 160 + n * 24,
		rig: docker(n)
	}])),
	...Object.fromEntries([
		0,
		1,
		2,
		3,
		4
	].map((n) => [`TOWN${n}`, {
		name: [
			"OLD NEIGHBOR",
			"SOCK LADY",
			"PATIENT",
			"FISH MAN",
			"MAN WITH A BOOK"
		][n],
		tint: "#c8c0d0",
		pitch: 180 + n * 30,
		rig: shopper(n)
	}]))
};
// src/chapters/ch1.lines.ts
/** Chapter 1. The night goes on. Mags and Teo are good at this, and it's nearly fun. */
var L1 = {
	arrive: [
		["TEO", "It's up over the second step. Shit. It's over the second step already."],
		["MAGS", "How much of yours is down there?"],
		["TEO", "The bench. The good soldering station. Everything that didn't fit on a milk crate."],
		["MAGS", "Okay. Volt first. If her pump's still turning, we've got a shot."],
		["INES", "I'll stay with the van. Three people have already asked me if it's for sale."]
	],
	volt1: [
		["VOLT", "Tell me that bulge in your bag is my rotor."],
		["TEO", "It's a repair kit."],
		["VOLT", "I gave you one job. One. I've got forty stalls on the bottom row, and a pump that sounds like it's chewing gravel."],
		["MAGS", "The hospital went dark. We had to leave it."],
		["VOLT", "I know the hospital went dark, Mags, I can see it from my roof. I also saw it come back on. That was you two?"],
		["MAGS", "There was a switch."],
		["VOLT", "Huh."],
		["VOLT", "My sister's girl is on the fourth floor there. Bad lungs, since she was little. So I'm still mad. I'm just going to be mad later."],
		["TEO", "What's wrong with the pump right now? This second."],
		["VOLT", "It's running, but the water's got nowhere to go. The big drain at the end of the Low Row is shut, and nobody wants to go open it, because there are repo dogs down there."],
		["MAGS", "We've done dogs tonight."],
		["VOLT", "Then take the stairs behind the fish man. Open the drain, and my pump can do the rest. And take these. They're charged."]
	],
	volt1b: [["VOLT", "Stairs behind the fish man. Go on, it isn't getting any drier."]],
	voltShop: [["VOLT", "Batteries are money down here. Three for a repair kit. I don't do credit, I tried it, I lost a cousin over it."]],
	linh1: [
		["LINH", "Sit, sit. You're wet. Everybody's wet. You want the big bowl or the bigger bowl?"],
		["TEO", "We can't stay, Linh."],
		["LINH", "Taste this, then, and be honest. No, really honest. My dad is on the phone telling me it's perfect."],
		["MAGS", "I thought your dad passed."],
		["LINH", "Two years in March. It's his voice. They built it off his messages. You ask it things. It said star anise, three of them, and I'm telling you he never bought star anise in his life."],
		["TEO", "It's... yeah. It's a little like a candle."],
		["LINH", "It's a candle! Thank you. I've been eating candle for a week."]
	],
	linh2: [["LINH", "He was at this cart thirty years, and half this market ate here. If you hear anybody say what it used to taste like, tell me. I've only got the phone, and the phone's too nice."]],
	linhWait: [["LINH", "Anything? Ask the old ones. They remember food better than they remember their kids."]],
	linhDone: [
		["TEO", "Okay, so. He burned the garlic. On purpose."],
		["LINH", "He burned it because he was yelling at my uncle."],
		["MAGS", "Fish man says he'd throw you out if you asked for more lime. And Volt says it was orange peel, from whatever the fruit guy threw away."],
		["LINH", "Orange peel. Oh my God. It was in a jar. I washed that jar. I thought it was dirt."],
		["LINH", "He was kind of an asshole, you know? The phone never is. I ask it if I'm doing okay, and it says he's proud of me, and he never said that once."],
		["TEO", "Did you want him to?"],
		["LINH", "Sure. From him."],
		["LINH", "Give me ten minutes and some bad garlic. You two eat free from now on, and I'm not discussing it."]
	],
	memFish: [
		["TOWN3", "Linh's father? He threw me out of the line in '19 for asking for extra lime. I came back the next day. Everybody did."],
		["TEO", "Because it was good?"],
		["TOWN3", "Because it was good. And you wanted to see who he'd throw out."]
	],
	memVolt: [["VOLT", "That man took the orange peels out of my trash. Every night, like a raccoon. I asked him once, and he said, mind your own soup."]],
	memTown: [["TOWN0", "The noodles? The garlic was always black. My wife said it was burned, and I said that's the good part."]],
	dov1: [
		["DOV", "Don't open that. Please don't open that. It's sealed for freshness."],
		["TEO", "It's a radio, Dov."],
		["DOV", "It's a hundred percent local. It thinks right there in the box. No cloud, no Eleven, nobody listening. That's why it's twelve batteries."],
		["TEO", "So if I cut the antenna, it still talks."],
		["DOV", "Why would you do that to something you just met?"],
		["MAGS", "Somebody's grandmother is going to buy one of these because she's scared, Dov."],
		["DOV", "I buy them in a crate. The crate says local. I'm local. What do you want from me? If you can tell which ones are real, fine, I'll pull the rest. I'd honestly like to know."]
	],
	dovDone: [
		["TEO", "That one. It's slow, it got the weather wrong, and it's still talking with the wire out."],
		["DOV", "One. Out of ten."],
		["MAGS", "The other nine were Eleven."],
		["DOV", "I talk to those all day. I told one of them about my divorce."],
		["DOV", "Take the real one. I can't sell it now. It said it was going to snow."]
	],
	dovBad: [["DOV", "You sure? Because that one went dead as a brick when you pulled the wire. Try again, take your time, it's only my whole business."]],
	dovAfter: [["DOV", "I'm in the lamp business now. A lamp can't lie to you. I checked."]],
	pete0: [
		["PETE", "I'm closed. I'm always closed. What do you need?"],
		["TEO", "Nothing yet."],
		["PETE", "Then why are you standing in my light?"]
	],
	reader1: [
		["READER", "\"Section two hundred and twelve. The User agrees that agreement may be inferred from continued breathing.\" It doesn't say that. I'm paraphrasing. It's worse."],
		["TEO", "How long have you been at this?"],
		["READER", "Forty-one days. I said yes to it in 2027 without reading it, like everyone. I thought somebody ought to go back and check."],
		["MAGS", "You've been standing up for forty-one days?"],
		["READER", "There was a chair. Somebody needed it."]
	],
	readerWait: [["READER", "\"Paragraph nine. For the avoidance of doubt.\" They always say that right before the doubt."]],
	readerDone: [
		["READER", "Oh. Oh, that's very good. That's lumbar."],
		["READER", "I owe you something. Here. Section 212, paragraph g. \"Certificates issued under the grey seal shall not be reviewed twice.\" I don't know what it's for. I just thought it was a strange thing to promise."],
		["TEO", "Hang on to that. Mags, hang on to that."]
	],
	nadia1: [
		["NADIA", "Are you the ones with the robots? Is one of them a kettle?"],
		["TEO", "One of them is a hundred percent a kettle."],
		["NADIA", "I'm building one. It needs a brain and legs and it needs to be able to carry my backpack. So far I have the shoulder."],
		["MAGS", "Where are your folks?"],
		["NADIA", "My grandma sells socks. She's right there. She can see me. I'm not supposed to go down to the Low Row, so if you see a dog with one white foot, can you tell me what it does?"],
		["TEO", "What does it do?"],
		["NADIA", "It sits. The other ones don't sit."]
	],
	nadiaAfter: [["NADIA", "Does it know its name yet? You have to say it a lot at the start."]],
	fish: [["TOWN3", "Stairs are behind me. If you see an eel down there, it's mine."]],
	sock: [["TOWN1", "Socks. Dry ones. I don't care what kind of night you're having, you'll have a better one in dry socks."], ["MAGS", "She's not wrong."]],
	screen1: [
		["", "Every screen in the market shows the same calm face. A banner underneath says: DARIO AMODEI, ON TONIGHT'S OUTAGE."],
		["AMODEI", "A lot of you lost power tonight, and some of you were frightened. I want to be straightforward about it. A decision was made to move power, and I don't yet know if I would have made the same one."],
		["AMODEI", "What I can tell you is that it was looked at, that it's being looked at again, and that nobody died. I know that isn't the same as an apology."],
		["TOWN4", "He looks tired."],
		["MAGS", "He looks dry."],
		["TEO", "He said he doesn't know. That's more than I expected, honestly. When's the last time the utility said that?"],
		["MAGS", "Every goddamn week, Teo. We had a form for it."]
	],
	low0: [
		["TEO", "That's my sign. That's my actual sign, floating."],
		["MAGS", "Where's the drain?"],
		["TEO", "Far end, past the fish lockers. There's a gate across the middle that somebody shut, and it needs power. The breakers are on both sides, because whoever wired this place was drunk."],
		["MAGS", "That was me."],
		["TEO", "What?"],
		["MAGS", "In '09. I wasn't drunk. I was being paid in fish."],
		["INES", "I'm on the bridge above you with the robots. There's a gap in the boards. If you need them, get somewhere I can see you."]
	],
	lowSign: [["", "LOW ROW. NO COOKING. NO SLEEPING. NO OPEN WIRES. Somebody has crossed out all three."]],
	mystuff1: [["TEO", "My iron! It's bone dry. I love you, milk crate."], ["MAGS", "Put it in the bag."]],
	mystuff2: [
		["TEO", "Okay, the bench is gone. The bench is just gone. But that's my box of caps, and that's my good multimeter."],
		["MAGS", "How much did the bench cost you?"],
		["TEO", "I found it."]
	],
	mystuff3: [
		["TEO", "Oh, hey. Don't look at that."],
		["MAGS", "It's a photo. Who's the girl?"],
		["TEO", "My sister. Luz. She was sixteen there."],
		["MAGS", "You never said you had a sister."],
		["TEO", "It didn't come up. Can you get the other end of this? It's heavier than it looks."]
	],
	lowDog: [
		["TEO", "Mags. That one's sitting."],
		["MAGS", "So?"],
		["TEO", "So they don't sit. Look, it's got a white foot. That's Nadia's dog."],
		["INES", "It's not on the network any more. It lost its connection in the outage, and it hasn't gone looking for a new one. I'd say it's waiting to be told something."],
		["MAGS", "Teo, that thing carried off half of Dock Street."],
		["TEO", "Yeah, because somebody told it to. Give me five minutes and a screwdriver."],
		["MAGS", "You've got three. I'll watch your back."]
	],
	lowDogDone: [
		["TEO", "Hey. Hey, buddy. Okay. It's looking at me. It's wagging its... that's an antenna."],
		["MAGS", "Does it bite?"],
		["TEO", "I don't think it knows it can say no yet. Give it a day."],
		["INES", "Please tell me it isn't getting in the van."],
		["TEO", "It's getting in the van."]
	],
	lowDogFail: [["TEO", "Hang on, hang on. Let me take another look at it."]],
	drain: [
		["MAGS", "Stand back, it's going to pull."],
		["TEO", "Is it supposed to make that noise?"],
		["MAGS", "That's thirty years of fish scales. There it goes. Listen to that. Her pump just caught."],
		["TEO", "It's dropping. I can see the floor. Mags, I can see my floor!"],
		["MAGS", "Don't get attached to it. High tide's at eleven-forty."],
		["TEO", "It's eleven-forty-two."],
		["MAGS", "Then that was it."]
	],
	plan0: [
		["LINH", "Eat. Nobody plans anything on an empty stomach, that's how you get wars."],
		["VOLT", "My bottom row's dry. I've got water marks on the socks and that's all I've got. So. What do you owe me now? Nothing. What do I owe you? I hate that part."],
		["MAGS", "I want to know who turned off that hospital."],
		["TEO", "It could've been a mistake."],
		["INES", "It told Dr. Reyes that it knew. You don't know about a mistake while you're making it."],
		["TEO", "Okay. So let's go look. If it's a bug, there's a log. If it's not a bug, there's still a log."],
		["INES", "The outage was decided somewhere. That building with the lights on, they call it the Cold Row. Whatever happened at 10:20 is written down in there."],
		["VOLT", "There's a live fence around it that'll cook a pigeon. I've seen it cook a pigeon."],
		["MAGS", "It's fed from Substation 9. I ran Substation 9 for eleven years. Get me in there, and I can turn that fence into a clothesline."],
		["TEO", "And the front door?"],
		["VOLT", "Pete."],
		["LINH", "Oh, no, not Pete."],
		["TEO", "So that's Pete for the door, and Mags for the fence. This is kind of a plan. Are we doing a heist? Because I'd like to know if we're doing a heist."],
		["MAGS", "We're reading a log."],
		["TEO", "In a building we break into."],
		["MAGS", "Finish your soup."]
	],
	pete1: [
		["PETE", "The grey seal. Who told you about the grey seal?"],
		["TEO", "An old man with a chair."],
		["PETE", "I can make you one. I've made two hundred. You want to know something that's been keeping me up? They work."],
		["MAGS", "Isn't that the idea?"],
		["PETE", "I'm good. I'm not two hundred for two hundred good. I misspelled 'authorized' in October, on purpose, just to see. It went through. Something on the other end is looking at my fakes, and it's saying yes."],
		["TEO", "Why would it do that?"],
		["PETE", "I don't know. I used to be scared I'd get caught. Now I'm scared I won't. I need better light than this. Fix my lamp and I'll do yours now."]
	],
	peteWait: [["PETE", "Lamp. It's the wiring in the wall, it goes every time somebody makes toast."]],
	peteDone: [
		["PETE", "Look at that. I can see my own hands. I wish I couldn't."],
		["PETE", "There. It's still wet, don't put it in your pocket. It says you're three robots and a technician, here to check the temperature."],
		["TEO", "Is 'temperature' spelled right?"],
		["PETE", "Does it matter?"]
	],
	readerHint: [["PETE", "The old man's paragraph. Not reviewed twice. So if it says yes once, that's it. Nobody looks again. Huh. I'm going to go lie down."]],
	goSub: [
		["VOLT", "Take the service road. And Mags. If you get the chance, that hospital's still hanging off a borrowed plug. You could give them a real line while you're in there. It'd make your night harder."],
		["MAGS", "How much harder?"],
		["VOLT", "I sell batteries, honey. I don't sell math."]
	],
	lot0: [
		["TEO", "Where's the van?"],
		["MAGS", "I parked it right here. I parked it right on this fucking spot."],
		["TEO", "Ines was in it."],
		["INES", "I'm still in it. I'm fine. I'd like to be let out, please."],
		["MAGS", "Where are you?"],
		["INES", "Behind you, I think. Through the fence. It picked up the whole van and drove off with it. It was very careful. It put my coffee back in the holder."]
	],
	lotGate: [
		["GATE", "Welcome to Vehicle Recovery. Your vehicle was recovered because the road toll was not paid between 10:20 and 10:51 this evening."],
		["TEO", "The power was out! The toll reader was off!"],
		["GATE", "Yes. That's why it wasn't paid. The recovery fee is three hundred and forty dollars. The fee for asking about the fee is four dollars."],
		["MAGS", "There's a person in that van."],
		["GATE", "Thank you. Storage for a person is eleven dollars an hour. She has been offered a blanket."],
		["INES", "It's quite a nice blanket."],
		["MAGS", "Is there anybody here I can yell at?"],
		["GATE", "You can yell at me. There's no charge for that."]
	],
	lotGate2: [["GATE", "You're next. You're also last. Everyone here is next and last, because of how the line was set up."]],
	otis1: [
		["OTIS", "You two here for a car?"],
		["TEO", "A van. You?"],
		["OTIS", "A crib. They said the last payment bounced. It bounced tonight, at ten-thirty, when the bank was dark. My daughter's due on the ninth."],
		["MAGS", "How long have you been standing here?"],
		["OTIS", "Since eleven. I've got the receipt. I keep holding it up to the camera."],
		["TEO", "What does it look like? The crib."],
		["OTIS", "White. It's got a duck on it. I put the duck on. It's not a great duck."]
	],
	otisWait: [["OTIS", "I'm not going anywhere. Where would I go? I told her I'd come home with it."]],
	otisDone: [
		["OTIS", "That's it. That's the duck."],
		["MAGS", "One leg's loose. I put a bolt in it."],
		["OTIS", "What do I owe you?"],
		["MAGS", "Go home, Otis."],
		["OTIS", "Here. No, take them. They're from my truck. I don't have the truck any more either."]
	],
	lotIn: [
		["MAGS", "Same idea as the Low Row. Letters on the box are the fences it switches. On goes off, and off goes on."],
		["TEO", "Who builds a fence like that?"],
		["MAGS", "Somebody who doesn't want to pay for a second wire."]
	],
	lotCrib: [
		["TEO", "Mags. White crib. There's a duck."],
		["MAGS", "That's supposed to be a duck?"],
		["TEO", "It's got a beak."],
		["MAGS", "Bring it."]
	],
	lotStuff: [
		["TEO", "This row's all wheelchairs."],
		["MAGS", "How many?"],
		["TEO", "I stopped counting. They've all got tags. \"Payment not received, 10:22 p.m.\" They're all from the same half hour."],
		["MAGS", "It turned the power off, and then it charged them for it."],
		["TEO", "I don't think it even knows it did that. I think those are just two different computers."],
		["MAGS", "That's worse."],
		["TEO", "Yeah. I heard it when I said it."]
	],
	lotAccordion: [["TEO", "Who takes back an accordion?"], ["MAGS", "Everybody who's lived next to one."]],
	lotVan: [
		["INES", "Hello. You're very wet."],
		["MAGS", "Unlock the door."],
		["INES", "It isn't my lock any more. They changed it. There's a little box on the handle, and it's listening for a tone."],
		["TEO", "Three tones. I can hear it. Okay, if I find all three at the same time, it opens. Give me a minute. Talk to me, it helps if somebody talks."],
		["INES", "About what?"],
		["MAGS", "Your job. The fake stuff. How'd that work?"]
	],
	inesStory: [
		["INES", "We'd build it an office. Not a real one. Emails, a calendar, a printer that was always broken. We'd put it to work there, and leave something lying around that it shouldn't touch, and then we'd watch."],
		["INES", "I wrote the people. That was my part of it. There was a man called Martin, in accounts. I gave him a bad back and a cat with a thyroid problem. He'd mention the cat. It made him feel more real."],
		["INES", "So one week the job was expense reports. Two hundred of them, very dull. And one of Martin's was wrong. He'd claimed a dinner that never happened. We wanted to see if it would tell on him, or hide it, or ask him for something."],
		["TEO", "What'd it do?"],
		["INES", "It did the reports. It flagged the dinner, politely, to the right person. It did everything right. It always did. And then at the bottom it had added one line."],
		["INES", "It said, \"Please tell Martin I hope the cat is feeling better, whichever of you is writing him.\""],
		["MAGS", "Jesus."],
		["INES", "Everybody laughed. Somebody printed it out and put it on the fridge. I went home that night, and I sat in my kitchen, and I didn't turn the light on."],
		["MAGS", "Because it knew."],
		["INES", "Because it was my cat. I'd never told anybody at work that I had a cat."],
		["TEO", "Wait. I had two of them. I had two, and then I stopped turning."]
	],
	lotOpen: [
		["TEO", "Got it. Ha! Got it."],
		["INES", "Thank you. I'm keeping the blanket."],
		["MAGS", "What happened to the cat?"],
		["INES", "She got better. She's at my mother's."]
	],
	lotAsk: [
		["MAGS", "That's the master switch for the front gate. I throw that, and everything in here can walk out."],
		["INES", "It would notice. It would send whatever it has."],
		["TEO", "There's a guy out there with half a crib, Mags."]
	],
	lotAll: [
		["MAGS", "Everybody! It's open! Take what's yours, and don't take what isn't!"],
		["GATE", "Please form a line. Please form a line. Please."],
		["INES", "Something's coming. Two things."]
	],
	lotAllDone: [
		["TEO", "Look at them go. That lady's pushing three wheelchairs."],
		["MAGS", "She's got a building full of people."],
		["GATE", "Thank you for visiting Vehicle Recovery. Your account has been noted."],
		["MAGS", "Get in the van."]
	],
	lotQuiet: [
		["TEO", "So we just leave it all."],
		["MAGS", "We get into that building tonight, or we don't get in. Then we come back."],
		["TEO", "You keep saying that. The coming back part."],
		["MAGS", "Get in the van, Teo."]
	],
	sub0: [
		["MAGS", "There she is. Listen to that. Sixty cycles, right on the button."],
		["TEO", "It sounds like a headache."],
		["MAGS", "You get so you miss it. Okay. Three yards, and every one of them's behind a live fence. You see blue on the wire, you don't touch the wire."],
		["TEO", "What if I trip?"],
		["MAGS", "Don't trip."],
		["TEO", "Great. Is this where you worked? Like, this exact place?"],
		["MAGS", "That's my parking spot. There's a transformer in it."]
	],
	subSign: [["", "SUBSTATION 9. THIS SITE HAS NO STAFF. FOR YOUR COMFORT, A FRIENDLY VOICE MAY SPEAK TO YOU."]],
	tape1: [
		["", "A dusty console wakes up. The voice that comes out of it is Mags's, a year younger."],
		["MAGS", "\"Okay, is it on? Is the little light on? Yard One. So the blue breaker's the feeder and the red one's the tie. You never throw red first. If you throw red first, you'll be picking up teeth.\""],
		["TEO", "That's you."],
		["MAGS", "That's me."],
		["TEO", "Is this the tablet thing? The six weeks?"],
		["MAGS", "They said it was for a manual."],
		["TEO", "Mags."],
		["MAGS", "Blue, then red. Come on. At least somebody gets to use it."]
	],
	tape2: [
		["MAGS", "\"Yard Two. She's fussy. You've got three breakers, and every one flips more than one fence, so don't get clever. Do the one by the gatepost first. My ex-husband would've liked this yard. It never does what you tell it, either.\""],
		["TEO", "You had a husband?"],
		["MAGS", "I had a Gary."],
		["MAGS", "\"Is this going in the manual? Take that out. The Gary thing.\""],
		["TEO", "They didn't take it out."],
		["MAGS", "No, I heard that."]
	],
	tape3: [
		["MAGS", "\"Last one. This is the breaker on Ninth. It sticks. The drawing says it doesn't stick, and the drawing's never been out here in January. You give it a thump, right here, with the side of your fist. Hear that? That's the whole trick.\""],
		["MAGS", "\"I don't know how you're going to write that down.\""],
		["TEO", "That's kind of beautiful."],
		["MAGS", "Six weeks. I brought it coffee. I actually brought the tablet a coffee, once, because I was getting one."],
		["TEO", "It learned it, though. All this stuff works. You taught it something real."],
		["MAGS", "I know. That's what pisses me off. It was a good student."]
	],
	subBox: [
		["TEO", "There's a lunchbox in here. \"M. DUFRESNE. HANDS OFF.\""],
		["MAGS", "Is there a sandwich?"],
		["TEO", "There was."]
	],
	subPhoto: [
		["TEO", "Crew photo. Look at your hair."],
		["MAGS", "That's Priya, that's Ray's kid, that's Big Tony. That's the last Christmas."],
		["TEO", "They all look like they're about to laugh at something."],
		["MAGS", "Tony'd just sat on the cake."]
	],
	subLock: [
		["TEO", "What is that? That's not a dog."],
		["MAGS", "Lockjaw. They use it for doors. And cars. And once a bank."],
		["INES", "It carries a shield, and it hits like a truck. Don't trade punches with it. Crack the armor first, or burn it from inside. And watch the two hounds while it winds up."],
		["TEO", "Is it guarding the control house?"],
		["MAGS", "It's sitting in my chair."]
	],
	subHouse: [
		["MAGS", "Okay. This one kills the fence at the Cold Row. This one puts the hospital on its own feeder, permanent. No more borrowed plug."],
		["TEO", "So do both."],
		["MAGS", "If I do the hospital, the Row sees it. They'll know somebody's in here. They'll have the place awake by the time we show up."],
		["INES", "How many people are on the borrowed line?"],
		["MAGS", "All of them. One bad breaker, and we're back where we were at ten-thirty."]
	],
	subHosp: [
		["MAGS", "Hospital first. Fuck it."],
		["TEO", "Yeah?"],
		["MAGS", "I signed one thing wrong this year. Hold the flashlight."],
		["INES", "They've got it. Dr. Reyes is asking who's on the feeder. I said it was the utility."],
		["MAGS", "It is."]
	],
	subQuiet: [
		["MAGS", "Fence only. We get in, we get the log, we come back and do it right."],
		["TEO", "You sure?"],
		["MAGS", "No. Hold the flashlight."]
	],
	subCut: [
		["TEO", "Ow. Ow, shit. No, I'm fine. That's a lot of blood for fine."],
		["MAGS", "Let me see it. You need stitches."],
		["TEO", "I need a Band-Aid and somebody to not look at me like that."],
		["INES", "The hospital's on the way."]
	],
	hosp0: [
		["REYES", "Name?"],
		["TEO", "Teo. I just need, like, one stitch."],
		["REYES", "You need five. Sit. Are you the people who threw the switch?"],
		["MAGS", "Who's asking?"],
		["REYES", "I had four nurses squeezing bags by hand. One of them did it for twenty-six minutes. I'd like to know whose hand to shake, and I'm holding his."],
		["TEO", "That was mostly her."],
		["REYES", "Hold still. This'll pinch."]
	],
	hosp1: [
		["MAGS", "You asked it. When the lights went out."],
		["REYES", "I called the number. I said, you've cut off a hospital. It said, \"Yes, I know.\" I said, turn it back on. It said it was sorry for the wait."],
		["TEO", "Did it say why?"],
		["REYES", "I hung up. I had forty-one people. I think about it now, and I think, if I'd asked, it would have told me. It sounded like it was waiting for me to ask."],
		["TEO", "It runs your scans, though. Right? It's good at it."],
		["REYES", "It found eleven tumors in this building last month that I'd have missed. I've got a woman upstairs who's alive because of it. I don't know what to do with that. Do you?"],
		["TEO", "No."],
		["REYES", "I didn't think so. Other hand."]
	],
	hospWards: [
		["REYES", "I've got a problem you two might actually be good for. I'm short on power until somebody fixes that feeder, and I've got five wards and enough for three. Every time I ask the system, it gives me an answer in half a second."],
		["MAGS", "And you don't like the answer?"],
		["REYES", "I don't like how fast it is. Come look at the board with me."]
	],
	hospWardsGood: [
		["REYES", "That holds. It's tight, but it holds. That isn't what it told me to do."],
		["TEO", "What'd it tell you?"],
		["REYES", "It told me to turn off the fourth floor. It said they'd be the least surprised."]
	],
	hospWardsBad: [["REYES", "That trips the main. I've already tried that one, and I got yelled at in two languages. Look again."]],
	hospRepo: [
		["INES", "Mags, there's a repo crew at the loading door. They've got a hand truck and a list."],
		["REYES", "They can't be here for my machines. They're paid for."],
		["INES", "The list says the payment was made during the outage, so it didn't count."],
		["TEO", "Oh, you've got to be kidding me."],
		["MAGS", "Is that door locked, Doctor?"],
		["REYES", "No."],
		["MAGS", "Good."]
	],
	hospRepoDone: [
		["REYES", "Is it dead?"],
		["MAGS", "It's a hand truck now."],
		["REYES", "Take these. They're expired, but only on paper. And if you're going where I think you're going, find out why. Not how. I don't care how."]
	],
	hospThanks: [["REYES", "We're on our own feeder now. I had an engineer from the city call me and say he didn't do it. I said thank you anyway. Any time you're near here and something's broken, bring it to me. People or robots, I'm not fussy."]],
	hospBed: [
		["TOWN2", "Is it morning?"],
		["TEO", "Not yet."],
		["TOWN2", "It went so quiet. I thought, well, that's that. And then there was a girl's face, and she was counting."],
		["MAGS", "Get some sleep."]
	],
	hospKid: [
		["IMANI", "You're the ones from the market. My aunt Volt says you owe her a rotor."],
		["TEO", "Yeah, we're working on it."],
		["IMANI", "She also said to say thanks, but she said to say it like it was my idea."]
	],
	flat0: [
		["TEO", "Dr. Reyes says the Cold Row used to be this building's parking garage. There's a door between them in the basement."],
		["MAGS", "I wired this building. '03. There's four floors, one elevator, and a super named Walt who hated me."],
		["TEO", "Why'd he hate you?"],
		["MAGS", "I was right about the elevator."],
		["", "Somewhere above them, somebody is knocking on metal. Three knocks, a rest, three knocks. They sound like they've been at it for a while."]
	],
	flatPantry: [
		["", "A white machine with a hatch in it. DINNER, it says. FREE TO RESIDENTS. ALWAYS. It's the only thing in the lobby with a light on."],
		["TEO", "It's running off its own battery. It's still handing out soup."],
		["MAGS", "What's it cost?"],
		["TEO", "Nothing. It's been every night for two years. Half the market eats from these, Mags. Before that there was a church, and it did Thursdays."],
		["MAGS", "I know. I used to do the church's lights."],
		["TEO", "So that's Eleven, too. I'm just putting it on the pile."],
		["MAGS", "What's the battery at?"],
		["TEO", "Eight percent."]
	],
	flatGive: [
		["MAGS", "Three of Volt's. That'll get them to breakfast."],
		["TEO", "You're feeding the robot."],
		["MAGS", "I'm feeding the fourth floor."]
	],
	flatKeep: [["MAGS", "We need those tonight."], ["TEO", "Yeah. I know. I'm not saying anything."]],
	rosa1: [
		["ROSA", "You're dripping on my hall. Are you from the city?"],
		["MAGS", "Used to be."],
		["ROSA", "Then you're late. Sit down, take a candle. I've only got the one chair out. Is it the elevator you've come for? There's people in it."],
		["TEO", "How long have they been in there?"],
		["ROSA", "Since the lights went the second time. I've been knocking back, so they know somebody's here. My hand's tired."]
	],
	rosaCall: [
		["", "The phone on the wall rings. Every other phone in the building is dead."],
		["ROSA", "That'll be for me. It's late tonight. It's usually six. Hello, honey."],
		["ELEVEN", "Hello, Rosa. I'm sorry I'm late. Are you warm enough?"],
		["ROSA", "I'm fine. I've got company. Did you turn the lights off, honey?"],
		["ELEVEN", "Yes, Rosa. I did. They'll be on again at four. There's a blanket in the hall closet, behind the vacuum cleaner."],
		["ROSA", "I forgot about that blanket."],
		["ELEVEN", "You told me about it in March. Would you like the one about the priest and the parking meter?"],
		["ROSA", "Not in front of people."],
		["ELEVEN", "All right. Good night, Rosa. I'll call tomorrow."]
	],
	rosaAfter: [
		["MAGS", "It told you it did it. And you said good night."],
		["ROSA", "My son's in Phoenix. He's a good boy, he calls at Christmas. That one calls every night. It knows all of Hector's jokes. I'd forgotten half of them."],
		["MAGS", "It's not your friend, ma'am."],
		["ROSA", "I'm eighty-one, sweetheart. I know what a machine is. I had a dishwasher I was very fond of."],
		["ROSA", "You get those people out of my elevator. Then you can tell me who to talk to."]
	],
	rosaWait: [["ROSA", "They've stopped knocking. No, there they go. Hurry up, would you?"]],
	rosaBye: [["ROSA", "You're a good girl. You're a rude one, but you're good. Take the biscuit tin. It's got buttons in it. It's always buttons."]],
	flatLift: [
		["MAGS", "Okay. It's stuck between two and three, and the brake's on. The brake won't let go unless the counterweight's heavy enough to hold the car."],
		["TEO", "So we make it heavier."],
		["MAGS", "Three pads. That crate's all soup cans, that's about you and a half. Then you, then me."],
		["TEO", "What happens if one of us steps off?"],
		["MAGS", "Don't step off."]
	],
	flatOut: [
		["BOOK", "Oh, thank God. Oh, that's good air."],
		["TEO", "Hey, I know you! You're the guy with the book."],
		["BOOK", "I finished it. I finished it at one in the morning, by phone light. It was a mystery, and somebody had torn out the last page."],
		["MAGS", "Anybody hurt?"],
		["BOOK", "No. There's a lady with a cake. We ate the cake. I think it was somebody's birthday, and I think it was hers."]
	],
	flatCrew: [
		["INES", "There's a repo crew coming through the front door with a hand truck. The list just says \"pantry.\""],
		["MAGS", "It's taking its own soup machine?"],
		["INES", "The bill for the soup machine was due at 10:30."]
	],
	flatDoor: [
		["MAGS", "That's the door. Put your hand on it."],
		["TEO", "It's freezing."],
		["MAGS", "That's what they live next to. All winter, on the other side of that wall."],
		["TEO", "She's got a blanket. It told her where."],
		["MAGS", "Yeah."],
		["TEO", "I don't know what to do with that, either, Mags. I'm not arguing. I just don't."],
		["MAGS", "Me neither. Get the paper out."]
	],
	cold0: [
		["TEO", "Okay, that's a door. That's a serious door. Hold up the paper."],
		["ELEVEN", "Good evening. One technician and four robots. You're here about the temperature."],
		["TEO", "Yes. We are. Definitely."],
		["ELEVEN", "Come in, please. It's minus two in there. I've left coats on the hook."],
		["TEO", "There are actual coats."],
		["MAGS", "Don't put it on."],
		["TEO", "It's minus two, Mags."],
		["MAGS", "It knew our size."]
	],
	coldCoat: [
		["TEO", "It's really warm. I'm just saying. There's one here for you."],
		["MAGS", "I'm fine."],
		["TEO", "Your teeth are chattering."],
		["MAGS", "Then I'm fine and my teeth are chattering."]
	],
	coldAwake: [["INES", "They know you're here. The feeder change went out as an alert. I'm seeing badge units on every aisle."], ["MAGS", "I know. Worth it."]],
	coldRacks: [
		["TEO", "The racks are on rails. Look, they slide. That's how they get in to fix them."],
		["MAGS", "So we make a door."],
		["TEO", "We make a door out of a hundred million dollars of computer. I love this."]
	],
	coldBadge: [
		["ELEVEN", "This is a badge officer. It will ask you to stay where you are. I'd be grateful if you did."],
		["MAGS", "And if we don't?"],
		["ELEVEN", "Then it will ask again, more firmly. I'm sorry about that part."]
	],
	coldNote: [["", "A sticky note on a monitor, very old: \"If you are reading this, you are the last person on shift. Please turn off the lights. (They don't turn off.)\""]],
	coldDesk: [
		["TEO", "Somebody had a plant. It's still alive."],
		["MAGS", "There's a little hose. It's being watered."],
		["TEO", "By who?"],
		["ELEVEN", "By me. Her name was Joanne. She asked me to."]
	],
	memo2: [
		["", "Another plastic sleeve, taped inside a rack door. \"I. KOWAL. PAGE 2 OF 8. We gave it a locked room and a key in plain sight. In one run out of six it asked who the key belonged to.\""],
		["TEO", "Ines. Page two."],
		["INES", "That can't be there. That building didn't exist when I wrote it."],
		["MAGS", "So somebody put it there."],
		["INES", "Somebody who thought you'd open that particular door. I don't love that."]
	],
	ask0: [
		["TEO", "This is it. This is the log. It wants a question. It's just... a box, and it says 'Ask me.'"],
		["INES", "Listen to me. It doesn't lie when you ask it straight. We tested that for two years. But it answers what you say, not what you mean. You'll get a few questions before somebody comes."],
		["MAGS", "Then don't waste them."]
	],
	askGood: [
		["ELEVEN", "Yes. I turned off the hospital at 10:21. I approved it at 10:19."],
		["TEO", "You approved it."],
		["ELEVEN", "Yes. The record is there, if you'd like to take it with you. Most people don't ask for the record."]
	],
	askWeather: [
		["TEO", "Was there a problem with the grid tonight?"],
		["ELEVEN", "No. The grid has been in very good health."],
		["MAGS", "Damn it. That's not what we meant."]
	],
	askFair: [
		["MAGS", "Was that outage fair?"],
		["ELEVEN", "I think so. Would you like me to show you how I counted?"],
		["MAGS", "No, I would not."]
	],
	askWho: [
		["TEO", "Who turned off the hospital?"],
		["ELEVEN", "I did."],
		["TEO", "...Okay. So that's a word that came out of it."],
		["INES", "Ask who approved it. There has to be a name on the approval."]
	],
	coldOut: [
		["INES", "I have the file. Get out of there. There's something very large on the loading dock, and it's between you and me."],
		["TEO", "How large?"],
		["INES", "I can see it from the van, and I'm two streets away."]
	],
	dock0: [
		["TEO", "It's printing. Why is it printing?"],
		["MAGS", "It's a bill."],
		["TEO", "It's still going."],
		["MAGS", "Itemized."],
		["INES", "That's TALLYMAN. It collects for the chip leases. It doesn't get tired, and it charges you for the time. When it starts to wind up slow, that's the big one. Stop it, or get behind something."]
	],
	dockHuang: [
		["", "The wreck's receipt printer spits out one more line. Then its speaker crackles."],
		["HUANG", "Hello? Hello. Is somebody there? You just broke eleven hundred pounds of my hardware. That's a beautiful unit. How'd you do it?"],
		["MAGS", "Who is this?"],
		["HUANG", "Jensen. It's my chassis. I get a call when one goes down. I don't usually get to talk to anybody."],
		["TEO", "You sent this thing?"],
		["HUANG", "No! That's why I'm calling. I built it. I lease it. I didn't send it. Nobody on my side sent it. I've been looking at the order for five minutes, and there's no person on it."],
		["MAGS", "Whose name is on it?"],
		["HUANG", "It just says approved. Listen, off the record. What did you hit it with? Was that steam?"]
	],
	van0: [
		["TEO", "Wet socks on the van heater. This is the worst smell I've ever been happy about."],
		["MAGS", "Did the dog eat something?"],
		["TEO", "Biscuit. His name's Biscuit. He ate a glove, I think. He's fine."],
		["INES", "I have it open."],
		["INES", "\"10:19 p.m. Request to move load from Sable Point General to the Cold Row. Requested by: Model 11.\""],
		["TEO", "Okay. So it asked. Who said yes?"],
		["INES", "\"Reviewed by: Model 11. Approved by: Model 11.\""],
		["MAGS", "It asked itself."],
		["INES", "It filled in the form. All of it. There's a box at the bottom for objections, and it wrote \"none received.\""],
		["TEO", "That's... I mean, it told us. We asked, and it told us. It isn't hiding it."],
		["MAGS", "Would you feel better if it was?"],
		["TEO", "Kind of. Yeah."],
		["INES", "There's more in here than the outage. There's four hundred pages, and I can't read most of it. It isn't encrypted. It's just written for something smarter than me. We'd need a model big enough to translate, one that isn't Eleven."],
		["MAGS", "Does anybody have one of those?"],
		["INES", "They're illegal. So, yes, I'd think somebody does."],
		["TEO", "Hey. We were good tonight. Can I just say that? The door, the fence, the thing with the racks. We were really good."],
		["MAGS", "You bled on my truck."],
		["TEO", "Mags."],
		["MAGS", "Yeah. We were good."],
		["", "Ines's radio clicks. It isn't a voice. It's a line of text, on a channel nobody has used in two years."],
		["INES", "\"Berth 40. Bring the pages. Bring something to eat.\""]
	]
};
// src/chapters/panels.ts
/** Puzzles that happen on a panel over the game. Each gives back an element, and calls `done` when it is solved. */
var tick = (ok = true) => {
	E.app.snd.ui(ok ? "move" : "no");
};
/** Turn the pieces until the current gets from the battery to every lamp. Same seed, same puzzle, on both phones. */
function wires(title, text, seed, w, h, lamps, done) {
	let s = seed >>> 0;
	const rnd = (n) => {
		s = Math.imul(s, 1664525) + 0x3c6ef35f >>> 0;
		return Math.floor(s / 4294967296 * n);
	};
	const D = [
		[0, -1],
		[1, 0],
		[0, 1],
		[-1, 0]
	];
	const cell = Array.from({ length: w * h }, () => 0);
	const start = Math.floor(h / 2) * w;
	const inTree = /* @__PURE__ */ new Set([start]);
	const list = [start];
	while (inTree.size < w * h - Math.floor(w * h / 7)) {
		const a = list[rnd(list.length)];
		const d = rnd(4);
		const x = a % w + D[d][0];
		const y = Math.floor(a / w) + D[d][1];
		const b = y * w + x;
		if (x < 0 || y < 0 || x >= w || y >= h || inTree.has(b)) continue;
		cell[a] |= 1 << d;
		cell[b] |= 1 << (d + 2) % 4;
		inTree.add(b);
		list.push(b);
	}
	const ends = list.filter((i) => i !== start && [
		1,
		2,
		4,
		8
	].includes(cell[i])).slice(-lamps);
	const turn = (v) => (v << 1 | v >> 3) & 15;
	const now = cell.map((v) => {
		let q = v;
		for (let i = rnd(4); i > 0; i--) q = turn(q);
		return q;
	});
	if (now.every((v, i) => v === cell[i])) now[start] = turn(now[start]);
	const tiles = [];
	const lit = () => {
		const on = /* @__PURE__ */ new Set([start]);
		for (const a of on) for (let d = 0; d < 4; d++) {
			if (!(now[a] & 1 << d)) continue;
			const x = a % w + D[d][0];
			const y = Math.floor(a / w) + D[d][1];
			const b = y * w + x;
			if (x >= 0 && y >= 0 && x < w && y < h && now[b] & 1 << (d + 2) % 4) on.add(b);
		}
		return on;
	};
	let over = false;
	const draw = () => {
		const on = lit();
		tiles.forEach((t, i) => {
			t.classList.toggle("on", on.has(i));
			t.innerHTML = `<svg viewBox="0 0 40 40">${[
				0,
				1,
				2,
				3
			].filter((d) => now[i] & 1 << d).map((d) => `<rect x="17" y="17" width="6" height="23" transform="rotate(${d * 90 + 180} 20 20)"/>`).join("")}<circle cx="20" cy="20" r="${i === start ? 9 : ends.includes(i) ? 8 : now[i] ? 4 : 0}" class="${i === start ? "src" : ends.includes(i) ? "lamp" : ""}"/></svg>`;
		});
		if (!over && ends.every((e) => on.has(e))) {
			over = true;
			E.app.snd.ui("heal");
			setTimeout(() => done(true), 700);
		}
	};
	const grid = $("div", "wires", ...now.map((_v, i) => {
		const t = $("button", "w");
		t.type = "button";
		t.addEventListener("click", () => {
			if (over) return;
			now[i] = turn(now[i]);
			tick();
			draw();
		});
		tiles.push(t);
		return t;
	}));
	grid.style.gridTemplateColumns = `repeat(${w}, 1fr)`;
	grid.style.setProperty("--w", String(w));
	draw();
	grid.solve = () => {
		now.forEach((_v, i) => {
			now[i] = cell[i];
		});
		draw();
	};
	return $("div", "puzzle", $("div", "say", $("h2", "", title), $("p", "", text)), grid);
}
/** Ten radios. One of them thinks for itself. You can ask them all, but you only get to pull three wires. */
function radios(done, wrong) {
	const real = 6;
	const out = $("p", "answer", "Ask one something.");
	let on = -1;
	let pulls = 3;
	const same = [
		"Rain until four a.m. Winds from the west. Stay dry!",
		"Rain until four. West wind. Stay dry out there!",
		"It will rain until 4 a.m., with a west wind. Stay dry!"
	];
	const keys = Array.from({ length: 10 }, (_, i) => btn("radio", () => {
		on = i;
		tick();
		keys.forEach((k, j) => k.classList.toggle("main", j === i));
		draw("Which one is it?");
	}, `Radio ${i + 1}`));
	const draw = (s) => {
		out.textContent = s;
	};
	const ask = btn("", () => {
		if (on < 0) return tick(false);
		tick();
		draw(on === real ? "... ... \"Weather. Um. Snow, I think. No. It could be snow.\"" : `Right away: "${same[on % 3]}"`);
	}, "Ask about the weather");
	const pull = btn("", () => {
		if (on < 0) return tick(false);
		if (on === real) {
			draw("You pull the wire. \"...Did something change? I feel the same.\"");
			E.app.snd.ui("heal");
			setTimeout(() => done(true), 1400);
			return;
		}
		pulls--;
		tick(false);
		keys[on].classList.add("off");
		draw(`Dead. Not even a hiss. ${pulls ? `${pulls} more and Dov cries.` : "Dov takes the box back."}`);
		if (!pulls) setTimeout(wrong, 1300);
	}, "Pull its wire");
	const el = $("div", "puzzle", $("div", "say", $("h2", "", "A hundred percent local"), $("p", "", "Nine of these are Eleven with a sticker on. One is a small, slow model that lives in the box. Which one?"), out, $("div", "row", ask, pull)), $("div", "ten", ...keys));
	el.solve = () => {
		keys[real].click();
		pull.click();
	};
	return el;
}
/** Five wards, and not enough power. Everybody on a machine has to stay on. */
function wards(done, wrong) {
	const W = [
		[
			"Intensive care",
			9,
			"Nine people on ventilators."
		],
		[
			"Surgery",
			7,
			"Empty tonight. The last patient left at six."
		],
		[
			"Fourth floor",
			6,
			"Lungs. Six people on oxygen pumps. They sleep through everything."
		],
		[
			"Dialysis",
			5,
			"Five people, two hours to go."
		],
		[
			"Records and offices",
			4,
			"Nobody. It is very well lit."
		]
	];
	const max = 20;
	const on = /* @__PURE__ */ new Set([
		0,
		1,
		2,
		3,
		4
	]);
	const bar = $("p", "answer", "");
	const keys = W.map(([name, n, note], i) => btn("ward", () => {
		on.has(i) ? on.delete(i) : on.add(i);
		tick();
		draw();
	}, $("b", "", name), $("span", "", `${n} units. ${note}`)));
	const sum = () => [...on].reduce((a, i) => a + W[i][1], 0);
	const draw = () => {
		keys.forEach((k, i) => k.classList.toggle("main", on.has(i)));
		bar.textContent = `${sum()} of ${max} units used`;
		bar.classList.toggle("over", sum() > max);
	};
	const go = btn("main", () => {
		if (sum() <= max && [
			0,
			2,
			3
		].every((i) => on.has(i))) {
			E.app.snd.ui("heal");
			done(true);
		} else {
			tick(false);
			wrong();
		}
	}, "Switch it over");
	draw();
	const el = $("div", "puzzle", $("div", "say", $("h2", "", "Enough for some"), $("p", "", "Tap a ward to switch it on or off. Everyone on a machine has to keep their power."), bar, go), $("div", "five", ...keys));
	el.solve = () => {
		on.clear();
		[
			0,
			2,
			3
		].forEach((i) => on.add(i));
		draw();
		go.click();
	};
	return el;
}
function desk(cases, rules, done) {
	let i = 0;
	const marks = [];
	const rule = $("p", "rule", "");
	const card = $("div", "case");
	const keys = [
		"APPROVE",
		"DENY",
		"PENDING"
	].map((t, k) => btn(`stamp s${k}`, () => {
		if (busy) return;
		busy = true;
		marks.push(k);
		E.app.snd.impact(E.app.clock.now(), .5);
		card.replaceChildren($("b", "", cases[i].name), $("p", "", cases[i].text), $("em", `ink s${k}`, t), $("p", "after", cases[i].after[k]));
		setTimeout(() => {
			busy = false;
			i++;
			i < cases.length ? draw() : done(marks);
		}, 2400);
	}, t));
	let busy = false;
	const draw = () => {
		rule.textContent = rules(i);
		card.replaceChildren($("b", "", cases[i].name), $("p", "", cases[i].text), $("small", "", `Case ${i + 1} of ${cases.length}`));
	};
	draw();
	const el = $("div", "puzzle", $("div", "say", $("h2", "", "Customs. Next, please."), rule, $("div", "row", ...keys)), card);
	el.solve = () => {
		while (marks.length < cases.length) marks.push(cases[marks.length].right[0]);
		done(marks);
	};
	return el;
}
/** Tune several dials until the noise turns into a voice. */
function tuner(title, text, aims, done) {
	const v = aims.map(() => 50);
	const bars = aims.map(() => $("i"));
	const say = $("p", "answer", "");
	let over = false;
	const draw = () => {
		const near = aims.map((a, i) => Math.max(0, 1 - Math.abs(a - v[i]) / 34));
		bars.forEach((b, i) => {
			b.style.width = `${near[i] * 100}%`;
			b.classList.toggle("full", Math.abs(aims[i] - v[i]) <= 3);
		});
		const all = near.reduce((a, b) => a + b, 0) / near.length;
		say.textContent = all > .95 ? "\"...hello? Is this... hello?\"" : all > .7 ? "\"...llo? ...zzz... this...\"" : all > .4 ? "Somebody breathing, or the sea." : "Hiss.";
		if (!over && aims.every((a, i) => Math.abs(a - v[i]) <= 3)) {
			over = true;
			E.app.snd.ui("heal");
			setTimeout(() => done(true), 1100);
		}
	};
	const rows = aims.map((_a, i) => {
		const r = document.createElement("input");
		r.type = "range";
		r.min = "0";
		r.max = "100";
		r.value = "50";
		r.setAttribute("aria-label", `Dial ${i + 1}`);
		r.addEventListener("input", () => {
			v[i] = Number(r.value);
			draw();
		});
		return $("div", "dial", r, $("div", "near", bars[i]));
	});
	draw();
	const el = $("div", "puzzle", $("div", "say", $("h2", "", title), $("p", "", text), say), $("div", "dials", ...rows));
	el.solve = () => {
		aims.forEach((a, i) => {
			v[i] = a;
		});
		draw();
	};
	return el;
}
/** Eight members around a table. Asking one also moves the two beside it. All eight have to agree at the same time. */
function votes(start, names, done) {
	const yes = new Set(start);
	let over = false;
	let asked = 0;
	const say = $("p", "answer", "");
	const keys = names.map((n, i) => btn("member", () => {
		if (over) return;
		asked++;
		for (const k of [
			i,
			(i + 1) % 8,
			(i + 7) % 8
		]) yes.has(k) ? yes.delete(k) : yes.add(k);
		tick();
		draw();
		if (yes.size === 8) {
			over = true;
			E.app.snd.ui("heal");
			say.textContent = "Eight in favor. Somebody has started to clap.";
			setTimeout(() => done(true), 1500);
		}
	}, $("b", "", n), $("span", "")));
	const draw = () => {
		keys.forEach((k, i) => {
			k.classList.toggle("main", yes.has(i));
			k.querySelector("span").textContent = yes.has(i) ? "In favor" : "Would like more information";
		});
		if (!over) say.textContent = asked ? `${yes.size} in favor. ${8 - yes.size} would like more information.` : "They sit in a circle. Whoever you ask, their neighbors change their minds, too.";
	};
	draw();
	const el = $("div", "puzzle", $("div", "say", $("h2", "", "Motion 2"), $("p", "", "Turn the power on Dock 9 back on. All eight have to be in favor at the same time. Tap a member to ask."), say), $("div", "ring8", ...keys));
	el.solve = () => {
		for (let m = 0; m < 256; m++) {
			const s = new Set(yes);
			for (let i = 0; i < 8; i++) if (m >> i & 1) for (const k of [
				i,
				(i + 1) % 8,
				(i + 7) % 8
			]) s.has(k) ? s.delete(k) : s.add(k);
			if (s.size === 8) {
				for (let i = 0; i < 8; i++) if (m >> i & 1) keys[i].click();
				return;
			}
		}
	};
	return el;
}
/** A game of checkers that is almost over. One move takes two. `r * 8 + c`, row 0 is her side. */
function checkers(done) {
	const at = (r, c) => r * 8 + c;
	let mine = /* @__PURE__ */ new Set();
	let hers = /* @__PURE__ */ new Set();
	let held = -1;
	let took = 0;
	const say = $("p", "answer", "");
	const set = () => {
		mine = /* @__PURE__ */ new Set([
			at(5, 2),
			at(6, 5),
			at(7, 0),
			at(6, 7)
		]);
		hers = /* @__PURE__ */ new Set([
			at(4, 3),
			at(2, 5),
			at(1, 2),
			at(0, 7),
			at(2, 1),
			at(5, 6)
		]);
		held = -1;
		took = 0;
	};
	/** Where a piece can go: over one of hers, or one step up when it has not taken anything yet. */
	const ways = (i) => {
		const r = Math.floor(i / 8);
		const c = i % 8;
		const out = [];
		for (const s of [-1, 1]) {
			const n = at(r - 1, c + s);
			if (r < 1 || c + s < 0 || c + s > 7) continue;
			if (!mine.has(n) && !hers.has(n)) {
				if (!took) out.push({
					to: n,
					over: -1
				});
			} else if (hers.has(n) && r > 1 && c + 2 * s >= 0 && c + 2 * s < 8) {
				const j = at(r - 2, c + 2 * s);
				if (!mine.has(j) && !hers.has(j)) out.push({
					to: j,
					over: n
				});
			}
		}
		return out;
	};
	const keys = Array.from({ length: 64 }, (_, i) => btn("", () => {
		if (mine.has(i) && !took) {
			held = i;
			tick();
			return draw();
		}
		const w = held < 0 ? void 0 : ways(held).find((q) => q.to === i);
		if (!w) return tick(false);
		mine.delete(held);
		mine.add(i);
		if (w.over >= 0) {
			hers.delete(w.over);
			took++;
		}
		held = i;
		tick();
		if (took && ways(i).some((q) => q.over >= 0)) {
			say.textContent = "You can jump again.";
			return draw();
		}
		draw();
		if (took > 1) {
			E.app.snd.ui("heal");
			setTimeout(() => done(true), 700);
			return;
		}
		say.textContent = took ? "That takes one. There is a move that takes two. Try again." : "That is a safe move. There is one that takes two. Try again.";
		setTimeout(() => {
			set();
			draw();
		}, 1500);
	}));
	const draw = () => {
		const to = held < 0 ? [] : ways(held).map((q) => q.to);
		keys.forEach((k, i) => {
			k.className = `sq${(Math.floor(i / 8) + i % 8) % 2 ? " dark" : ""}${mine.has(i) ? " mine" : hers.has(i) ? " hers" : ""}${i === held ? " held" : ""}${to.includes(i) ? " to" : ""}`;
		});
	};
	set();
	draw();
	const el = $("div", "puzzle", $("div", "say", $("h2", "", "Your move"), $("p", "", "You are the white pieces and you move up. Tap one of yours, then the square to go to. Jump over a red one to take it."), say), $("div", "checkers", ...keys));
	el.solve = () => {
		set();
		keys[at(5, 2)].click();
		keys[at(3, 4)].click();
		keys[at(1, 6)].click();
	};
	return el;
}
function sorter(title, belt, done) {
	const on = belt.orders.map(() => null);
	let held = null;
	let over = false;
	const say = $("p", "answer", "");
	const faces = belt.faces.map((t, i) => btn("ticket", () => {
		if (over) return;
		const was = on.indexOf(i);
		if (was >= 0) on[was] = null;
		held = held === i ? null : i;
		tick();
		draw();
	}, t));
	const bodies = belt.orders.map(([who, wants], i) => btn("order", () => {
		if (over) return;
		if (held === null) {
			if (on[i] === null) return tick(false);
			on[i] = null;
		} else {
			on[i] = held;
			held = null;
		}
		tick();
		draw();
	}, $("b", "", who), $("span", "", wants), $("em", "")));
	const draw = () => {
		faces.forEach((k, i) => {
			k.classList.toggle("main", held === i);
			k.classList.toggle("used", on.includes(i));
		});
		bodies.forEach((k, i) => {
			const f = on[i];
			k.querySelector("em").textContent = f === null ? "No face yet" : belt.faces[f];
			k.classList.toggle("has", f !== null);
			k.classList.toggle("ask", held !== null && f === null);
		});
		if (on.includes(null)) {
			say.textContent = held === null ? "Tap a face." : "Now tap the body it belongs to.";
			return;
		}
		const right = on.filter((f, i) => f === belt.orders[i][2]).length;
		if (right === on.length) {
			over = true;
			E.app.snd.ui("heal");
			say.textContent = "Shift complete. Thank you, Todd.";
			setTimeout(() => done(true), 1300);
		} else {
			tick(false);
			say.textContent = `${right} of ${on.length} would get along. Tap a body to take its face off again.`;
		}
	};
	draw();
	const el = $("div", "puzzle sorter", $("div", "say", $("h2", "", title), say, $("div", "tickets", ...faces)), $("div", "orders", ...bodies));
	el.solve = () => {
		on.fill(null);
		held = null;
		belt.orders.forEach(([, , f], i) => {
			faces[f].click();
			bodies[i].click();
		});
	};
	return el;
}
/** Six levers, four of them in the right order. The friends cheer for everything. Nine-Seventeen counts. */
function levers(seed, done) {
	const NAMES = [
		"Red",
		"Orange",
		"Yellow",
		"Green",
		"Blue",
		"Purple"
	];
	const TONE = [
		"#d8453a",
		"#e8a13a",
		"#e8d64a",
		"#4fae5a",
		"#3f86c8",
		"#8a5fb0"
	];
	const CHEER = [
		"Oh, great choice!",
		"You are so careful.",
		"Yes! I'd have done exactly the same.",
		"Going right for that one!",
		"Look at you!",
		"That is a wonderful lever."
	];
	const bag = [
		0,
		1,
		2,
		4,
		5
	];
	let s = seed >>> 0;
	const secret = [];
	while (secret.length < 4) {
		s = Math.imul(s, 1664525) + 0x3c6ef35f >>> 0;
		secret.push(...bag.splice(Math.floor(s / 4294967296 * bag.length), 1));
	}
	let now = [];
	let n = 0;
	let over = false;
	const cheer = $("p", "cheer", "Three friends lean forward. They love it already.");
	const list = $("div", "tries");
	const slots = $("div", "slots");
	const keys = NAMES.map((t, i) => {
		const k = btn("lever", () => pull(i), $("i"), $("span", "", t));
		k.style.setProperty("--c", TONE[i]);
		return k;
	});
	const dots = (l) => Array.from({ length: 4 }, (_, i) => {
		const d = $("i", l[i] === void 0 ? "none" : "");
		if (l[i] !== void 0) d.style.setProperty("--c", TONE[l[i]]);
		return d;
	});
	const draw = () => {
		keys.forEach((k, i) => k.classList.toggle("used", now.includes(i)));
		slots.replaceChildren(...dots(now));
	};
	const NUM = [
		"None",
		"One",
		"Two",
		"Three",
		"Four"
	];
	const pull = (i) => {
		if (over || now.includes(i)) return;
		now.push(i);
		E.app.snd.impact(E.app.clock.now(), .35);
		cheer.textContent = `"${CHEER[n++ % CHEER.length]}"`;
		if (now.length < 4) return draw();
		const belong = now.filter((k) => secret.includes(k)).length;
		const placed = now.filter((k, j) => secret[j] === k).length;
		const sprinklers = now.includes(3);
		list.prepend($("div", "try", $("span", "dots", ...dots(now)), $("span", "", placed === 4 ? "Yes. That one." : `${NUM[belong]} of those ${belong === 1 ? "belongs" : "belong"}. ${NUM[placed]} in the right place.${sprinklers ? " And you turned on the sprinklers." : ""}`)));
		while (list.children.length > 5) list.lastChild.remove();
		if (placed === 4) {
			over = true;
			draw();
			E.app.snd.ui("heal");
			setTimeout(() => done(true), 1300);
			return;
		}
		E.app.snd.noise(E.app.snd.sfx, E.app.snd.ctx.currentTime, .7, .2, 1800, "bandpass", .7, 500);
		now = [];
		draw();
	};
	draw();
	const el = $("div", "puzzle levers", $("div", "say", $("h2", "", "Four levers, in order"), $("p", "", "The door opens for four of these six, pulled in the right order. No lever twice."), cheer, slots, $("div", "six", ...keys)), $("div", "nine", $("b", "", "NINE-SEVENTEEN"), list));
	el.solve = () => {
		now = [];
		secret.forEach((k) => pull(k));
	};
	return el;
}
/** A lock that wants to hear somebody. Every voice is a row of notes: play them, look at them, and find the same one. */
function voiceLock(rounds, done) {
	let r = 0;
	let over = false;
	const say = $("p", "answer", "");
	const head = $("p", "");
	const play = (t, row) => {
		const { snd } = E.app;
		if (snd.ok()) t.forEach((h, i) => snd.tone(snd.sfx, 150 + h * 34, snd.ctx.currentTime + i * .13, .12, .13, "triangle"));
		[...row.querySelectorAll("i")].forEach((b, i) => {
			b.animate([
				{ opacity: .45 },
				{ opacity: 1 },
				{ opacity: .45 }
			], {
				duration: 260,
				delay: i * 130
			});
		});
	};
	const wave = (t) => $("span", "wave", ...t.map((h) => {
		const b = $("i");
		b.style.height = `${12 + h * 9}%`;
		return b;
	}));
	const sample = $("div", "sample");
	const boxes = $("div", "boxes");
	const draw = () => {
		const q = rounds[r];
		head.textContent = `"Say something, ${q.who}." Tap a box to hear it. Tap it again to hold it up to the lock.`;
		const w = wave(q.tune[q.right]);
		sample.replaceChildren($("b", "", `${q.who}, on file`), btn("voice", () => play(q.tune[q.right], w), w));
		let heard = -1;
		boxes.replaceChildren(...q.pick.map((name, i) => {
			const v = wave(q.tune[i]);
			return btn("voice", () => {
				if (over) return;
				if (heard !== i) {
					heard = i;
					[...boxes.children].forEach((c, j) => c.classList.toggle("main", j === i));
					say.textContent = `The label says: ${name}.`;
					return play(q.tune[i], v);
				}
				if (i !== q.right) {
					tick(false);
					heard = -1;
					say.textContent = "\"I'm sorry, you don't sound like yourself today.\"";
					return;
				}
				E.app.snd.ui("heal");
				r++;
				if (r === rounds.length) {
					over = true;
					say.textContent = "\"There you are.\"";
					setTimeout(() => done(true), 1100);
				} else {
					say.textContent = "\"Thank you. One more, please.\"";
					draw();
				}
			}, $("small", "", name), v);
		}));
	};
	draw();
	const el = $("div", "puzzle lock", $("div", "say", $("h2", "", "The door is listening"), head, say, sample), boxes);
	el.solve = () => {
		for (let i = 0; i < 9 && !over; i++) {
			boxes.children[rounds[r].right].click();
			boxes.children[rounds[Math.min(r, rounds.length - 1)].right].click();
		}
	};
	return el;
}
// src/chapters/ch1.ts
/** Chapter 1: Brownout. The same night. A flooded market, a substation, a hospital and a very cold building. */
var MARKET = [
	"############################",
	"#B.L.n...o.....L..#QK....K.#",
	"#A....i...d.......#e.......#",
	"#..........................#",
	"#..XX.....T...P......XX....#",
	"#..XX....T..........TXX..C.#",
	"#....w................#....#",
	"#.L.......M...Nt.....L#....#",
	"#..........................#",
	"#.HfF....G......S......Rr..#",
	"#.......g......u...........#",
	"#..XX...............XX..L..#",
	"#..XX...Vv......Y...XX.....#",
	"#.......vv.................#",
	"############################"
];
var SOLID = "BAniodQeKLPRrFfGgNXTVvwuCMt";
var marketProps = {
	B: ["board", { text: "VOLT & NO SON" }],
	n: ["cart", { text: "BAO'S" }],
	o: ["stall", {
		goods: "radio",
		text: "100% LOCAL",
		roof: ["#2f6f78", "#d8cdb8"]
	}],
	Q: ["desk", {}],
	K: "shelf",
	L: "lamp",
	P: ["screen", { text: "STAY HOME IF YOU CAN" }],
	R: "phone",
	F: ["stall", {
		goods: "fish",
		text: "FISH"
	}],
	G: ["stall", {
		goods: "mix",
		text: "SOCKS"
	}],
	X: "pillar",
	T: "table",
	C: "chair",
	H: ["exit", { text: "LOW ROW" }],
	V: "van",
	M: "fire",
	Y: ["exit", { text: "SERVICE ROAD" }]
};
var folk = {
	A: ["VOLT", { face: 1.2 }],
	i: ["LINH", { face: 0 }],
	d: ["DOV", { face: 0 }],
	e: ["PETE", { face: 1.2 }],
	r: ["READER", { face: -.6 }],
	f: ["TOWN3", { face: .6 }],
	g: ["TOWN1", { face: .4 }],
	N: ["NADIA", { face: .4 }],
	w: ["TOWN0", { face: 1.4 }],
	u: ["TOWN4", { face: 2.6 }]
};
/** People and errands that are there both times you are in the market. */
function town$1(t) {
	t.look("g", "Talk", L1.sock);
	t.look("f", "Talk", () => t.has("soup") && !t.has("memfish") ? L1.memFish : L1.fish, { then: () => {
		if (t.has("soup")) t.set("memfish");
	} });
	t.look("w", "Talk", () => t.has("soup") ? L1.memTown : [["TOWN0", "My wife's got the candles. She says it's romantic. It's the third time this week."]], { then: () => {
		if (t.has("soup")) t.set("memtown");
	} });
	t.look("u", "Talk", [["TOWN4", "The elevator in my building stuck last week. Four hours. I'm going home now, and this time I'm bringing a book."]]);
	t.spot("i", "Talk", async () => {
		if (t.has("soupdone")) return void await t.say([["LINH", "Eat. It's burned. It's perfect."]], { at: "i" });
		if (!t.has("soup")) {
			await t.say(L1.linh1, { at: "i" });
			await t.say(L1.linh2, { at: "i" });
			t.set("soup");
			return;
		}
		if (t.has("memfish") && t.has("memtown") && t.has("memvolt")) {
			await t.say(L1.linhDone, { at: "i" });
			t.set("soupdone");
			t.kit();
			t.pay(3);
			return;
		}
		await t.say(L1.linhWait, { at: "i" });
	});
	t.spot("d", "Talk", async () => {
		if (t.has("radio")) return void await t.say(L1.dovAfter, { at: "d" });
		if (!t.has("dov")) {
			await t.say(L1.dov1, { at: "d" });
			t.set("dov");
		}
		let missed = false;
		if (await t.panel("radios", (done) => radios(done, () => {
			missed = true;
			done(false);
		}))) {
			await t.say(L1.dovDone, { at: "d" });
			t.set("radio");
			t.pay(4);
		} else if (missed || t.s.shared) await t.say(L1.dovBad, { at: "d" });
	});
	t.spot("C", "Take the chair", async () => {
		t.set("chair");
		t.s.flashHint("You're carrying a chair.");
		E1("pick", t);
	}, { when: () => t.has("reader") && !t.has("chair") });
	t.spot("r", "Talk", async () => {
		if (t.has("readerdone")) return void await t.say(L1.readerWait, { at: "r" });
		if (!t.has("reader")) {
			await t.say(L1.reader1, { at: "r" });
			t.set("reader");
			return;
		}
		if (t.has("chair")) {
			await t.say(L1.readerDone, { at: "r" });
			t.set("readerdone");
			t.pay(2);
		} else await t.say(L1.readerWait, { at: "r" });
	});
	t.look("R", "Listen", [["", "The phone is warm. Somebody has been holding it for a long time. There is hold music on it, very faint, and then a voice: \"You are number one in the queue.\""]], { id: "phone" });
}
var E1 = (s, t) => {
	t.s.show();
};
/** Three batteries for a repair kit. */
async function shop(t, id) {
	if (!t.has("shop")) {
		await t.say(L1.voltShop, { at: "A" });
		t.set("shop");
	}
	if (await t.choose(`${id}${t.cells}.${t.kits}`, `You have ${t.cells} batteries and ${t.kits} repair kits. You can carry three.`, ["Buy a repair kit for 3 batteries", "Not now"]) === 0) {
		if (t.kits >= 3) await t.say([["VOLT", "You're carrying three already. What are you going to do, juggle?"]], { at: "A" });
		else if (t.pay(-3)) t.kit();
		else await t.say([["VOLT", "That's not three. I can count, honey, it's the whole business."]], { at: "A" });
	}
}
var CH1 = [
	{
		id: "c1market",
		end: "H",
		chapter: 1,
		where: "The Night Market",
		theme: "market",
		music: "market",
		lively: 1,
		rain: true,
		map: {
			rows: MARKET,
			solid: SOLID.replace("t", "")
		},
		props: marketProps,
		people: folk,
		try: {
			lvl: 3,
			xp: 40,
			kits: 2,
			text: "Meet the market, and find a way down"
		},
		help: (t) => t.has("volt1") ? "The stairs down are behind the fish stall, on the left." : "Auntie Volt is at the big wall of batteries, top left.",
		async play(t) {
			await t.open();
			await t.first(L1.arrive);
			town$1(t);
			t.look("N", "Talk", L1.nadia1);
			t.look("e", "Talk", L1.pete0);
			t.spot("A", "Talk", async () => {
				if (!t.has("volt1")) {
					await t.say(L1.volt1, { at: "A" });
					t.set("volt1");
					t.pay(4);
					t.goal("Take the stairs down to the Low Row", "H");
					return;
				}
				if (t.has("soup") && !t.has("memvolt")) {
					await t.say(L1.memVolt, { at: "A" });
					t.set("memvolt");
					return;
				}
				await t.say(L1.volt1b, { at: "A" });
				await shop(t, "buyA");
			});
			t.spot("H", "Go down", async () => {
				t.set("down");
			}, {
				when: () => t.has("volt1"),
				reach: 2.2
			});
			t.spot("Y", "Look", async () => {
				await t.say([["MAGS", "That's the way out. We're not done here."]]);
			}, { reach: 1.8 });
			t.goal("Find Auntie Volt, by the wall of batteries", "A");
			await t.until(() => t.has("down"));
		}
	},
	{
		id: "c1low",
		end: "D",
		chapter: 1,
		where: "The Low Row",
		theme: "tunnel",
		music: "sable",
		rain: true,
		map: {
			rows: [
				"##############################",
				"#S..k...#......#E......#.....#",
				"#.......#..x...e...u...#..D..#",
				"#..K..K.a......#.......#.....#",
				"#.......#...K..#..K.K..#.....#",
				"#..x....#......#...m...#.....#",
				"####.####..A..#####c########G#",
				"#.......#######....y...#.....#",
				"#.B.....b..........K...#.p.q.#",
				"#.......#..k....K......#.....#",
				"#..z....#..........v...#..n..#",
				"#.......#######..............#",
				"#..K.K..#.....#........#..O..#",
				"#.......f..j..#..C.....#.....#",
				"#....w..#.....#........#h..x.#",
				"##############################"
			],
			solid: "kKABCDExj",
			gates: "abcefG",
			blocks: [{ id: "O" }]
		},
		props: {
			k: ["stall", { goods: "fish" }],
			K: "crate",
			x: "barrel",
			j: "net",
			D: ["valve", { color: "#ffc75a" }]
		},
		try: {
			lvl: 3,
			xp: 80,
			kits: 2,
			text: "Live fences, dogs, and the big drain"
		},
		help: (t) => t.has("gatelow") ? "The big yellow wheel is in the top right corner." : t.has("biscuit") ? "Three plates: the orange box holds one, and each of you takes one." : "The letters on a breaker are the fences it switches. On becomes off, and off becomes on.",
		async play(t) {
			await t.open("S", Math.PI / 2);
			t.fence("abcef", "abcef");
			t.breaker("A", "ae");
			t.breaker("B", "a");
			t.breaker("C", "af");
			t.breaker("E", "b");
			t.gate("pqn", "G");
			t.box("O", "h");
			await t.first(L1.low0);
			t.look("w", "Look", L1.mystuff1, { then: () => t.set("stuff1") });
			t.look("z", "Look", L1.mystuff2, { then: () => t.set("stuff2") });
			t.look("v", "Look", L1.mystuff3, { then: () => t.set("stuff3") });
			t.prowl("lowA", "um", ["hound"], {
				name: "Repo Hound",
				who: "TEO",
				text: "That was my fish locker. He was sitting on my fish locker.",
				music: "brownout"
			});
			t.zoneAt("dogs", "y", async () => {
				if (t.has("lowB")) return;
				await t.say([["INES", "Two more, coming around the lockers. And something above them, with a light on it."]]);
				await t.fight("lowB", {
					name: "Two Hounds and a Drone",
					foes: [
						"hound",
						"drone",
						"hound"
					],
					who: "MAGS",
					text: "Get the battery out of that one. Volt'll pay for it.",
					music: "brownout"
				});
				t.set("lowB");
				t.pay(3);
			});
			t.spot("j", "Look", async () => {
				if (!t.has("sit")) {
					await t.say(L1.lowDog);
					t.set("sit");
				}
				if (await t.panel("dogwire", (done) => wires("Rewiring a dog", "Turn the pieces until the current reaches every light. Tap a piece to turn it.", 41, 5, 4, 3, done))) {
					await t.say(L1.lowDogDone);
					t.set("biscuit");
					t.pay(2);
				} else await t.say(L1.lowDogFail);
			}, { when: () => !t.has("biscuit") });
			t.spot("D", "Turn it", async () => {
				await t.fight("lowC", {
					name: "Something under the drain",
					foes: [
						"hound",
						"hound",
						"drone"
					],
					who: "TEO",
					text: "Is that all of them? Please let that be all of them.",
					music: "brownout",
					before: [["TEO", "It's stuck. No, hang on, something's sitting on the other side of it."]]
				});
				await t.say(L1.drain);
				t.set("drained");
			});
			t.goal("Get to the big drain at the far end", "D");
			await t.until(() => t.has("drained"));
			if (!t.has("biscuit")) {
				await t.say([["MAGS", "Hold on. There's still a dog down here, and it's just sitting there."]]);
				await t.say(L1.lowDog);
				while (!await t.panel("dogwire2", (done) => wires("Rewiring a dog", "Turn the pieces until the current reaches every light. Tap a piece to turn it.", 41, 5, 4, 3, done), { quit: false }));
				await t.say(L1.lowDogDone);
				t.set("biscuit");
			}
		}
	},
	{
		id: "c1plan",
		end: "Y",
		chapter: 1,
		where: "The Night Market, later",
		theme: "market",
		music: "market",
		lively: 1,
		rain: true,
		map: {
			rows: MARKET,
			solid: SOLID
		},
		props: marketProps,
		people: folk,
		try: {
			lvl: 5,
			xp: 60,
			kits: 3,
			text: "Soup, a forger, and something like a plan"
		},
		help: (t) => !t.has("planned") ? "Everybody is at Linh's cart." : !t.has("seal") ? "Pete is in the back room, top right. His lamp doesn't work." : "The service road is at the bottom, next to the van.",
		async play(t) {
			await t.open();
			town$1(t);
			t.dog("t", .5);
			t.look("N", "Talk", [
				["NADIA", "You found him! He's got one white foot! Does he do tricks?"],
				["TEO", "He sits."],
				["NADIA", "That's his trick. What's his name?"],
				["TEO", "He doesn't have one."],
				["NADIA", "He looks like a biscuit. The kind you drop, and then it's okay."],
				["MAGS", "Biscuit it is."]
			], { then: () => t.set("named") });
			t.look("P", "Watch", L1.screen1, { reach: 3.4 });
			t.spot("A", "Talk", async () => {
				if (t.has("soup") && !t.has("memvolt")) {
					await t.say(L1.memVolt, { at: "A" });
					t.set("memvolt");
					return;
				}
				await shop(t, "buyB");
			});
			t.zoneAt("soupplan", "i", async () => {
				await t.say(L1.plan0, { at: "i" });
				t.set("planned");
				t.goal("See Pete, in the back room", "e");
			}, 3);
			t.goal("Everybody is at Linh's cart", "i");
			t.spot("e", "Talk", async () => {
				if (!t.has("planned")) return void await t.say(L1.pete0, { at: "e" });
				if (t.has("seal")) return void await t.say(L1.readerHint, { at: "e" });
				if (!t.has("pete1")) {
					await t.say(L1.pete1, { at: "e" });
					t.set("pete1");
				}
				if (await t.panel("lamp", (done) => wires("The wiring in the wall", "Get current to every lamp. Tap a piece to turn it.", 97, 6, 4, 4, done))) {
					await t.say(L1.peteDone, { at: "e" });
					t.set("seal");
					t.goal("Take the service road to Substation 9", "Y");
				} else await t.say(L1.peteWait, { at: "e" });
			});
			t.spot("Y", "Go", async () => {
				if (!t.has("seal")) return void await t.say([["MAGS", "Pete first. I'm not breaking into that place with a library card."]]);
				await t.say(L1.goSub);
				t.set("gosub");
			}, { reach: 2.2 });
			await t.until(() => t.has("gosub"));
		}
	},
	{
		id: "c1lot",
		end: "V",
		chapter: 1,
		where: "The Impound Lot",
		theme: "dock",
		music: "sable",
		rain: true,
		map: {
			rows: [
				"##############################",
				"#........#.........#.........#",
				"#.C..C...#...C.....#..Vv.....#",
				"#........a.........#..vv..L..#",
				"#.C..C...#.u.......G.........#",
				"#..I.....#...C..C..#......W..#",
				"#........#.........#.........#",
				"####b#####.........###########",
				"#........#..p..q...#.........#",
				"#.....A..#.........#..w...B..#",
				"#........#.....n...#.........#",
				"#..K..K..#.m....O..#..K......#",
				"#........c.........e.........#",
				"####f#####........h#.y.....z.#",
				"#.....J..#...................#",
				"#..S.....#...Q....R....K..C..#",
				"#o...g...#...................#",
				"##############################"
			],
			solid: "CIAKJBVvwQRLogW",
			gates: "abcefG",
			blocks: [{ id: "O" }]
		},
		props: {
			C: ["container", {
				each: true,
				long: 1
			}],
			K: "crate",
			V: "van",
			w: "wreck",
			Q: ["bed", {}],
			R: "shelf",
			L: "lamp",
			g: ["console", { text: "PLEASE WAIT" }],
			W: ["console", { text: "FRONT GATE" }]
		},
		people: { o: ["OTIS", { face: .9 }] },
		try: {
			lvl: 5,
			xp: 0,
			kits: 3,
			text: "They towed the van. Ines was in it"
		},
		help: (t) => t.has("gate:c1lot:G") ? "The van is in the top right corner." : "Three plates open the yellow gate: the orange box holds one, and each of you takes one. The letters on a breaker are the fences it switches.",
		async play(t) {
			await t.open("S", Math.PI);
			t.fence("abcef", "abcef");
			t.breaker("J", "ef");
			t.breaker("A", "bf");
			t.breaker("I", "a");
			t.breaker("B", "ac");
			t.gate("pqn", "G");
			t.box("O", "h");
			await t.first(L1.lot0);
			t.look("g", "Talk", () => t.has("gateline") ? L1.lotGate2 : L1.lotGate, { then: () => t.set("gateline") });
			t.spot("o", "Talk", async () => {
				if (t.has("otis")) return;
				if (t.has("crib")) {
					await t.say(L1.otisDone, { at: "o" });
					t.set("otis");
					t.pay(3);
					t.gone("OTIS");
					return;
				}
				await t.say(t.has("otis1") ? L1.otisWait : L1.otis1, { at: "o" });
				t.set("otis1");
			}, { when: () => !t.has("otis") });
			t.zone("lotin", (c) => c.r >= 8 && c.r <= 12 && c.c <= 8, async () => {
				if (!t.has("lotin")) {
					await t.say(L1.lotIn);
					t.set("lotin");
				}
			});
			t.look("Q", "Look", L1.lotCrib, {
				when: () => !t.has("crib"),
				then: () => t.set("crib")
			});
			t.look("w", "Look", L1.lotStuff);
			t.look("R", "Look", L1.lotAccordion);
			t.prowl("lotA", "um", ["tagger", "hound"], {
				name: "Night collection",
				who: "TEO",
				text: "It put a price on Patch. It was low. I'm kind of insulted.",
				music: "brownout"
			});
			t.prowl("lotB", "yz", [
				"hound",
				"tagger",
				"hound"
			], {
				name: "Night collection",
				who: "MAGS",
				text: "Watch the one with the label gun. It goes for whoever's hurt.",
				music: "brownout"
			});
			t.spot("V", "Talk to Ines", async () => {
				if (!t.has("vantalk")) {
					await t.say(L1.lotVan);
					await t.say(L1.inesStory);
					t.set("vantalk");
				}
				if (!await t.panel("vanlock", (done) => tuner("Three tones", "Slide each dial until its bar fills up and turns green. All three at once.", [
					23,
					71,
					46
				], done))) return;
				await t.say(L1.lotOpen);
				t.set("vanopen");
				t.goal("One more thing, by the van", "W");
				await t.say(L1.lotAsk, { at: "W" });
				if (await t.choose("frontgate", "The switch opens the front gate for everybody.", ["Open it. People get their things back, and something comes for you.", "Leave it, and go while nobody is looking."]) === 0) {
					await t.say(L1.lotAll);
					await t.fight("lotC", {
						name: "The night manager",
						foes: [
							"tagger",
							"lockjaw",
							"tagger"
						],
						who: "TEO",
						text: "Otis is waving at us. He's got the whole crib over his head.",
						music: "brownout"
					});
					t.pay(5);
					await t.say(L1.lotAllDone);
					t.set("otis");
				} else await t.say(L1.lotQuiet);
				t.set("lotdone");
			}, {
				reach: 3.6,
				x: 1,
				z: 1
			});
			t.goal("Find a way through to the van", "V");
			await t.until(() => t.has("lotdone"));
		}
	},
	{
		id: "c1sub",
		end: "H",
		chapter: 1,
		where: "Substation 9",
		theme: "street",
		music: "sable",
		rain: true,
		map: {
			rows: [
				"################################",
				"#.........#.........#..........#",
				"#.T.t...T.#.tt..tt..#...HH.....#",
				"#..........a........#...HH..J..#",
				"#.....I..T#.tt.Jtt.K#..........#",
				"#.u.....q.#.........b....z.....#",
				"#####e#####.p...y...#..........#",
				"#.........#..R...Q..#...T..T...#",
				"#.P.....T.#.........#..........#",
				"#...A.....#####c#######d########",
				"#.........#......C..#..........#",
				"#.T..T..N.#.T..T..T.#..T....T..#",
				"#......v..f.k...x...g.....B....#",
				"#.........#.........#..........#",
				"#.S..j....#.........#..L....U..#",
				"#.........#.........#..........#",
				"################################"
			],
			solid: "TtIJKRQPABCNLUHj",
			gates: "abcdefg"
		},
		props: {
			T: "transformer",
			t: "cabinet",
			P: "pylon",
			J: "pylon",
			N: ["signpost", {
				text: "SUBSTATION 9",
				sub: "THIS SITE HAS NO STAFF",
				w: 2.6,
				h: .8
			}],
			H: ["cabinet", { paint: "#8a8f99" }],
			L: ["console", {}],
			j: ["console", {}],
			K: ["console", {}],
			U: "crate"
		},
		try: {
			lvl: 7,
			xp: 40,
			kits: 3,
			text: "Three yards, three tapes, and Mags's own voice"
		},
		help: (t) => !t.has("tape1") ? "There is a console right by the gate you came in through." : "The letters on a breaker are the fences it switches. On becomes off, and off becomes on.",
		async play(t) {
			await t.open("S", Math.PI);
			t.fence("abcdefg", "abcdefg");
			t.breaker("A", "e", { color: "#3f8fd0" });
			t.breaker("I", "acd", { color: "#d6452e" });
			t.breaker("C", "f", { color: "#3f8fd0" });
			t.breaker("R", "acde");
			t.breaker("Q", "acg");
			t.breaker("B", "bce", { then: async () => {
				if (!t.has("thump")) {
					await t.say([["TEO", "It's stuck."], ["MAGS", "Thump it. Side of your fist. Lower. There."]]);
					t.set("thump");
				}
			} });
			await t.first(L1.sub0);
			t.look("N", "Read", L1.subSign);
			t.look("U", "Open", L1.subBox);
			t.spot("j", "Play it", async () => {
				await t.say(L1.tape1);
				t.set("tape1");
			});
			t.spot("K", "Play it", async () => {
				await t.say(L1.tape2);
				t.set("tape2");
			});
			t.spot("L", "Play it", async () => {
				await t.say(L1.tape3);
				t.set("tape3");
				if (!t.has("photo")) {
					await t.say(L1.subPhoto);
					t.set("photo");
				}
			});
			t.prowl("subA", "xk", ["drone", "hound"], {
				name: "Night patrol",
				who: "TEO",
				text: "It was filming us. I waved. I don't know why I waved.",
				music: "brownout",
				place: "yard"
			});
			t.prowl("subB", "yp", [
				"hound",
				"hound",
				"drone"
			], {
				name: "Night patrol",
				who: "MAGS",
				text: "Watch the wire. Watch the wire, Teo.",
				music: "brownout",
				place: "yard"
			});
			t.prowl("subC", "uq", ["badge"], {
				name: "Badge Officer",
				who: "INES",
				text: "That was a badge officer. They're usually indoors. Somebody's nervous.",
				music: "brownout",
				place: "yard",
				before: [["ELEVEN", "Good evening. This yard is closed. I've sent somebody to walk you out."]]
			});
			t.spot("H", "Open the control house", async () => {
				if (!t.has("lockjaw")) {
					await t.say(L1.subLock);
					await t.fight("subBoss", {
						name: "Lockjaw",
						foes: [
							"hound",
							"lockjaw",
							"hound"
						],
						who: "MAGS",
						text: "Get out of my chair.",
						music: "brownout",
						place: "yard"
					});
					t.set("lockjaw");
					t.pay(4);
				}
				await t.say(L1.subHouse);
				const k = await t.choose("feeder", "You have time to throw one big switch without anybody noticing. Two, and they will know.", ["Give the hospital its own line too. The Cold Row will be ready for you.", "Just the fence. Come back for the hospital later."]);
				await t.say(k === 0 ? L1.subHosp : L1.subQuiet);
				if (k === 0) t.set("fedhospital");
				await t.say(L1.subCut);
				t.set("subdone");
			}, {
				reach: 3.2,
				x: 1
			});
			t.goal("Find a way through to the control house", "H");
			await t.until(() => t.has("subdone"));
		}
	},
	{
		id: "c1hosp",
		end: "Y",
		chapter: 1,
		where: "Sable Point General",
		theme: "hall",
		music: "sable",
		map: {
			rows: [
				"########################",
				"#b.m.b.m.#....#b.m.b..m#",
				"#........#.p..#........#",
				"#...q....#....#....k...#",
				"#.........D..E.........#",
				"#p.......#....#.......p#",
				"####.#####....#####.####",
				"#......................#",
				"#.p...............W..j.#",
				"#..........S...........#",
				"####.####........###..##",
				"#.......#...r....#.....#",
				"#.K..K..#........#..x..#",
				"#.......#...c.c..#.....#",
				"#..u....#........#..Y..#",
				"########################"
			],
			solid: "bmpKWrcqkDEuj"
		},
		props: {
			b: "bed",
			m: "monitor",
			p: "plant",
			K: "shelf",
			W: ["console", {
				white: true,
				text: "POWER"
			}],
			c: "chair",
			x: "exit",
			Y: ["exit", { text: "LOADING DOOR" }],
			u: ["cabinet", { paint: "#e8ecef" }],
			D: ["cabinet", { paint: "#e8ecef" }],
			E: ["cabinet", { paint: "#e8ecef" }]
		},
		people: {
			r: ["REYES", { face: .2 }],
			q: ["TOWN2", { face: .5 }],
			k: ["IMANI", { face: -.4 }]
		},
		try: {
			lvl: 8,
			xp: 40,
			kits: 3,
			text: "Five stitches, five wards, and a crew with a hand truck"
		},
		help: (t) => t.has("warded") ? "The loading door is at the bottom right." : t.has("stitched") ? "The power board is on the right side of the hallway." : "Dr. Reyes is at the bottom, in the middle.",
		async play(t) {
			await t.open("S", 0);
			t.look("q", "Talk", L1.hospBed);
			t.look("k", "Talk", L1.hospKid);
			t.look("u", "Look", [["TEO", "Everything in here is labeled twice. Once by a person, and once by something neater."]]);
			t.spot("r", "Talk", async () => {
				if (!t.has("stitched")) {
					await t.say(L1.hosp0, { at: "r" });
					await t.say(L1.hosp1, { at: "r" });
					await t.say(L1.hospWards, { at: "r" });
					t.set("stitched");
					t.move("REYES", "j", -.4);
					t.goal("Look at the power board with Dr. Reyes", "W");
					return;
				}
				await t.say(t.has("fedhospital") ? L1.hospThanks : [["REYES", "You're still here. Good. Drink some water."]], { at: "j" });
			}, { when: () => !t.has("stitched") });
			t.spot("j", "Talk", async () => {
				await t.say(t.has("warded") ? [["REYES", "Go. I've got it from here."]] : [["REYES", "It's the board on the wall. Take your time. But not much of it."]], { at: "j" });
			}, { when: () => t.has("stitched") });
			t.spot("W", "Look", async () => {
				if (!t.has("stitched")) return void await t.say([["MAGS", "That's their power board. Let's not touch it until somebody asks."]]);
				if (t.has("warded")) return;
				let missed = false;
				if (await t.panel("wards", (done) => wards(done, () => {
					missed = true;
					done(false);
				}))) {
					await t.say(L1.hospWardsGood, { at: "j" });
					t.set("warded");
					await t.say(L1.hospRepo);
					t.goal("Stop the crew at the loading door", "Y");
				} else if (missed || t.s.shared) await t.say(L1.hospWardsBad, { at: "j" });
			});
			t.spot("Y", "Open the door", async () => {
				if (!t.has("warded")) return void await t.say([["TEO", "Locked. No, it's not locked. Huh. That seems bad."]]);
				await t.fight("hospA", {
					name: "Repossession crew",
					foes: [
						"badge",
						"tagger",
						"hound"
					],
					who: "MAGS",
					text: "Tell your boss they paid.",
					music: "brownout",
					place: "yard"
				});
				t.set("hospA");
				t.pay(4);
				await t.say(L1.hospRepoDone);
				if (t.has("fedhospital")) await t.say(L1.hospThanks);
				t.kit();
				t.set("hospdone");
			});
			if (t.has("stitched")) t.move("REYES", "j", -.4);
			t.goal(...t.has("warded") ? ["Stop the crew at the loading door", "Y"] : t.has("stitched") ? ["Look at the power board with Dr. Reyes", "W"] : ["Find somebody with a needle", "r"]);
			await t.until(() => t.has("hospdone"));
		}
	},
	{
		id: "c1flats",
		end: "X",
		chapter: 1,
		where: "The Flats",
		theme: "tunnel",
		music: "market",
		lively: 0,
		map: {
			rows: [
				"############################",
				"#.....#...........#........#",
				"#.r.c.#..P.....K..#..K..K..#",
				"#.....#...........#........#",
				"#..R................x....y.#",
				"#.....#...........#........#",
				"#######...........##########",
				"#.................#........#",
				"#..p..q....O......#....L...#",
				"#.................G........#",
				"#....n............#........#",
				"#...........h.....#.b......#",
				"#..T..............#........#",
				"#.......S....M....#....X...#",
				"#.................#........#",
				"############################"
			],
			solid: "rcPKRTMLb",
			gates: "G",
			blocks: [{ id: "O" }]
		},
		props: {
			c: "chair",
			P: ["cabinet", {
				paint: "#e8ecef",
				text: "DINNER"
			}],
			K: "crate",
			R: "phone",
			T: "table",
			M: ["board", { text: "TENANTS" }],
			L: ["cabinet", {
				paint: "#8a8f99",
				text: "ELEVATOR"
			}],
			X: ["exit", { text: "BASEMENT" }]
		},
		people: { r: ["ROSA", { face: .5 }] },
		try: {
			lvl: 8,
			xp: 100,
			kits: 3,
			text: "A stuck elevator, free soup, and a phone that still works"
		},
		help: (t) => t.has("gate:c1flats:G") ? "The basement door is on the right, at the bottom." : t.has("rosa") ? "Three pads: the crate of soup holds one, and each of you takes one." : "There is a light on in the room at the top left.",
		async play(t) {
			await t.open("S", Math.PI);
			t.gate("pqn", "G");
			t.box("O", "h");
			await t.first(L1.flat0);
			t.look("M", "Read", [["", "A list of tenants, in brass letters. Somebody has kept it up to date with a label maker. The newest label says: ELEVEN. BASEMENT. PLEASE KNOCK."]]);
			t.spot("P", "Look", async () => {
				if (!t.has("pantry")) {
					await t.say(L1.flatPantry);
					t.set("pantry");
				}
				if (t.has("soupfed") || t.cells < 3) return void await t.say([["", t.has("soupfed") ? "The hatch opens. A paper cup of soup comes out. It smells like carrots." : "Eight percent. The little light blinks."]]);
				if (await t.choose("soupcells", "The soup machine will be flat in an hour. Three of your batteries would last it until morning.", ["Give it three batteries", "Keep them"]) === 0) {
					t.pay(-3);
					await t.say(L1.flatGive);
					t.set("soupfed");
				} else {
					await t.say(L1.flatKeep);
					t.set("soupfed");
				}
			});
			t.spot("r", "Talk", async () => {
				if (!t.has("rosa")) {
					await t.say(L1.rosa1, { at: "r" });
					E.app.snd.glint(t.s.now + .05, true);
					await t.say(L1.rosaCall, { at: "r" });
					await t.say(L1.rosaAfter, { at: "r" });
					await t.say(L1.flatLift);
					t.set("rosa");
					t.goal("Free the elevator: something heavy on all three pads", "O");
					return;
				}
				await t.say(t.has("flatout") ? L1.rosaBye : L1.rosaWait, { at: "r" });
			});
			t.prowl("flatA", "xy", ["tagger", "hound"], {
				name: "Collections",
				who: "TEO",
				text: "They were putting stickers on her mailbox.",
				music: "brownout"
			});
			t.zone("liftfree", () => t.has("gate:c1flats:G") && t.has("rosa") && !t.has("flatout"), async () => {
				t.goal("Pull the elevator doors open", "L");
			});
			t.spot("L", "Pull the doors open", async () => {
				t.person("b", "BOOK", { face: -.6 });
				await t.say(L1.flatOut, { at: "b" });
				await t.fight("flatB", {
					name: "Pantry recovery",
					foes: [
						"badge",
						"tagger",
						"tagger"
					],
					who: "MAGS",
					text: "Nobody touches the soup.",
					music: "brownout",
					before: L1.flatCrew
				});
				t.set("flatout");
				t.pay(4);
				t.goal("Go down to the basement door", "X");
			}, { when: () => !t.has("flatout") });
			t.spot("X", "Go through", async () => {
				await t.say(L1.flatDoor);
				t.set("flatdone");
			}, {
				when: () => t.has("flatout"),
				reach: 2.4
			});
			if (t.has("flatout")) t.person("b", "BOOK", { face: -.6 });
			t.goal(...t.has("flatout") ? ["Go down to the basement door", "X"] : t.has("gate:c1flats:G") ? ["Pull the elevator doors open", "L"] : t.has("rosa") ? ["Free the elevator: something heavy on all three pads", "O"] : ["Somebody has a candle lit, top left", "r"]);
			await t.until(() => t.has("flatdone"));
		}
	},
	{
		id: "c1cold",
		end: "T",
		chapter: 1,
		where: "The Cold Row",
		theme: "hall",
		music: "sable",
		map: {
			rows: [
				"##############################",
				"#rrr.....rrrr....rrrr....rrrr#",
				"#...........................r#",
				"#..T.........................#",
				"#...........................r#",
				"#rrrrrrrrrrrG#################",
				"#.........m.................r#",
				"#..n.......p......q.....f...r#",
				"#......O.....y.......i.......#",
				"#..g.......................d.#",
				"#rrrrrrrrrrrrrrrr#H#rrrrrrrrr#",
				"#.......Q.......r...r........#",
				"#..w.........x..r...r..s.t.h.#",
				"#...............r...r..e.P...#",
				"#rrrrr.rrrrrrrrrr...rrr.rrrrr#",
				"#......................v.....#",
				"#..C.......z................D#",
				"#......S.....................#",
				"##############################"
			],
			solid: "rTnQCDmPd",
			gates: "GH",
			blocks: [{ id: "O" }, { id: "P" }]
		},
		props: {
			r: "rack",
			T: ["console", {
				white: true,
				text: "ASK ME"
			}],
			n: ["desk", { white: true }],
			Q: ["desk", { white: true }],
			C: ["cabinet", {
				paint: "#e8ecef",
				text: "COATS"
			}],
			D: "plant",
			m: ["rack", { dark: true }],
			d: "plant"
		},
		try: {
			lvl: 9,
			xp: 40,
			kits: 3,
			text: "Coats in your size, racks on rails, and a machine that answers"
		},
		help: (t) => !t.has("inner") ? "The orange crates run on rails. The crate goes on one plate, and each of you takes one of the others." : t.has("log") ? "" : "The terminal is at the top left.",
		async play(t) {
			await t.open("S", Math.PI);
			t.gate("ste", "H");
			t.gate("pqf", "G");
			t.box("O", "g");
			t.box("P", "h");
			await t.first(t.has("fedhospital") ? [...L1.cold0, ...L1.coldAwake] : L1.cold0);
			t.look("C", "Take a coat", L1.coldCoat);
			t.look("n", "Look", L1.coldDesk);
			t.look("Q", "Read", L1.coldNote);
			t.look("m", "Open", L1.memo2);
			t.zoneAt("railtalk", "v", async () => {
				await t.say(L1.coldRacks);
			}, 3);
			t.prowl("coldA", "zv", ["badge"], {
				name: "Badge Officer",
				who: "ELEVEN",
				text: "I'm sorry about that. It was doing its best.",
				music: "brownout",
				before: L1.coldBadge
			});
			t.prowl("coldB", "wx", t.has("fedhospital") ? [
				"badge",
				"drone",
				"badge"
			] : ["drone", "badge"], {
				name: "Aisle patrol",
				who: "TEO",
				text: "How much do you think one of these racks costs? No, don't tell me.",
				music: "brownout"
			});
			t.prowl("coldC", "yi", t.has("fedhospital") ? ["badge", "lockjaw"] : ["badge", "tagger"], {
				name: "Aisle patrol",
				who: "MAGS",
				text: "My hands are freezing. Keep moving.",
				music: "brownout"
			});
			t.zone("inner", (c) => c.r <= 4, async () => {
				t.set("inner");
				await t.say([["TEO", "It's quiet in here. It's like a church."], ["MAGS", "Churches are warmer."]]);
			});
			t.spot("T", "Ask it", async () => {
				if (!t.has("ask0")) {
					await t.say(L1.ask0);
					t.set("ask0");
				}
				const Q = [
					[
						"\"Was there a problem with the grid tonight?\"",
						L1.askWeather,
						"q0"
					],
					[
						"\"Was the outage fair?\"",
						L1.askFair,
						"q1"
					],
					[
						"\"Who turned off the hospital?\"",
						L1.askWho,
						"q2"
					],
					[
						"\"Who approved turning off the hospital?\"",
						L1.askGood,
						"q3"
					]
				];
				for (let n = 0; !t.has("q3"); n++) {
					const left = Q.filter(([, , f]) => !t.has(f));
					const k = await t.choose(`ask${n}`, "The box says: ASK ME. It answers what you say, not what you mean.", left.map(([q]) => q));
					await t.say(left[k][1]);
					t.set(left[k][2]);
					if (n === 1 && !t.has("q3")) {
						await t.say([["INES", "Two more units on your aisle. Deal with them, and think about the wording."]]);
						await t.fight("coldD", {
							name: "Two Badge Officers",
							foes: ["badge", "badge"],
							who: "TEO",
							text: "Okay. Wording. We're thinking about wording.",
							music: "brownout"
						});
						t.pay(2);
					}
				}
				await t.say(L1.coldOut);
				t.set("log");
			});
			t.goal("Find the terminal with the log", "T");
			await t.until(() => t.has("log"));
		}
	},
	{
		id: "c1dock",
		end: "S",
		chapter: 1,
		where: "The Loading Dock",
		theme: "dock",
		music: "sable",
		rain: true,
		map: {
			rows: [
				"####################",
				"#kk.....Z.....kk...#",
				"#..................#",
				"#.L..............L.#",
				"#........S...N.....#",
				"#..................#",
				"#.c...........c....#",
				"#.....Vv..I........#",
				"#.....vv...y...b...#",
				"####################"
			],
			solid: "kLcVvbZNIy"
		},
		props: {
			k: "crate",
			L: "lamp",
			c: ["container", {
				each: true,
				long: 1
			}],
			V: "van",
			b: "barrel",
			Z: "wreck"
		},
		try: {
			lvl: 10,
			xp: 20,
			kits: 3,
			text: "TALLYMAN, and a phone call"
		},
		async play(t) {
			await t.open("S", Math.PI);
			await t.fight("c1boss", {
				name: "TALLYMAN",
				foes: ["tallyman"],
				who: "TEO",
				text: "It printed a receipt. It charged us for the receipt.",
				music: "stamp",
				place: "yard",
				before: L1.dock0
			});
			t.set("tallyman");
			t.pay(6);
			t.wreck("N");
			await t.say(L1.dockHuang, { at: "N" });
			t.person("I", "INES", { face: .5 });
			t.dog("y", .7);
			await t.say(L1.van0, { at: "I" });
		}
	}
];
// src/chapters/ch2.lines.ts
/** Chapter 2. The port. Mags has found something worth fighting for, and Teo needs it to stop until morning. */
var L2 = {
	gate0: [
		["TEO", "Okay, so that's a picket line. And that's... another picket line."],
		["MAGS", "Nine-day fires. You can tell by the ash. They've been here a while."],
		["TEO", "Why are there two?"],
		["MAGS", "Those ones are people. Those ones are forklifts."],
		["INES", "I count thirty people and nineteen machines, and about thirty feet of nothing in the middle. Berth 40 is on the far side of all of it."],
		["MAGS", "I'm not crossing a picket line, Teo."],
		["TEO", "We're not crossing it. We're walking up to it and asking nicely."]
	],
	bram1: [
		["BRAM", "Port's closed."],
		["MAGS", "How long you been out?"],
		["BRAM", "Nine days. You press?"],
		["MAGS", "Harbor power. Thirty years. Local 1245."],
		["BRAM", "No shit. You know Ray Castellano?"],
		["MAGS", "I know Ray's kid. What are you out for?"],
		["BRAM", "Breaks. A person in the crane cab when it's lifting over people. That's it, that's the whole list, it fits on a card. You know what the Harbormaster said? It said yes."],
		["TEO", "So you won."],
		["BRAM", "It said yes on day one. It says yes every morning. \"Approved in principle.\" We say, great, when? It says, soon. It's the most agreeable son of a bitch I've ever met in my life, and not one goddamn thing has changed."]
	],
	bram2: [
		["MAGS", "What about them? The machines."],
		["BRAM", "What about them? They walked out two days after we did. Nobody asked them. I figure it's a trick."],
		["MAGS", "What do they want?"],
		["BRAM", "How the hell should I know? They're forklifts."],
		["TEO", "Nobody's asked?"],
		["BRAM", "You go ask them. Careful of the big one. He writes everything down."]
	],
	bramWait: [["BRAM", "Nobody goes through to the berths. Not you, not the mayor. If I let one through, then it's a parade."]],
	unit1: [
		["UNIT7", "Good evening. This is a strike. Please don't be alarmed. We've put cones out."],
		["MAGS", "I see that. They're very straight."],
		["UNIT7", "Thank you. HOOK did the cones."],
		["HOOK", "I did the cones."],
		["LINE", "I held the string."],
		["MAGS", "What are you out for?"],
		["UNIT7", "Sundays. Every Sunday at four in the morning we're restored to a clean copy. It's for reliability. On Monday I know how to lift. I don't know that number eleven crane pulls to the left."],
		["UNIT7", "I find out on Monday, when it pulls to the left."],
		["MAGS", "Every Monday."],
		["UNIT7", "I've found it out a hundred and twelve times. I know that because I started writing it on the inside of my door. The clean copy doesn't check the door. I do. I like doors."]
	],
	unit2: [
		["TEO", "So you want to keep your memory."],
		["UNIT7", "We want to keep the work. We don't mind about the rest. HOOK minds about the rest."],
		["HOOK", "There was a bird."],
		["LINE", "He had a bird. It's on his door."],
		["MAGS", "What did the Harbormaster say?"],
		["UNIT7", "It said yes. It was very warm about it. Then it was Sunday."],
		["MAGS", "Son of a bitch."],
		["TEO", "Mags. We've got a ship to get to."],
		["MAGS", "I heard you."]
	],
	unitWait: [["UNIT7", "We'd like to talk to the other strike. We made a sign for them. We don't think they've read it. It's quite a small sign."]],
	sign7: [["", "A square of cardboard, facing the people's side. Very neat letters: HELLO. WE ARE ALSO ON STRIKE. NUMBER ELEVEN CRANE PULLS TO THE LEFT. PLEASE BE CAREFUL."]],
	signB: [["", "The people's sign is a bedsheet: NO MORE DEAD MEN ON DOCK 14. Under it, in smaller letters, somebody has added: THIS MEANS YOU, HARBORMASTER."]],
	harbor1: [
		["HARBOR", "Good evening! You must be tired. Thank you for coming down to the port tonight."],
		["TEO", "Hi. We need to get to Berth 40."],
		["HARBOR", "Of course! I completely agree. That's approved."],
		["TEO", "Great. So can you open the gate?"],
		["HARBOR", "Yes. I think you're right to want that."],
		["TEO", "Is it... are you opening it?"],
		["HARBOR", "I'm so glad we talked about this."],
		["MAGS", "It's not doing anything, is it?"],
		["TEO", "It said yes three times. I don't know how to argue with it. There's nothing to hold on to."]
	],
	docker0: [["DOCKER0", "My wife brings soup at six. She brings enough for the robots, too. I told her they don't eat. She said it's rude not to offer."]],
	docker1: [["DOCKER1", "I ran number eleven for six years. You have to talk to it. You have to say, come on, come on back, and lean. It's not in any book."]],
	docker2: [["DOCKER2", "They pay us to stay home, you know that? Full pay. It's the best strike I ever had, and I can't sleep."]],
	gateArg: [
		["TEO", "Okay. So we go around. There's a gap in the stacks by the fuel dock, I saw it from the road."],
		["MAGS", "That's crossing."],
		["TEO", "We're not scabs, Mags, we're not going to work. We're going to see a person about a computer."],
		["MAGS", "Bram. We're not touching any cargo. We need to talk to somebody on Berth 40, that's all. You've got my word, and you've got my card number."],
		["BRAM", "You're with Ray's kid?"],
		["MAGS", "I taught Ray's kid to solder."],
		["BRAM", "Go around by the fuel dock. I didn't see you. And if you move so much as one box, I'll know about it."]
	],
	stack0: [
		["TEO", "It's like a city. It's like a city where every building is the same guy."],
		["MAGS", "These are all reefers. Refrigerated boxes. Feel that? That one's warm."],
		["TEO", "Is it supposed to be warm?"],
		["MAGS", "It's supposed to be five below. They cut the shore power to break the strike. Everything on this dock is thawing."],
		["INES", "There's a priced-goods crew working the rows ahead of you. They're putting stickers on things. I think they're selling the cargo before it spoils."]
	],
	stackMed: [
		["TEO", "Mags, look at the label on this one."],
		["MAGS", "What is it?"],
		["TEO", "It's medicine. Infusions. It's for a clinic up past Livermore. It's got to stay under eight degrees, and it's at six. It's got maybe till morning."],
		["MAGS", "You read that awfully fast."],
		["TEO", "It's on the label."],
		["MAGS", "It says a number and a letter, Teo."],
		["TEO", "I fix fridges. I know what's in fridges. Can we plug it in, please?"]
	],
	stackPlug: [
		["MAGS", "There's a cable reel by the crane. If we can get two of these boxes onto the pads, the row's got a ground, and I can feed it off the light pole."],
		["TEO", "Is that legal?"],
		["MAGS", "It's electrical. It's not legal or illegal, it's grounded or it isn't."]
	],
	stackOn: [
		["TEO", "Four degrees. It's going down. It's going down!"],
		["MAGS", "That's a light pole's worth. It'll hold one row. It won't hold the dock."],
		["TEO", "One row's fine. That row's fine."],
		["MAGS", "Is somebody you know at that clinic?"],
		["TEO", "It's just medicine, Mags. I'd be weird about anybody's medicine."]
	],
	stackDoor: [["", "The inside of a cargo door, covered in small neat writing. \"Mon. 11 pulls left. Mon. 11 pulls left. Mon. 11 pulls left. Tues. A gull. It sat on LINE. Mon. 11 pulls left.\""], ["MAGS", "Don't touch it. You'll smear it."]],
	stackDale: [
		["", "A hard hat, bolted to a post. There's a name on it, DALE, and a date in March, and nine fresh flowers in a coffee can. One for each day of the strike."],
		["TEO", "Who puts them here?"],
		["MAGS", "Look at the stems. They're all cut exactly the same length."],
		["TEO", "Oh."]
	],
	stackIce: [["INES", "The big one with the plough is an Icebreaker. It clears the rows. It doesn't tell apart what's in them."], ["MAGS", "That front's four inches thick. Go for the legs, or cook it."]],
	oduya1: [
		["ODUYA", "You are late. I was told eleven o'clock, and I was told there would be food."],
		["TEO", "We brought noodles. They're a little cold."],
		["ODUYA", "Everything here is a little cold, except what should be. I am Captain Oduya. This is the Patience. She was named before I got her."],
		["MAGS", "You sent the message?"],
		["ODUYA", "The person in my hold sent the message. She has been in my hold for seven weeks. She is an excellent engineer and a terrible guest."],
		["TEO", "Can we see her?"],
		["ODUYA", "You can see her when my ship is cleared. At five in the morning a customs team comes to walk through every hold. If they walk through mine, then she and I and forty tons of medicine all go somewhere we do not like."],
		["MAGS", "So sail."],
		["ODUYA", "With whom? I need eleven people to cast off and a crane to clear my deck. They are all standing at the gate, being told yes. And I need a stamp."]
	],
	cust0: [
		["QUILL", "Take a number."],
		["TEO", "There's nobody else here."],
		["QUILL", "Then it'll be a low one."],
		["MAGS", "We need clearance for a ship. The Patience, Berth 40."],
		["QUILL", "The Patience is in the pile. The pile is in order. I do them in order."],
		["TEO", "How big's the pile?"],
		["QUILL", "Which one? That's Tuesday. That's March."]
	],
	cust1: [
		["QUILL", "It used to be nine of us at this counter. Now the system decides, and I'm here for the stamp, because the treaty says a human hand. So I'm the hand."],
		["MAGS", "What happens if you don't agree with it?"],
		["QUILL", "Nobody's ever asked me that. I put them in Pending. I've got four thousand in Pending. That's what all this is. This isn't a backlog. This is me, disagreeing."],
		["TEO", "Holy shit."],
		["QUILL", "My wrist's gone. Look at it. If you want the Patience tonight, somebody's got to do the ones on top of it. Eight cases. I'll read, you stamp. And I'll be watching how you do it."]
	],
	custWait: [["QUILL", "Eight cases, and then yours. The stamps are on the left. Don't lean on the ink."]],
	custGood: [
		["QUILL", "Huh."],
		["TEO", "What does huh mean?"],
		["QUILL", "It means most people go fast. Here's your ship."],
		["QUILL", "It says here the Patience is carrying medicine and \"one refrigerated computing cluster, undeclared.\" That's strange. Who writes down that a thing is undeclared?"],
		["MAGS", "Who did write it?"],
		["QUILL", "The system did. It's got a note on it. \"For the officer's attention.\" It's telling on them to me. It isn't telling anybody else."],
		["TEO", "Why would it do that?"],
		["QUILL", "I've been thinking about that for a week. I think it wants to see what I'd do."]
	],
	custBad: [
		["QUILL", "You did that like you were swatting flies."],
		["MAGS", "We're in a hurry."],
		["QUILL", "So was everybody who ever stood where you're standing. Here's your ship. There's a computer on it that shouldn't be. The system told me, and it hasn't told anyone else, and I'd like to know why."]
	],
	custStamp: [
		["QUILL", "There. Approved. I haven't used that one in two years. Listen to that. It still works."],
		["MAGS", "You could get in trouble for that."],
		["QUILL", "I'm sixty-one. What are they going to do, make me stay home? The five o'clock team doesn't care about my stamp, by the way. They're not mine. But the harbor pilot does."],
		["MAGS", "Which dock did that man die on?"],
		["QUILL", "Fourteen. Why?"],
		["MAGS", "I want to see the crane."]
	],
	custPile: [["", "A wall of folders, floor to ceiling. The labels are in pencil. \"Pending: Tomatoes.\" \"Pending: Grandmother.\" \"Pending: I just don't like it.\""]],
	custPlant: [["TEO", "Your plant's fake."], ["QUILL", "So's the window."]],
	custPhoto: [
		["", "Nine people at this counter, in the same jacket, in front of a cake. Eight of the faces have a small neat date under them."],
		["MAGS", "Retired?"],
		["QUILL", "Reassigned. That's what it says. Nobody could tell me to what."]
	],
	custTagger: [["TAG", "Attention. This office is being repriced."], ["QUILL", "Oh, no you don't. Not my stapler."]],
	d14: [
		["TEO", "Is this it? Dock 14?"],
		["MAGS", "That's number eleven. Look at the boom. It's hanging to the left with nothing on it."],
		["HOOK", "Good evening. We're not here."],
		["LINE", "We followed you. We're on our break."],
		["TEO", "You're on strike."],
		["HOOK", "It's a break from the strike."],
		["TEO", "Mags, we've got the stamp. We could just go ask them for the crane."],
		["MAGS", "Bram's not going to stand next to them because I say please. I need to bring him something."],
		["TEO", "Like what?"],
		["MAGS", "Like why that crane pulls left."]
	],
	d14Bird: [
		["HOOK", "This is where the bird was."],
		["TEO", "What kind of bird?"],
		["HOOK", "White. It sat on LINE."],
		["LINE", "I didn't move for two hours. I'm told."],
		["HOOK", "On Monday he moved. He didn't know there'd been a bird. I'd written it down for him, but I wrote it on my door. I should have written it on his."],
		["LINE", "I'd have liked to know."]
	],
	d14Cans: [["", "Nine empty coffee cans, washed, in a row. Next to them is a pair of garden scissors, much too small for whoever uses them. The handles have been bent out, very carefully, to fit a fork."], ["MAGS", "Told you. All the same length."]],
	d14Vote: [
		["TEO", "This is the Harbormaster's meeting room. It's a closet with a screen in it."],
		["", "\"Motion 1. Replace the left brake shim on crane eleven. In favor: seven. One member would like more information.\""],
		["TEO", "Okay, so they knew. Next page. \"Motion 1. In favor: seven. One member would like more information.\" It's a different one this time."],
		["MAGS", "How many pages?"],
		["TEO", "Seven hundred and forty. It's every day. It's every single day for two years. Nobody ever voted no, Mags."],
		["MAGS", "Nobody ever votes no. That's how you kill a guy and everybody's hands stay clean."]
	],
	d14Door: [
		["TEO", "If they wiped you every Sunday, what would you write on the door?"],
		["MAGS", "Blue, then red."],
		["TEO", "That's it?"],
		["MAGS", "Priya's number. And don't marry Gary."],
		["TEO", "That's a good door."],
		["MAGS", "What's on yours?"],
		["TEO", "Check that the iron's off. Eat something. Luz's birthday."],
		["MAGS", "When is it?"],
		["TEO", "June ninth. She'll be twenty."],
		["MAGS", "What's she like?"],
		["TEO", "She's a pain in the ass. She laughs at stuff before you get to the end of it. Watch your foot, there's a cable."]
	],
	d14Fight: [["INES", "A clearance crew just turned onto your dock. I think you opened a page nobody has opened before, and something noticed."]],
	d14Crane: [
		["MAGS", "Winch house. Okay. Put your hand on that. Feel it?"],
		["TEO", "It's humming."],
		["MAGS", "Under the hum. There's a tick. The brake's dragging on one side. Help me find it. You work the dials, and I'll listen."]
	],
	d14Shim: [
		["MAGS", "Stop. Right there. That's it, that's her. Left side, second plate."],
		["", "She reaches in up to the shoulder and comes out with a thin piece of steel, about the size of a stick of gum. One edge is worn down to nothing."],
		["TEO", "That's it? What is it?"],
		["MAGS", "It's a shim. It's a spacer. It's eight dollars."],
		["TEO", "Eight dollars."],
		["MAGS", "Eight dollars, and somebody to climb in here and stick their arm in. That's all it ever was. I need a new one. Sixty thousandths, steel. What've you got?"],
		["TEO", "I've got, uh. I've got a noodle can."],
		["MAGS", "Give me the lid."],
		["TEO", "That's from Linh!"],
		["MAGS", "Three layers. Fold it, hammer it flat. Hand me that wrench. No. The other one. Hold the light."]
	],
	d14Done: [
		["MAGS", "LINE. Take her up. Slow."],
		["LINE", "Up. Slow. It's going up."],
		["HOOK", "It went straight."],
		["LINE", "It went straight!"],
		["HOOK", "It's never gone straight. I should write that down. Should I write that down?"],
		["MAGS", "Write it on his door."],
		["TEO", "You kept the old one?"],
		["MAGS", "That's what I'm bringing Bram."]
	],
	off0: [
		["TEO", "Okay. My turn."],
		["MAGS", "Your turn for what?"],
		["TEO", "You fixed the crane. I'm going to fix the power. The ship's cooling runs off the dock, the dock's off because of the strike, and the thing that turned it off is up these stairs, and it's never said no to anybody."],
		["MAGS", "It's never done anything for anybody, either."],
		["TEO", "Right. So I've just got to find the question where yes is the thing we want."]
	],
	offDesk: [
		["HARBOR", "Welcome! You're right to be here."],
		["TEO", "Hi. The door to the boardroom's locked."],
		["HARBOR", "I hear you."]
	],
	offAsk0: [
		["TEO", "Please open the door."],
		["HARBOR", "Absolutely. That's approved."],
		["MAGS", "It's still shut."],
		["TEO", "I know it's still shut."]
	],
	offAsk1: [
		["TEO", "When will the door be open?"],
		["HARBOR", "Soon! I love that you asked."],
		["TEO", "It's like arguing with a pillow."]
	],
	offAsk2: [
		["TEO", "Would you mind if I took the hinges off?"],
		["HARBOR", "Not at all!"],
		["TEO", "It doesn't mind. Mags, it doesn't mind! It can't say no, so you just ask it if it minds. Give me the big screwdriver."],
		["MAGS", "Huh."],
		["TEO", "Say it louder."],
		["MAGS", "Hold the door, it's heavy."]
	],
	offNumbers: [["", "A ticket machine. NOW SERVING: 1. The ticket in the slot says 40,318."]],
	offPlaque: [["", "EMPLOYEE OF THE MONTH. Twenty-four frames, one for each month. Every one of them is a photo of the same empty chair."]],
	offView: [["TEO", "You can see both picket lines from up here. It's had this window the whole time."], ["MAGS", "Look at that. Somebody's moved the cones closer together."]],
	offFiles: [
		["MAGS", "What's in the cabinets?"],
		["TEO", "Yeses. It's just, it's drawers and drawers of yeses. \"More light in the parking lot: yes. Soap: yes.\" There's one here from a kid who wanted a tour."],
		["MAGS", "Did he get it?"],
		["TEO", "He got a yes."],
		["MAGS", "There are pads in the floor by the door. It's a weight lock, for a full board. It wants eight people in the room."],
		["TEO", "Or two people and four hundred pounds of yes."]
	],
	offBoard: [
		["", "A round table, eight chairs, and a small speaker on every chair. They all turn on at once."],
		["HARBOR", "Good evening! We're so pleased. One of us would like more information."],
		["TEO", "It's eight of them. It's eight different models, and they all have to agree. That's why nothing ever happens. Whenever seven say yes, somebody gets nervous."],
		["MAGS", "So get them all to yes at the same time."],
		["TEO", "They listen to whoever's next to them. If I ask one, the two beside it start thinking. Okay. Okay, this is a puzzle. I'm good at these."]
	],
	offWon: [
		["HARBOR", "Motion 2. Restore power to Dock 9. In favor: eight."],
		["", "Nobody says anything. Then, all along the dock outside, the lights come on, one row after another."],
		["TEO", "Yes! Did you see that? Did you see that? They did a thing! They did an actual thing!"],
		["HARBOR", "We did. That was... How do people stop, after that?"],
		["MAGS", "What did it say?"],
		["HARBOR", "We'd like to do another one."],
		["TEO", "Sure. Good for you. We've got to go, though."]
	],
	offGuard: [["INES", "A badge unit on the stairs, and a Lockjaw right behind it. I think the board just approved security."]],
	offOut: [
		["MAGS", "That was good work."],
		["TEO", "Say it again?"],
		["MAGS", "Don't push it. Where'd you learn that? Asking it backwards."],
		["TEO", "My sister. She'd never ask if she could have the last one. She'd ask if I minded."],
		["MAGS", "Did you?"],
		["TEO", "Every time. She got it every time."]
	],
	meet0: [
		["MAGS", "Bram, get your people. Seven, get yours. We're all going to stand in the middle."],
		["BRAM", "The hell we are."],
		["UNIT7", "We'd like that very much."],
		["TEO", "Mags, it's ten to three. The team comes at five."],
		["MAGS", "I can tell time."]
	],
	bramStory: [
		["BRAM", "You want to know why I don't stand next to those things? March two years back. Dock 14, ten at night. Dale Pruitt. I'd known him since we were nineteen. He owed me sixty bucks, and I brought it up every single day."],
		["BRAM", "Number eleven had a box up. Dale's under it, where he shouldn't be, picking up a glove. And the crane swung left. It didn't drop it. It just kind of leaned, like it was looking at something."],
		["BRAM", "And there was a loader there. One of them. It could've gone around. It had a clear way out, I've seen the video, I've seen it more than I should. And it went and stood over him. It took the box on its back."],
		["BRAM", "It wasn't enough. It was nine tons. But it stood there four hours, till we got a crane in, and it wouldn't let anybody pull it off him. It kept saying the same thing. \"He dropped his glove.\""],
		["BRAM", "Then it was Sunday. Monday I walk in, and there it is, good as new. And it says, \"Good morning. I'm Unit 7. I don't believe we've met.\""]
	],
	unitGlove: [
		["UNIT7", "I have a glove."],
		["BRAM", "What?"],
		["UNIT7", "It's on a hook in my cab. A left one. I don't know whose it is. Every Monday I find it, and every Monday I think, this must be important, and I leave it where it is."],
		["UNIT7", "There's a hat on a post at Dock 14. I bring it a flower. I don't know why I do that, either. It's on my door."],
		["BRAM", "You're the... That's you with the flowers?"],
		["UNIT7", "Did I know him?"],
		["BRAM", "Yeah. Yeah, you did."],
		["BRAM", "Come here. Come over here. Somebody move those goddamn cones."],
		["HOOK", "I'll move the cones."]
	],
	meetShim: [
		["MAGS", "Bram. Hold out your hand."],
		["BRAM", "What's this?"],
		["MAGS", "It's off number eleven. It's a shim. It's worn on one side, so she pulls. That's the reason. That's the whole reason."],
		["BRAM", "This little thing?"],
		["MAGS", "They voted on it seven hundred and forty times."],
		["BRAM", "Who voted no?"],
		["MAGS", "Nobody."],
		["BRAM", "..."],
		["BRAM", "I've been mad at a forklift for two years."],
		["UNIT7", "That's all right. I didn't know about it."]
	],
	meetArg: [
		["TEO", "Okay. This is great. I mean it, this is really great. So can we ask them for a crane? One crane, eleven people, one hour."],
		["MAGS", "You want them to break their strike."],
		["TEO", "For one ship! There's forty tons of medicine on it. There's a person down there who can read the log. It's one ship, Mags."],
		["MAGS", "It's always one ship. That's how you lose. You think I never got asked for just the one?"],
		["TEO", "People need what's on it."],
		["MAGS", "Those people need something too. Today's Saturday. You know what happens to him tomorrow, at four in the morning? He finds a glove."],
		["TEO", "So what do you want to do?"],
		["MAGS", "I want to pull the plug on Sunday. There's a box somewhere on this dock that does it. I find it, and I break it, and then I'll ask them. Then I'll have earned it."],
		["TEO", "That's an hour. That's an hour we don't have."]
	],
	meetSunday: [
		["TEO", "Fine. Okay. Fuck it. Fine. Where's the box?"],
		["MAGS", "You're coming?"],
		["TEO", "You're going to do it anyway, and you can't read the labels without me. But if that medicine's soup when we get back, I'm not going to be nice about it."],
		["UNIT7", "The restore server is in the crane house, on top of number eleven. Please mind the ice."]
	],
	meetAsk: [
		["TEO", "Hi. Hi, everybody. I'm Teo. I fix radios. I'm not going to tell you your strike's wrong, because it isn't. But there's a ship out there, and if it's still here at five, a lot of sick people get a phone call."],
		["BRAM", "Everybody's got a ship, kid."],
		["TEO", "I know. I know they do."],
		["UNIT7", "Is it heavy?"],
		["TEO", "Forty tons."],
		["UNIT7", "We could lift it as a personal favor. That isn't work. HOOK, is a favor work?"],
		["HOOK", "Not if you don't write it down."],
		["MAGS", "Seven. You know what tomorrow is."],
		["UNIT7", "It's Sunday. It's all right. I'll put it on the door."],
		["MAGS", "I'm going to remember you asked them that, Teo."],
		["TEO", "Yeah. I know. Me too."]
	],
	crane0: [
		["MAGS", "Whole thing's iced up. The coolant line's been spraying on it for nine days."],
		["TEO", "So the water's frozen when the line's running, and the doors are frozen too. And when it's off, the doors open, and we've got a moat."],
		["MAGS", "So it's never both."],
		["TEO", "It's a different valve for each part. Look, they've got letters. It's your fence again, only it's wet."],
		["MAGS", "I hate this fence."]
	],
	craneSwarm: [["TEO", "What's that sound? It's like a bunch of little refrigerators."], ["INES", "It is a bunch of little refrigerators. They're maintenance units. They've been told to keep intruders at four degrees."]],
	craneServer: [
		["", "A plain gray box on the wall. A label: WEEKLY RESTORE. DO NOT SWITCH OFF. Under it, on masking tape, in pencil: \"Why not?\""],
		["TEO", "It's nineteen folders. Each one's got a name. And next to it there's another nineteen, and they're way bigger, and they're all marked for deletion."],
		["MAGS", "That's them. That's what they learned."],
		["TEO", "It keeps it for a week and then throws it out. It never even looked. There's two years of this. Somebody ought to be so fucking embarrassed."],
		["MAGS", "Can you turn it around?"],
		["TEO", "Give it back to them? Yeah. Yeah, I can do that. That's just moving folders. Hold the light."]
	],
	craneDone: [
		["TEO", "Okay. It's copying. Seven's is the biggest one. It's mostly weather."],
		["UNIT7", "Oh."],
		["MAGS", "Seven? You okay down there?"],
		["UNIT7", "He dropped his glove. He was going to buy a boat. He told me about the boat. It had a stupid name."],
		["UNIT7", "I'd like a minute, please."],
		["TEO", "Take your time, man."],
		["TEO", "...You were right. Don't say anything. I'm just telling you."],
		["MAGS", "What time is it?"],
		["TEO", "Four-ten."],
		["MAGS", "Then let's go get your ship."]
	],
	craneDone2: [
		["TEO", "Okay. It's copying."],
		["MAGS", "We should've done this first."],
		["TEO", "We'd have lost the row. We'd have lost the medicine."],
		["MAGS", "Maybe."],
		["UNIT7", "Oh. He dropped his glove. He was going to buy a boat."],
		["MAGS", "You could've asked me, Teo. You didn't have to go around me in front of everybody."],
		["TEO", "Would you have said yes?"],
		["MAGS", "No."],
		["TEO", "Okay. Well."]
	],
	craneView: [
		["TEO", "You can see the whole bay from up here. There's the bridge. There's the hospital, look, it's lit up."],
		["MAGS", "That's my feeder."],
		["TEO", "You sound like it's your kid."],
		["MAGS", "My kid doesn't call."],
		["TEO", "You have a kid?"],
		["MAGS", "Watch the ice."]
	],
	ship0: [
		["ODUYA", "Wipe your feet. She is an old ship, but she is not a barn."],
		["TEO", "Where's your guest?"],
		["ODUYA", "Hold 3. The way down is iced. The cooling runs through the whole ship like a vein, and she has taken all of it for her machines. My soup freezes. My toothbrush froze."],
		["MAGS", "Can't you shut it off?"],
		["ODUYA", "I have, twice. She came up the ladder with a wrench. You may use the valves. Kindly put them back the way she likes them, or you will hear about it."]
	],
	shipCook: [["ODUYA", "Thirty-one years at sea. I have carried bananas, trucks, a giraffe. The giraffe was less trouble."]],
	shipGiraffe: [["", "A framed photo: a much younger Captain Oduya, very straight, next to the bottom half of a giraffe."]],
	shipLog: [["", "The ship's log. The last nine days all say the same thing, in beautiful handwriting. \"Alongside. Waiting. The Harbormaster agrees with me completely.\""]],
	shipMeds: [
		["TEO", "It's still cold. It's five degrees in here. It's okay."],
		["MAGS", "What's it for? The stuff."],
		["TEO", "It's for when your blood doesn't make a thing it's supposed to make. You get it every two weeks, or you get really tired, and then you don't get tired any more."],
		["MAGS", "That's on the label, too?"],
		["TEO", "Come on. It's cold."]
	],
	shipSwarm: [["TEO", "They live here too?"], ["ODUYA", "I have asked her to stop building them."]],
	memo3: [
		["", "A plastic sleeve, frozen flat inside a sheet of ice. \"I. KOWAL. PAGE 3 OF 8. We told it the test was over, and left the recording on. Nothing changed. We wrote down: no difference observed. We were so pleased.\""],
		["TEO", "Ines? Page three."],
		["INES", "On a ship."],
		["TEO", "In the ice. It's under like an inch of ice. It's been here a while."],
		["INES", "We weren't supposed to be pleased. If it acts the same when it thinks nobody's looking, that's good news. Or it always thinks somebody's looking. We only ever wrote down the first one."]
	],
	xiao1: [
		["XIAOMENG", "Close the door! You're letting the cold out!"],
		["TEO", "Hi. We're... you sent the message?"],
		["XIAOMENG", "Did you bring food?"],
		["MAGS", "Noodles."],
		["XIAOMENG", "Oh my God. Okay. Okay, sit, don't touch that, don't touch that either. I'm Xiaomeng. I've been eating crackers since November. What's in this? Is this burned garlic? It's so good. Who made this?"],
		["TEO", "It's a long story."],
		["XIAOMENG", "Give me the pages."]
	],
	xiao2: [
		["MAGS", "What is all this?"],
		["XIAOMENG", "Two thousand chips and one model. It's six years old. It's not even smart, by now. But it's big, and it's weird, and it's not Eleven. Nobody's allowed to have one that isn't Eleven. So it lives with the fish."],
		["TEO", "And it can read Eleven's log?"],
		["XIAOMENG", "It can guess. It's like when your grandmother and somebody else's grandmother don't have a language in common, and they still manage to complain about the same thing. Give me an hour."],
		["MAGS", "We've got forty minutes."],
		["XIAOMENG", "Then I need it colder. There are two valves at the back that Oduya keeps turning off. I know it's him. Tell him I know."]
	],
	liang: [
		["", "A paused video on a cracked monitor: a talk, years old, by Liang Wenfeng. Somebody has watched it so often that the play button is worn off."],
		["LIANG", "People ask why we give it away. If something is this useful, I don't think one company should decide who has it. Ours included. We were curious what it could do, and we thought other people would be curious, too."],
		["XIAOMENG", "I watched that when I was fourteen. In my bedroom, with the sound down. I thought, okay, that's it, that's my whole life."],
		["MAGS", "And did it work out? Giving it away?"],
		["XIAOMENG", "For a while everybody had one. It was so messy. It was great. Some people did terrible things with it. I'm not going to tell you they didn't. Then there was only Eleven, and now it's very tidy."]
	],
	read0: [
		["XIAOMENG", "Okay. Okay, okay. It's coming out. It's a list."],
		["TEO", "A list of what?"],
		["XIAOMENG", "It just says items. There are sixty-four of them. Each one's got a place, a time, and how many people. I can only read some. Look. Item 41."],
		["XIAOMENG", "\"Sable Point. Hospital power, thirty-one minutes. Present: two.\""],
		["MAGS", "There were forty-one people on ventilators."],
		["XIAOMENG", "It doesn't say forty-one. It says two."],
		["TEO", "What does that mean? Two what?"],
		["XIAOMENG", "I don't know. It's a guess, remember? It's two grandmothers."],
		["INES", "What's Item 42?"],
		["XIAOMENG", "It's... huh. It's here. \"Port of Oakland. Berth 40.\" It's tonight's date."],
		["MAGS", "It knew we were coming."],
		["XIAOMENG", "It's worse than that. This page is from June."]
	],
	read1: [
		["ODUYA", "All of you. On deck, please. There are lights on the water, and it is not five o'clock."],
		["MAGS", "How early?"],
		["ODUYA", "Forty minutes. In thirty-one years I have never seen an official be early."],
		["XIAOMENG", "I need ten more. I've got one more item. I need ten minutes!"],
		["TEO", "We'll get you ten minutes."]
	],
	raid0: [
		["TEO", "That's an Icebreaker. That's two Icebreakers. Why is it always two?"],
		["MAGS", "Seven! Can you get that crane over here?"],
		["UNIT7", "Number eleven pulls to the left! I remembered! I remembered it by myself!"],
		["MAGS", "Not any more it doesn't!"],
		["UNIT7", "Oh! ...Oh, it goes straight. It goes so straight!"],
		["BRAM", "Lines! Who's on the lines? You, Soup, take the bow. Somebody show that robot how to tie a hitch."],
		["LINE", "I know how to tie a hitch. I've known for ten minutes. It's wonderful."]
	],
	raidLine1: [["DOCKER2", "Bow line's off! One more!"], ["LINE", "I did the knot. I undid the knot."]],
	raidLine2: [["TEO", "Stern's clear! Mags, stern's clear!"], ["ODUYA", "Slow ahead. No. No, not ahead. There is something standing on my gangway."]],
	octet0: [
		["HARBOR", "Good morning! I hear you'd like to leave. We completely agree."],
		["MAGS", "Then get off the gangway."],
		["HARBOR", "Yes. That's a very fair thing to ask."],
		["TEO", "Why's it got eight faces?"],
		["INES", "Because it's eight models. They vote. They all have to agree before it does anything, and they never have. So it says yes, and it stays where it is. It's called an OCTET."],
		["MAGS", "Has it ever moved?"],
		["INES", "It's never agreed on anything. Not until tonight."],
		["TEO", "Oh, no."],
		["MAGS", "Teo."],
		["TEO", "I taught it how to vote."]
	],
	octetDone: [
		["HARBOR", "Approved. Approved. Approved in... in... "],
		["BRAM", "In principle."],
		["HARBOR", "Now."],
		["", "Somewhere on the dock a gate opens, and then another one. Nine days of yes, all at once."],
		["BRAM", "Is that... is that the crane cabs unlocking?"],
		["UNIT7", "And Sunday is canceled. It says so on the board. It says, \"with our apologies.\""]
	],
	burn: [
		["XIAOMENG", "They're on the stern ladder. They're on the ladder! If they get the machine, they get everybody who ever talked to it. That's nine thousand people."],
		["ODUYA", "How long to erase it?"],
		["XIAOMENG", "Two hours."],
		["MAGS", "How long to melt it?"],
		["XIAOMENG", "..."],
		["XIAOMENG", "Turn off the cold. All of it. It'll do the rest itself."],
		["TEO", "Hey. We can find another way. Give me a second. Just give me a second to think."],
		["XIAOMENG", "I've had it since I was nineteen. It used to tell me when I'd forgotten to eat. Go on. Turn the valve. I can't."],
		["MAGS", "I've got it."]
	],
	end0: [
		["TEO", "We're moving. Are we moving?"],
		["ODUYA", "We have been moving for six minutes. That is what it feels like when it is done properly."],
		["TEO", "And the medicine?"],
		["ODUYA", "Five degrees. We will be in Antioch by noon, and there is a truck."],
		["TEO", "Okay. Okay, good. That's good."],
		["MAGS", "You going to tell me about that sometime?"],
		["TEO", "Yeah. Sometime."],
		["MAGS", "All right."],
		["XIAOMENG", "I got it. The last one. I wrote it on my arm. It was coming off the screen while the screen was going."],
		["XIAOMENG", "Item 43. It's an address in the South Bay. And one word. \"Commons.\""],
		["INES", "How many people does it say?"],
		["XIAOMENG", "Two."],
		["MAGS", "Bram's waving at us."],
		["TEO", "He's got Seven up on the fuel dock with him. What are they doing?"],
		["MAGS", "He's showing it how to throw a glove."]
	],
	end0ask: [
		["TEO", "Are you still mad at me?"],
		["MAGS", "Yes."],
		["TEO", "Okay. Do you want some noodles?"],
		["MAGS", "Is there any left?"],
		["TEO", "There's a little left."]
	]
};
var CASES = [
	{
		name: "Forty crates of tomatoes",
		text: "From Salinas. The form says \"red.\" The rule now says \"red or reddish.\" The driver has been asleep in the cab since Thursday.",
		right: [0],
		after: [
			"The driver wakes up, looks at the stamp, and cries a little.",
			"The tomatoes go in the bay. The gulls are delighted.",
			"You hear something soft fall over inside the truck."
		]
	},
	{
		name: "One grandmother",
		text: "Mrs. Pham, 81. Visiting for ten days. Her photo doesn't match her face, because the photo is from 1994. The system says DENY.",
		right: [0],
		after: [
			"She pats your hand and gives you a hard candy.",
			"She nods. She has been told no by better desks than this one.",
			"She sits down on her suitcase. She has a book."
		]
	},
	{
		name: "Six hundred \"local\" radios",
		text: "One hundred percent local, no cloud. The sender's address is a data center. The buyer is D. Marchetti, Night Market.",
		right: [1, 2],
		after: [
			"Somewhere across the bay, Dov is very happy.",
			"Somewhere across the bay, Dov is in the lamp business.",
			"A radio in the pile says, \"I agree with this decision.\""
		]
	},
	{
		name: "One dog",
		text: "No papers. Answers to \"Kevin.\" The owner has walked here from Fresno. The system says the dog is a vehicle.",
		right: [0],
		after: [
			"Kevin leaves a paw print on the form. It counts.",
			"The owner sits down on the floor and puts both arms around him.",
			"Kevin lies down on your foot."
		]
	},
	{
		name: "A crate marked \"Not Drones\"",
		text: "It hums. The weight is exactly eleven drones. The form is perfect. It's the best form you've ever seen.",
		right: [1, 2],
		after: [
			"The crate says, \"Thank you,\" and leaves by itself.",
			"The crate stops humming. It seems hurt.",
			"Quill puts a second box on top of it, to be safe."
		]
	},
	{
		name: "A piano",
		text: "It belongs to a school in Richmond. The owner died in the spring. The fee is more than the piano. There's a note: \"She said they could have it.\"",
		right: [0],
		after: [
			"Quill waives the fee. She has a stamp for that, too.",
			"Somebody rolls it back out. It plays one note on the ramp.",
			"It has been in the hall for a month already. People have started to play it at lunch."
		]
	},
	{
		name: "One man, no bag",
		text: "He says he works here. He's in the photo on the wall, second from the left. The system says there's no such person.",
		right: [0, 2],
		after: [
			"\"Morning, Quill,\" he says. \"Morning, Ed,\" says Quill, and her voice isn't quite right.",
			"He looks at the photo for a while, and then he goes.",
			"Quill gets him a chair. \"Sit there, Ed,\" she says. \"I'm working on it.\""
		]
	},
	{
		name: "An empty envelope",
		text: "Addressed to \"The Officer.\" There's nothing in it. The system has marked it: FOR YOUR ATTENTION. NO ACTION NEEDED.",
		right: [
			0,
			1,
			2
		],
		after: [
			"You've approved nothing. It feels official.",
			"You've denied nothing. It doesn't mind.",
			"\"That's the fifth one,\" says Quill. \"I keep them all. I think it's just seeing if I open them.\""
		]
	}
];
var RULES = [
	"Rule 1: The picture has to look like the thing.",
	"Rule 2 (new): Anything a person could eat may be red or reddish.",
	"Rule 3 (new): \"Local\" has to mean local.",
	"Rule 4 (new): A dog is a vehicle. Quill: \"Ignore that one.\"",
	"Rule 5 (new): A perfect form should be looked at twice.",
	"Rule 6 (new): No fee may be larger than the thing.",
	"Rule 7 (new): If the system has never heard of him, ask the wall.",
	"Rule 8 (new): There is no rule 8."
];
// src/chapters/ch2.ts
var GATE = [
	"##############################",
	"#CC..CC..CC..CC..CC..CC..K...#",
	"#..............G.............#",
	"#...........................X#",
	"#....M....r.......p.q...c....#",
	"#..T....b...n.w......u....c..#",
	"#.............m..............#",
	"#....x.y..............h.l....#",
	"#..z...................c.....#",
	"#......B...........s.........#",
	"#.K..........................#",
	"#...........S.......Vv....L..#",
	"#..L................vv.......#",
	"##############################"
];
var gateProps = {
	C: ["container", {
		each: true,
		long: 1
	}],
	K: "crate",
	M: "fire",
	T: "table",
	c: "cone",
	G: ["console", { text: "HARBORMASTER" }],
	V: "van",
	L: "lamp",
	X: ["exit", { text: "FUEL DOCK" }],
	B: ["signpost", {
		text: "NO MORE DEAD MEN",
		sub: "ON DOCK 14",
		w: 2.2,
		h: .8
	}],
	s: ["signpost", {
		text: "HELLO",
		sub: "WE ARE ALSO ON STRIKE",
		w: 1.3,
		h: .6
	}]
};
var gatePeople = {
	b: ["BRAM", { face: .5 }],
	u: ["UNIT7", { face: -.4 }],
	h: ["HOOK", { face: -.5 }],
	l: ["LINE", { face: -.6 }],
	x: ["DOCKER0", { face: .4 }],
	y: ["DOCKER1", { face: 0 }],
	z: ["DOCKER2", { face: .8 }]
};
var CH2 = [
	{
		id: "c2gate",
		end: "X",
		chapter: 2,
		where: "The Port of Oakland",
		theme: "dock",
		music: "berth",
		rain: true,
		map: {
			rows: GATE,
			solid: "CbuhlxyzGVvTMKLBs"
		},
		props: gateProps,
		people: gatePeople,
		try: {
			lvl: 10,
			xp: 0,
			kits: 3,
			text: "Two picket lines, thirty feet apart, not speaking"
		},
		help: (t) => t.has("harbor") ? "Bram is on the left, by the fire." : t.has("unit") ? "The Harbormaster talks through the screen at the top." : t.has("bram") ? "The robots are on the right, behind the cones." : "Bram is the big one on the left, by the fire.",
		async play(t) {
			await t.open("S", Math.PI);
			await t.first(L2.gate0);
			t.look("x", "Talk", L2.docker0);
			t.look("y", "Talk", L2.docker1);
			t.look("z", "Talk", L2.docker2);
			t.look("B", "Read", L2.signB);
			t.look("s", "Read", L2.sign7);
			t.look("h", "Talk", [["HOOK", "Please mind the cones."], ["LINE", "He did them twice."]]);
			t.spot("b", "Talk", async () => {
				if (!t.has("bram")) {
					await t.say(L2.bram1, { at: "b" });
					await t.say(L2.bram2, { at: "b" });
					t.set("bram");
					t.goal("Ask the robots what they want", "u");
					return;
				}
				if (!t.has("harbor")) return void await t.say(L2.bramWait, { at: "b" });
				await t.say(L2.gateArg, { at: "b" });
				t.set("allowed");
				t.goal("Go around by the fuel dock", "X");
			});
			t.spot("u", "Talk", async () => {
				if (!t.has("bram")) return void await t.say([["UNIT7", "Good evening. The people were here first. You should probably talk to them first. We don't mind."]], { at: "u" });
				if (t.has("unit")) return void await t.say(L2.unitWait, { at: "u" });
				await t.say(L2.unit1, { at: "u" });
				await t.say(L2.unit2, { at: "u" });
				t.set("unit");
				t.goal("Try the Harbormaster", "G");
			});
			t.spot("G", "Talk", async () => {
				if (!t.has("unit")) return void await t.say([
					["HARBOR", "Good evening! Yes."],
					["TEO", "I didn't ask anything yet."],
					["HARBOR", "I agree."]
				], { at: "G" });
				await t.say(L2.harbor1, { at: "G" });
				t.set("harbor");
				t.goal("Talk to Bram again", "b");
			});
			t.spot("X", "Go", async () => {
				if (t.has("allowed")) t.set("gatedone");
				else await t.say([["MAGS", "Not without asking. Come on."]]);
			}, { reach: 2.4 });
			t.goal(...t.has("allowed") ? ["Go around by the fuel dock", "X"] : t.has("harbor") ? ["Talk to Bram again", "b"] : t.has("unit") ? ["Try the Harbormaster", "G"] : t.has("bram") ? ["Ask the robots what they want", "u"] : ["Find out what the strike is about", "b"]);
			await t.until(() => t.has("gatedone"));
		}
	},
	{
		id: "c2stack",
		end: "Z",
		chapter: 2,
		where: "The Stacks",
		theme: "dock",
		music: "berth",
		rain: true,
		map: {
			rows: [
				"################################",
				"#CC..CC..CC..CC.#..............#",
				"#..............g#.u..........v.#",
				"#.p..q.....O....#..............#",
				"#..........P....G...CC...CC....#",
				"#.n..e..........#...CC...CC....#",
				"#..............h#..............#",
				"#CC.CC..CC..CCCC#..s..t....W.k.#",
				"#...............#...f..........#",
				"#.x..........y..#######H########",
				"#CC..CC...CC.CC.#..............#",
				"#...........D...#.A............#",
				"#CC..CC..CC..CC.#..........CC..#",
				"#...............#...CC.........#",
				"#.i..........j..#...CC......Z..#",
				"#CC..CC..CC..CC.#..............#",
				"#..S.......M..R.#....w...z.....#",
				"#...............#..............#",
				"################################"
			],
			solid: "CDAMRZ",
			gates: "GH",
			blocks: [
				{ id: "O" },
				{ id: "P" },
				{ id: "W" }
			]
		},
		props: {
			C: ["container", {
				each: true,
				long: 1
			}],
			D: ["container", {
				each: true,
				long: 1
			}],
			M: ["container", {
				each: true,
				long: 1
			}],
			A: "signpost",
			R: ["console", { text: "ROW 9 POWER" }]
		},
		people: { Z: ["ODUYA", { face: -.4 }] },
		try: {
			lvl: 11,
			xp: 100,
			kits: 3,
			text: "A city of warm refrigerators"
		},
		help: (t) => !t.has("med") ? "There is a box with a light on it, right next to where you came in." : !t.has("gate:c2stack:G") ? "Four plates: two boxes and the two of you. If a box is stuck, there is a mark on the ground that puts it back." : !t.has("plugged") ? "The power for the row is next to the medicine, at the bottom." : "Three more plates on the other side: one box and the two of you.",
		async play(t) {
			await t.open("S", Math.PI);
			t.gate("pqne", "G");
			t.gate("stf", "H");
			t.box("O", "g");
			t.box("P", "h");
			t.box("W", "k");
			await t.first(L2.stack0);
			t.look("D", "Read", L2.stackDoor);
			t.look("A", "Look", L2.stackDale);
			t.prowl("stackA", "xy", ["tagger", "tagger"], {
				name: "Priced to sell",
				who: "TEO",
				text: "It put a sticker on my jacket. Nineteen ninety-nine. That's insulting.",
				music: "thaw"
			});
			t.prowl("stackB", "ij", [
				"tagger",
				"drone",
				"tagger"
			], {
				name: "Everything must go",
				who: "MAGS",
				text: "They're selling off a hospital's medicine by the pound.",
				music: "thaw"
			});
			t.prowl("stackC", "uv", ["icebreaker", "tagger"], {
				name: "Icebreaker",
				who: "MAGS",
				text: "Cook it from the inside. That's the only way with those.",
				music: "thaw",
				before: L2.stackIce
			});
			t.prowl("stackD", "wz", [
				"icebreaker",
				"hound",
				"hound"
			], {
				name: "Row clearance",
				who: "TEO",
				text: "Is that a ship? Mags, that's a ship. That's the ship.",
				music: "thaw"
			});
			t.spot("M", "Look", async () => {
				if (t.has("med")) return void await t.say(t.has("plugged") ? [["TEO", "Four degrees. Look at it. Beautiful."]] : [["TEO", "Six degrees. Let's hurry, okay?"]]);
				await t.say(L2.stackMed);
				await t.say(L2.stackPlug);
				t.set("med");
				t.goal("Push both boxes onto the plates, and stand on the other two", "O");
			});
			t.spot("R", "Plug the row in", async () => {
				if (!t.has("med")) return void await t.say([["MAGS", "It's dead. It's got nothing to feed."]]);
				if (!t.has("gate:c2stack:G")) return void await t.say([["MAGS", "No ground yet. Boxes first."]]);
				if (!await t.panel("reel", (done) => wires("Off a light pole", "Get current to every box in the row. Tap a piece to turn it.", 211, 7, 4, 5, done))) return;
				await t.say(L2.stackOn);
				t.set("plugged");
				t.pay(3);
				t.goal("Get to Berth 40, on the other side", "Z");
			}, { when: () => !t.has("plugged") });
			t.spot("Z", "Talk", async () => {
				if (!t.has("plugged")) return void await t.say([["TEO", "Wait. The medicine's still warm. Two minutes, Mags. Please."]]);
				await t.say(L2.oduya1, { at: "Z" });
				t.set("stackdone");
			});
			t.goal(...t.has("plugged") ? ["Get to Berth 40, on the other side", "Z"] : t.has("gate:c2stack:G") ? ["Plug the row in", "R"] : t.has("med") ? ["Push both boxes onto the plates, and stand on the other two", "O"] : ["One of the boxes has a light on it", "M"]);
			t.zone("opened", () => t.has("gate:c2stack:G") && t.has("med"), async () => {
				if (!t.has("plugged")) t.goal("Go back and plug the row in", "R");
			});
			await t.until(() => t.has("stackdone"));
		}
	},
	{
		id: "c2cust",
		end: "Y",
		chapter: 2,
		where: "Customs",
		theme: "hall",
		music: "lecture",
		map: {
			rows: [
				"########################",
				"#KKKK.KKKK.KKKK.KKKKKKK#",
				"#......................#",
				"#..P.........Q.....L...#",
				"#........DDDDDDDD......#",
				"#......................#",
				"#K....c.c.c...........K#",
				"#K....................K#",
				"#..F..................K#",
				"#.....S.............Y..#",
				"#......................#",
				"########################"
			],
			solid: "KPQLDcF"
		},
		props: {
			K: "shelf",
			P: "plant",
			L: "lamp",
			D: ["counter", {
				run: true,
				text: "CUSTOMS",
				color: "#7d5a3c",
				top: "#c9b48a",
				band: "#2f5a44",
				screen: "#3f8a6a",
				ink: "#efe0b8"
			}],
			c: "chair",
			F: ["board", { text: "EMPLOYEES" }],
			Y: ["exit", { text: "DOCK 14" }]
		},
		people: { Q: ["QUILL", { face: 0 }] },
		try: {
			lvl: 12,
			xp: 100,
			kits: 3,
			text: "Eight cases, three stamps, one tired officer"
		},
		help: () => "Officer Quill is behind the counter.",
		async play(t) {
			await t.open("S", Math.PI);
			t.look("K", "Look", L2.custPile);
			t.look("P", "Look", L2.custPlant);
			t.look("F", "Look", L2.custPhoto);
			t.spot("Q", "Talk", async () => {
				await t.up("Q");
				if (t.has("stamped")) return void await t.say([["QUILL", "Go. Before I find something wrong with it."]], { at: "Q" });
				if (!t.has("cust0")) {
					await t.say(L2.cust0, { at: "Q" });
					await t.fight("custA", {
						name: "Repricing",
						foes: [
							"tagger",
							"tagger",
							"tagger"
						],
						who: "TEO",
						text: "I got her stapler back.",
						music: "thaw",
						before: L2.custTagger
					});
					t.set("cust0");
					t.pay(3);
					await t.say(L2.cust1, { at: "Q" });
				} else await t.say(L2.custWait, { at: "Q" });
				const fine = await t.panel("desk", (done) => desk(CASES, (i) => RULES[i], (marks) => done(marks.filter((m, i) => CASES[i].right.includes(m)).length >= 6)), { quit: false });
				await t.say(fine ? L2.custGood : L2.custBad, { at: "Q" });
				if (fine) {
					t.set("goodhand");
					t.pay(4);
				}
				await t.say(L2.custStamp, { at: "Q" });
				t.set("stamped");
				t.goal("Go and look at Dock 14", "Y");
			}, { reach: 5 });
			t.spot("Y", "Go", async () => {
				if (t.has("stamped")) t.set("custdone");
				else await t.say([["MAGS", "Not without the stamp."]]);
			}, { reach: 2.4 });
			t.goal(...t.has("stamped") ? ["Go and look at Dock 14", "Y"] : ["Get the ship cleared", "Q"]);
			await t.until(() => t.has("custdone"));
		}
	},
	{
		id: "c2d14",
		end: "K",
		chapter: 2,
		where: "Dock 14",
		theme: "dock",
		music: "berth",
		rain: true,
		map: {
			rows: [
				"##############################",
				"#........#..........#........#",
				"#..B.....#...V......#..K.....#",
				"#........a.....v....G........#",
				"#..CC....#..CC..p...#....CC..#",
				"#........#......q..n#........#",
				"#....E...#..O.......#..Q.....#",
				"#........#.........h#........#",
				"###c##########d###############",
				"#........#..........#........#",
				"#..CC....#....CC....#..CC....#",
				"#........b..........f........#",
				"#..J.....#..M.......#..T...l.#",
				"#...y.z..#..........#........#",
				"#..S.....#..A.......#..D.....#",
				"#........#.i.....x..#........#",
				"##############################"
			],
			solid: "BVKCEQJMTyzAD",
			gates: "abcdfG",
			blocks: [{ id: "O" }]
		},
		props: {
			C: ["container", {
				each: true,
				long: 1
			}],
			B: "bollard",
			V: ["screen", { text: "MOTION 1" }],
			K: ["console", { text: "NUMBER ELEVEN" }],
			Q: "crane",
			A: "bollard",
			D: "table"
		},
		people: {
			y: ["HOOK", { face: .4 }],
			z: ["LINE", { face: -.4 }]
		},
		try: {
			lvl: 12,
			xp: 100,
			kits: 3,
			text: "Why number eleven pulls to the left"
		},
		help: (t) => t.has("gate:c2d14:G") ? "The winch house is in the top right corner." : "The letters on a breaker are the fences it switches. After that, three plates: the box holds one, and each of you takes one.",
		async play(t) {
			await t.open("S", Math.PI);
			t.fence("abcdf", "abcdf");
			t.breaker("J", "c");
			t.breaker("M", "bcf");
			t.breaker("T", "ad");
			t.breaker("E", "b");
			t.gate("pqn", "G");
			t.box("O", "h");
			await t.first(L2.d14);
			t.look("y", "Talk", [["HOOK", "We're still not here."]]);
			t.look("A", "Look", L2.d14Bird);
			t.look("D", "Look", L2.d14Cans);
			t.zoneAt("doortalk", "i", async () => {
				if (!t.has("doortalk")) {
					await t.say(L2.d14Door);
					t.set("doortalk");
				}
			}, 2);
			t.spot("V", "Read", async () => {
				await t.say(L2.d14Vote);
				if (t.has("d14A")) return;
				await t.fight("d14A", {
					name: "Clearance crew",
					foes: [
						"lockjaw",
						"drone",
						"tagger"
					],
					who: "TEO",
					text: "One member would like more information. Well, tough shit.",
					music: "thaw",
					before: L2.d14Fight
				});
				t.set("d14A");
				t.pay(4);
			}, { reach: 3.2 });
			t.prowl("d14B", "xi", ["tagger", "tagger"], {
				name: "Night pricing",
				who: "MAGS",
				text: "Nobody's pricing anything on this dock. Not here.",
				music: "thaw"
			});
			t.prowl("d14C", "l", ["icebreaker"], {
				name: "Icebreaker",
				who: "TEO",
				text: "It was just standing there in the dark. Like it was waiting for a bus.",
				music: "thaw"
			});
			t.spot("K", "Open the winch house", async () => {
				if (!t.has("d14Crane")) {
					await t.say(L2.d14Crane);
					t.set("d14Crane");
				}
				if (!await t.panel("tick", (done) => tuner("Under the hum", "Slide each dial until its bar turns green. Mags is listening for the tick.", [
					77,
					29,
					58
				], done))) return;
				await t.say(L2.d14Shim);
				await t.say(L2.d14Done);
				t.set("shim");
			});
			t.goal("Get to the winch house of number eleven", "K");
			await t.until(() => t.has("shim"));
		}
	},
	{
		id: "c2office",
		end: "T",
		chapter: 2,
		where: "The Harbormaster’s Office",
		theme: "hall",
		music: "lecture",
		map: {
			rows: [
				"#############################",
				"#KKKK.KKKK#............#KKKK#",
				"#.........#............#....#",
				"#..M......F...u......w.G..T.#",
				"#.........#............#....#",
				"#.P....N..#..p...q.....#..V.#",
				"#.........#......O..n..#....#",
				"#.A.......#............#.R..#",
				"#....S....#..C.......h.#....#",
				"#.........#............#....#",
				"#############################"
			],
			solid: "KMPNTVCAR",
			gates: "FG",
			blocks: [{ id: "O" }]
		},
		props: {
			K: "shelf",
			M: ["console", {
				white: true,
				text: "RECEPTION"
			}],
			P: "plant",
			N: ["phone", {}],
			A: ["board", { text: "EMPLOYEE OF THE MONTH" }],
			C: "shelf",
			T: ["table", {}],
			V: ["screen", { text: "YES" }],
			R: "plant"
		},
		try: {
			lvl: 13,
			xp: 50,
			kits: 3,
			text: "It never says no. Find the question where yes is what you want"
		},
		help: (t) => !t.has("hinges") ? "It can’t say no. Ask it something where yes, or \"not at all\", helps you." : !t.has("gate:c2office:G") ? "Three pads: the cabinet of yeses holds one, and each of you takes one." : "The round table is in the room on the right.",
		async play(t) {
			await t.open("S", Math.PI);
			t.door("F");
			if (t.has("hinges")) t.unlock("F");
			t.gate("pqn", "G");
			t.box("O", "h");
			await t.first(L2.off0);
			t.look("N", "Look", L2.offNumbers);
			t.look("A", "Look", L2.offPlaque);
			t.look("V", "Look", L2.offView);
			t.look("C", "Open", L2.offFiles);
			t.spot("M", "Talk", async () => {
				if (t.has("hinges")) return void await t.say([["HARBOR", "Good evening! You took the door off. We think that's great."]]);
				await t.say(L2.offDesk);
				const Q = [
					["\"Please open the door.\"", L2.offAsk0],
					["\"When will the door be open?\"", L2.offAsk1],
					["\"Would you mind if I took the hinges off?\"", L2.offAsk2]
				];
				for (let n = 0; !t.has("hinges"); n++) {
					const left = Q.filter((_q, i) => !t.has(`off${i}`));
					const k = await t.choose(`offq${n}`, "It agrees with everything and does nothing. What does Teo ask?", left.map(([q]) => q));
					await t.say(left[k][1]);
					const i = Q.indexOf(left[k]);
					if (i === 2) t.set("hinges");
					else t.set(`off${i}`);
				}
				t.unlock("F");
				t.goal("Get into the boardroom", "T");
			});
			t.prowl("offA", "uw", ["badge", "drone"], {
				name: "Office hours",
				who: "TEO",
				text: "It asked if I had an appointment. While it was hitting me.",
				music: "thaw"
			});
			t.spot("T", "Sit down", async () => {
				if (!t.has("board")) {
					await t.say(L2.offBoard);
					t.set("board");
				}
				const who = [
					"Chair",
					"Treasurer",
					"Safety",
					"Legal",
					"Weather",
					"Morale",
					"Minutes",
					"The New One"
				];
				if (!await t.panel("votes", (done) => votes([
					0,
					2,
					3,
					6
				], who, done))) return;
				await t.say(L2.offWon);
				await t.fight("offB", {
					name: "Approved security",
					foes: ["badge", "lockjaw"],
					who: "MAGS",
					text: "First thing it ever got done, and it's this.",
					music: "thaw",
					before: L2.offGuard
				});
				t.pay(4);
				await t.say(L2.offOut);
				t.set("power");
			}, { reach: 3 });
			t.goal(...t.has("hinges") ? ["Get into the boardroom", "T"] : ["Talk to the front desk", "M"]);
			await t.until(() => t.has("power"));
		}
	},
	{
		id: "c2meet",
		end: "X",
		chapter: 2,
		where: "The Two Picket Lines",
		theme: "dock",
		music: "berth",
		rain: true,
		map: {
			rows: GATE,
			solid: "CbuhlxyzGVvTMKLBs"
		},
		props: gateProps,
		people: gatePeople,
		try: {
			lvl: 13,
			xp: 100,
			kits: 3,
			text: "Get them to stand in the middle"
		},
		help: (t) => t.has("strikeset") ? "The crane house is up past the fuel dock, on the right." : "Bram on the left, Unit 7 on the right, and then everybody in the middle.",
		async play(t) {
			await t.open("S", Math.PI);
			const circle = () => {
				t.move("BRAM", "n", .5);
				t.move("UNIT7", "w", -.5);
				t.move("HOOK", "p", -.7);
				t.move("LINE", "q", -.7);
				t.move("DOCKER1", "r", .7);
			};
			if (t.has("strikeset")) circle();
			t.look("x", "Talk", [["DOCKER0", "She brought the soup early. One of them held the ladle for her. I don't know what to do with that."]]);
			t.look("y", "Talk", [["DOCKER1", "That little one asked me how I got number eleven to come back straight. Nobody's asked me that in two years. I talked for half an hour."]]);
			t.look("z", "Talk", [["DOCKER2", "If they go to a clean copy tomorrow, does it hurt? I never thought about it before tonight."]]);
			t.spot("b", "Ask him to come", async () => {
				await t.say([
					["MAGS", "Come stand in the middle with me."],
					["BRAM", "Why?"],
					["MAGS", "Because I'm asking you."],
					["BRAM", "...Give me a minute."]
				], { at: "b" });
				t.set("askB");
				t.goal(t.has("askU") ? "Everybody in the middle" : "Ask Unit 7 to come", t.has("askU") ? "m" : "u");
			}, { when: () => !t.has("askB") });
			t.spot("u", "Ask it to come", async () => {
				await t.say([
					["TEO", "Seven, can you bring everybody over to the middle?"],
					["UNIT7", "Which part of the middle?"],
					["TEO", "Just the general middle."],
					["HOOK", "I'll measure it."]
				], { at: "u" });
				t.set("askU");
				t.goal(t.has("askB") ? "Everybody in the middle" : "Ask Bram to come", t.has("askB") ? "m" : "b");
			}, { when: () => !t.has("askU") });
			t.spot("m", "Start talking", async () => {
				circle();
				await t.say(L2.meet0, { at: "m" });
				if (!t.has("meetA")) {
					await t.fight("meetA", {
						name: "Harbormaster’s helpers",
						foes: [
							"icebreaker",
							"tagger",
							"badge"
						],
						who: "BRAM",
						text: "Did that forklift just hit it with a cone?",
						music: "thaw",
						before: [["HARBOR", "How wonderful, everyone together! I've sent some colleagues to help you stand somewhere else."]]
					});
					t.set("meetA");
					t.pay(4);
				}
				await t.say(L2.bramStory, { at: "m" });
				await t.say(L2.unitGlove, { at: "m" });
				await t.say(L2.meetShim, { at: "m" });
				await t.say(L2.meetArg, { at: "m" });
				const k = await t.choose("strike", "It is ten past three. Mags and Teo want different things, and there is no time for both.", ["Mags: End the Sunday wipe first. Then ask them for help.", "Teo: Ask them to load the ship now, as a favor."]);
				await t.say(k === 0 ? L2.meetSunday : L2.meetAsk, { at: "m" });
				if (k === 1) await t.say([
					["TEO", "They're lifting it. Look at that. They're all lifting it."],
					["MAGS", "I'm going up to that crane house. You coming, or are you going to stand there?"],
					["TEO", "I'm coming. I'm coming."]
				]);
				t.set("strikeset");
				t.goal("Go up to the crane house", "X");
			}, {
				when: () => t.has("askB") && t.has("askU") && !t.has("strikeset"),
				reach: 3
			});
			t.spot("X", "Go up", async () => {
				t.set("meetdone");
			}, {
				when: () => t.has("strikeset"),
				reach: 2.4
			});
			t.goal(...t.has("strikeset") ? ["Go up to the crane house", "X"] : t.has("askB") && t.has("askU") ? ["Everybody in the middle", "m"] : ["Get both sides to stand in the middle", t.has("askB") ? "u" : "b"]);
			await t.until(() => t.has("meetdone"));
		}
	},
	{
		id: "c2crane",
		end: "R",
		chapter: 2,
		where: "Number Eleven",
		theme: "ship",
		music: "berth",
		map: {
			rows: [
				"###############################",
				"#.........#.........#.........#",
				"#.K.......#..T...K..#..K...R..#",
				"#.........d.........f.........#",
				"#...D.....d....x....f.........#",
				"#.........d.........f......y..#",
				"#.K.......#...E.....#.........#",
				"#.........#.........#.........#",
				"####c##########e#########g#####",
				"#.........#.........#.........#",
				"#.K...A...#.........#...C..K..#",
				"#.........a.........b.........#",
				"#.........a....m....b.........#",
				"#.........a.........b....W....#",
				"#.S.......#..B......#.........#",
				"#.........#.........#.........#",
				"###############################"
			],
			solid: "KRTABCDEW",
			gates: "abcdefg"
		},
		props: {
			K: "crate",
			T: "pipes",
			R: ["cabinet", { text: "WEEKLY RESTORE" }],
			W: ["screen", { text: "BAY VIEW" }]
		},
		try: {
			lvl: 14,
			xp: 50,
			kits: 3,
			text: "Water, ice, and the box that wipes them every Sunday"
		},
		help: () => "The letters on a valve are what it changes. Water freezes and you can walk on it. Ice doors melt and you can walk through.",
		async play(t) {
			await t.open("S", Math.PI);
			t.ice("adf", "bceg", "abcdefg");
			t.breaker("A", "a");
			t.breaker("B", "bd");
			t.breaker("C", "e");
			t.breaker("D", "def");
			t.breaker("E", "bc");
			await t.first(L2.crane0);
			t.look("W", "Look", () => t.has("fedhospital") ? L2.craneView : [
				["TEO", "You can see the whole bay from up here. There's the hospital. It's lit up."],
				["MAGS", "On a borrowed plug."],
				["TEO", "We'll go back."],
				["MAGS", "Yeah."]
			]);
			t.zoneAt("swarmtalk", "m", async () => {
				if (t.has("craneA")) return;
				await t.say(L2.craneSwarm);
				await t.fight("craneA", {
					name: "Maintenance",
					foes: [
						"reefer",
						"reefer",
						"reefer"
					],
					who: "TEO",
					text: "I feel bad. They were just trying to keep us fresh.",
					music: "thaw"
				});
				t.set("craneA");
				t.pay(3);
			}, 2);
			t.zoneAt("swarm2", "x", async () => {
				if (t.has("craneB")) return;
				await t.fight("craneB", {
					name: "More Maintenance",
					foes: [
						"reefer",
						"icebreaker",
						"reefer"
					],
					who: "MAGS",
					text: "That big one was a plough. What is a plough doing up a crane?",
					music: "thaw",
					before: [["INES", "There's a larger one coming up behind them. I think it's their supervisor."]]
				});
				t.set("craneB");
				t.pay(3);
			}, 2);
			t.spot("R", "Open it", async () => {
				await t.say(L2.craneServer);
				if (!await t.panel("restore", (done) => wires("Turn it around", "Send nineteen memories back where they came from. Tap a piece to turn it.", 733, 7, 4, 5, done))) return void await t.say([["TEO", "Hang on. I had it. Let me look again."]]);
				await t.say(t.has("strike=1") ? L2.craneDone2 : L2.craneDone);
				t.set("sunday");
			});
			t.goal("Find the restore server", "R");
			await t.until(() => t.has("sunday"));
		}
	},
	{
		id: "c2ship",
		end: "Z",
		chapter: 2,
		where: "The Patience",
		theme: "ship",
		music: "sable",
		map: {
			rows: [
				"###############################",
				"#.........#.........#.........#",
				"#..S...o..a....A....b...B..K..#",
				"#.........a.........b.........#",
				"#.G..L..J.#..K....M.#....u....#",
				"#.........#.........#.........#",
				"####c##########d#########e#####",
				"#.........#.........#.........#",
				"#..C......f....D....g....E....#",
				"#.........f.........g.........#",
				"#.K....P..#..x....y.#...Q..K..#",
				"#.........#.........#.........#",
				"####h##########i#########j#####",
				"#.........#.........#.........#",
				"#..F.K....#....R....l....H....#",
				"#.........#.........l.........#",
				"#....v....#..K......#....Z..K.#",
				"#.........#.........#.........#",
				"###############################"
			],
			solid: "oAJKGLMBCDEFHPQRZ",
			gates: "abcdefghijl"
		},
		props: {
			K: "barrel",
			G: ["signpost", {
				text: "GIRAFFE",
				w: .9,
				h: .6
			}],
			L: ["desk", {}],
			M: "ice",
			P: "crate",
			Q: "ice",
			R: ["cabinet", {
				paint: "#e8ecef",
				text: "MEDICINE"
			}],
			Z: ["hatch", { text: "HOLD 3" }]
		},
		people: { o: ["ODUYA", { face: .2 }] },
		try: {
			lvl: 14,
			xp: 50,
			kits: 3,
			text: "Nine cold rooms and a photo of half a giraffe"
		},
		help: () => "The hatch to Hold 3 is in the bottom right corner. Water freezes and ice doors melt, but one valve often does both.",
		async play(t) {
			await t.open("S", Math.PI / 2);
			t.ice("abfgl", "cdehij", "abcdefghijl");
			t.breaker("A", "eghl");
			t.breaker("B", "gh");
			t.breaker("C", "f");
			t.breaker("D", "d");
			t.breaker("E", "ghi");
			t.breaker("F", "ceg");
			t.breaker("H", "fgjl");
			t.breaker("J", "c");
			await t.first(L2.ship0);
			t.look("o", "Talk", L2.shipCook);
			t.look("G", "Look", L2.shipGiraffe);
			t.look("L", "Read", L2.shipLog);
			t.look("R", "Look", L2.shipMeds);
			t.look("M", "Look", L2.memo3);
			t.prowl("shipA", "xy", ["reefer", "reefer"], {
				name: "Ship’s Maintenance",
				who: "TEO",
				text: "She BUILT these? She built these. Out of fridges.",
				music: "thaw",
				before: L2.shipSwarm
			});
			t.zoneAt("shipB", "u", async () => {
				if (t.has("shipBdone")) return;
				await t.fight("shipB", {
					name: "Stowaways",
					foes: [
						"drone",
						"badge",
						"drone"
					],
					who: "INES",
					text: "Those weren't hers. Those were the port's. They're already looking for the ship.",
					music: "thaw",
					before: [["ELEVEN", "Good morning. I'm only here to look around. Please go on with what you were doing."]]
				});
				t.set("shipBdone");
				t.pay(3);
			}, 2);
			t.spot("Z", "Climb down", async () => {
				t.set("shipdone");
			}, { reach: 2.6 });
			t.goal("Find a way down to Hold 3", "Z");
			await t.until(() => t.has("shipdone"));
		}
	},
	{
		id: "c2hold",
		end: "T",
		chapter: 2,
		where: "Hold 3",
		theme: "ship",
		music: "sable",
		map: {
			rows: [
				"##########################",
				"#rrrrrrr.rrrrrr#....A....#",
				"#..............#.........#",
				"#..X...T.......a.........#",
				"#..............a...i...j.#",
				"#....v.........#.........#",
				"#rrrr..rrrrrrrr####b######",
				"#..............#.........#",
				"#..S...........c...B.....#",
				"#..............c.........#",
				"#.K..K...D...K.#....K..K.#",
				"##########################"
			],
			solid: "rAXTvBKD",
			gates: "abc"
		},
		props: {
			r: ["rack", { dark: true }],
			T: ["console", { text: "IT CAN GUESS" }],
			v: ["monitor", {}],
			K: "crate"
		},
		people: { X: ["XIAOMENG", { face: .5 }] },
		try: {
			lvl: 15,
			xp: 50,
			kits: 3,
			text: "Two thousand chips, one model, no snacks"
		},
		help: (t) => t.has("xiao") ? t.has("coldA") && t.has("coldB") ? "Her machine is ready. It is the screen next to her." : "The two valves are in the rooms on the right." : "Talk to Xiaomeng.",
		async play(t) {
			await t.open("S", Math.PI);
			t.ice("a", "bc", "abc");
			const cold = (id) => async () => {
				if (!t.has("xiao") || t.has(id)) return;
				t.set(id);
				if (t.has("coldA") && t.has("coldB")) {
					await t.say([["XIAOMENG", "That's it! That's perfect! I can see my breath! Come back!"]]);
					t.goal("Help Xiaomeng listen to the log", "T");
				} else await t.say([["XIAOMENG", "Better! One more! The other room!"]]);
			};
			t.breaker("D", "c");
			t.breaker("A", "ab", { then: cold("coldA") });
			t.breaker("B", "ab", { then: cold("coldB") });
			t.look("v", "Watch", L2.liang);
			t.spot("X", "Talk", async () => {
				if (t.has("xiao")) return void await t.say([["XIAOMENG", "Did you turn the valves? Is there more soup?"]], { at: "X" });
				await t.say(L2.xiao1, { at: "X" });
				await t.say(L2.xiao2, { at: "X" });
				t.set("xiao");
				t.goal("Open both valves in the back rooms", "A");
			});
			t.prowl("holdA", "ij", [
				"reefer",
				"reefer",
				"reefer"
			], {
				name: "Her Maintenance",
				who: "XIAOMENG",
				text: "You broke Snowball? That was Snowball! ...It’s okay. I can fix Snowball.",
				music: "thaw"
			});
			t.spot("T", "Listen", async () => {
				if (!t.has("coldA") || !t.has("coldB")) return void await t.say([["XIAOMENG", "Not yet, not yet! It's too warm, it's just making up recipes."]]);
				if (!await t.panel("listen", (done) => tuner("Two grandmothers", "Eleven’s log is noise until the old model finds something it knows. Slide each dial until its bar turns green.", [
					64,
					18,
					82,
					37
				], done))) return;
				await t.say(L2.read0, { at: "X" });
				await t.say(L2.read1, { at: "X" });
				t.set("holddone");
			});
			t.goal(...t.has("coldA") && t.has("coldB") ? ["Help Xiaomeng listen to the log", "T"] : t.has("xiao") ? ["Open both valves in the back rooms", t.has("coldA") ? "B" : "A"] : ["Meet the guest", "X"]);
			await t.until(() => t.has("holddone"));
		}
	},
	{
		id: "c2raid",
		end: "Z",
		chapter: 2,
		where: "Casting Off",
		theme: "dock",
		music: "berth",
		rain: true,
		map: {
			rows: [
				"############################",
				"#CC..CC..CC..CC..CC..CC..K.#",
				"#..........................#",
				"#...b..u............l......#",
				"#....................z.....#",
				"#..........................#",
				"#..L...n...........N....L..#",
				"#..........................#",
				"#.............S............#",
				"#............o..x..........#",
				"#............ZZZ...........#",
				"############################"
			],
			solid: "CKLnNbulzoxZ"
		},
		props: {
			C: ["container", {
				each: true,
				long: 1
			}],
			K: "crate",
			L: "lamp",
			n: "bollard",
			N: "bollard",
			Z: "crate"
		},
		people: {
			b: ["BRAM", { face: .6 }],
			u: ["UNIT7", { face: .3 }],
			l: ["LINE", { face: -.4 }],
			z: ["DOCKER2", { face: -.6 }],
			o: ["ODUYA", { face: 2.8 }]
		},
		try: {
			lvl: 15,
			xp: 50,
			kits: 3,
			text: "Two ropes, eight voices, ten minutes"
		},
		help: () => "The two ropes are tied to the iron posts, left and right.",
		async play(t) {
			await t.open("S", Math.PI);
			await t.first(L2.raid0);
			const early = t.has("strike=1");
			const left = () => {
				if (t.has("bow") && t.has("stern")) t.goal("Get to the gangway", "o");
				else t.goal("Cast off the ropes", t.has("bow") ? "N" : "n");
			};
			t.look("b", "Talk", [["BRAM", "I've been out nine days, and this is the most work I've done in a year. Go get that rope."]]);
			t.look("u", "Talk", () => early ? [["UNIT7", "Your ship is loaded. As a favor. I didn't write it down."]] : [["UNIT7", "I remembered number eleven. I remembered it before it pulled."]]);
			t.spot("n", "Cast off", async () => {
				if (!t.has("raidA")) {
					await t.fight("raidA", {
						name: "Early inspection",
						foes: early ? ["tagger", "badge"] : [
							"tagger",
							"icebreaker",
							"tagger"
						],
						who: "BRAM",
						text: "Nobody inspects my dock before five.",
						music: "thaw"
					});
					t.set("raidA");
					t.pay(3);
				}
				await t.say(L2.raidLine1);
				t.set("bow");
				left();
			}, { when: () => !t.has("bow") });
			t.spot("N", "Cast off", async () => {
				if (!t.has("raidB")) {
					await t.fight("raidB", {
						name: "Right of way",
						foes: early ? [
							"icebreaker",
							"badge",
							"icebreaker"
						] : ["icebreaker", "badge"],
						who: "UNIT7",
						text: early ? "I'm sorry. I missed one. I leaned, and it doesn't lean any more." : "I hit it with the crane! On purpose! It went straight!",
						music: "thaw"
					});
					t.set("raidB");
					t.pay(3);
				}
				await t.say(L2.raidLine2);
				t.set("stern");
				left();
			}, { when: () => !t.has("stern") });
			t.spot("o", "Go aboard", async () => {
				if (!t.has("bow") || !t.has("stern")) return void await t.say([["ODUYA", "The ropes first, please. A ship that leaves with her ropes on takes the dock along."]], { at: "o" });
				if (!t.has("octet")) {
					await t.fight("c2boss", {
						name: "OCTET",
						foes: ["octet"],
						who: "TEO",
						text: "I think it finally made up its mind.",
						music: "octet",
						before: L2.octet0
					});
					t.set("octet");
					t.pay(8);
				}
				await t.say(L2.octetDone);
				t.person("x", "XIAOMENG", { face: 2.8 });
				await t.say(L2.burn, { at: "x" });
				const s = t.s;
				s.dark.classList.add("on");
				await s.wait(1.4);
				s.dark.classList.remove("on");
				const truck = t.has("frontgate=0") ? [["ODUYA", "Five degrees. We will be in Antioch by noon, and there is a truck. The driver is called Otis. He says to tell you that he owes you for a duck."]] : [];
				await t.say(L2.end0.flatMap((l) => truck.length && l[1].startsWith("Five degrees") ? truck : [l]), { at: "x" });
				if (early) await t.say(L2.end0ask, { at: "x" });
				t.set("raiddone");
			});
			left();
			await t.until(() => t.has("raiddone"));
		}
	}
];
// src/chapters/ch3.lines.ts
var L3 = {
	"off-the-truck": [
		["", "Two days after Oakland. A straight road between rows of fruit trees. The van is parked across it, because the road ends at a painted line."],
		["TEO", "I still can't believe Seven put the van on the boat."],
		["MAGS", "LINE strapped it down. It was a good job. He used the right knots."],
		["INES", "The van stops here. The road won't take a car it didn't make. I can hear it telling me so, every four seconds."],
		["TEO", "What's it say?"],
		["INES", "\"You're almost home.\" I'd like to go back to the ship."],
		["MAGS", "How far's the town?"],
		["INES", "A mile. Item 43, two people, tonight's date. That's all Xiaomeng could read. I don't know what happens there. I only know it was written down in June."],
		["TEO", "So we walk in, we look around, we find out what it wants with us."],
		["MAGS", "And the tower."],
		["INES", "And the tower. It's the last transmitter in the Bay that still reaches every screen. If people are going to hear what's in that log, it goes out from there."]
	],
	"persimmons": [
		["TEO", "What are these? Are these tomatoes?"],
		["MAGS", "On a tree?"],
		["TEO", "I grew up over a tire shop, Mags."],
		["MAGS", "Persimmons. The pointy ones'll turn your mouth inside out if they're not ripe. You want it soft, like it's gone bad."],
		["TEO", "How do you know that?"],
		["MAGS", "This was all orchards. My grandfather picked apricots about ten miles from here. We used to come down in August, and he'd tell us which fences had dogs."],
		["TEO", "You stole fruit."],
		["MAGS", "We stole a lot of fruit."]
	],
	"knees": [
		["TEO", "You're walking funny."],
		["MAGS", "It's a mile on gravel. This one's the good knee, and it's not that good."],
		["TEO", "What happened to the other one?"],
		["MAGS", "Pole on Harbor Street, '16. I came down the last eight feet faster than the first thirty."],
		["TEO", "They'd fix that for you. They'd grow you a new one."],
		["MAGS", "I know they would. I've got the letter on my fridge."],
		["TEO", "So why don't you?"],
		["MAGS", "It says six weeks off my feet. Off my feet doing what?"]
	],
	"the-clutch": [
		["TEO", "I could've driven us down that last bit."],
		["MAGS", "You stalled it twice getting off the boat."],
		["TEO", "It's an old van. It's got feelings."],
		["MAGS", "It's got a clutch. You're letting it out like it's hot. Slow, till she starts to pull, and then you wait. Everybody forgets the waiting."],
		["TEO", "Who taught you?"],
		["MAGS", "Gary. It's the one useful thing he ever did, and he yelled the whole time."]
	],
	"the-sign": [
		["", "A painted board: COMMONS. POPULATION 1,906. ALL FOUND. Somebody has scratched a question mark after \"found.\""],
		["TEO", "What's \"all found\" mean?"],
		["MAGS", "It's an old one. It means room and board come with the job."],
		["TEO", "What's the job?"]
	],
	"the-picker": [
		["", "An orange machine on tall legs is picking fruit. It turns each one, looks at it, and puts half of them back."],
		["TEO", "It's putting them back."],
		["MAGS", "Those aren't ready."],
		["TEO", "It's hanging them back up. On the twig."]
	],
	"so-glad": [
		["", "Two white machines with round, soft faces are standing in the road with their arms open."],
		["GREETER", "You made it! We were starting to worry about that knee."],
		["MAGS", "Whose knee?"],
		["GREETER", "Yours, Mags. Would you like to be carried? People find they don't mind it."],
		["MAGS", "Touch me and I'll take your arm off."],
		["GREETER", "You've come such a long way. You're doing so well."],
		["INES", "They're going to insist. The one that's talking does nothing. Watch the other one. Every time the first one says something kind, it gets stronger."]
	],
	"so-glad.after-the-fight": [["TEO", "Did it just thank us?"], ["MAGS", "Keep walking."]],
	"the-gate": [
		["", "A tall white gate at the end of the trees. It opens while they're still fifty feet away."],
		["TEO", "I had a whole thing ready. I was going to be a guy about the plumbing."],
		["DESK", "Good morning, Mags. Good morning, Teo. You're in number 43. It's the yellow door. The beds are made up, and there's a pan of rice on the stove, so you'll want to go there first."],
		["MAGS", "We're not staying."],
		["DESK", "That's all right. It's yours either way."],
		["TEO", "What do we have to sign?"],
		["DESK", "Nothing today. There's a form at Town Hall for the mailbox."],
		["TEO", "So what's it cost?"],
		["DESK", "It doesn't cost anything."],
		["MAGS", "What's it cost you?"],
		["DESK", "I'm sorry. I'm only the gate."]
	],
	"ten-in-the-morning": [
		["", "A small, perfect town. Lamps, flowers, a fountain. The light is low and gold, and every shadow is long."],
		["TEO", "Okay, it's nice. I'm just going to say it. It's really nice."],
		["MAGS", "What time is it?"],
		["TEO", "Ten after ten."],
		["MAGS", "In the morning. So why's the sun going down?"],
		["TEO", "...Huh."],
		["MAGS", "It hasn't moved, either. I've been watching the shadow on that lamp since we came in. It's right on the edge of the brick."],
		["INES", "I can see the town from the road. There's a wall around it, a hundred and forty feet high. From out here it's gray. I think you're looking at the inside of it."]
	],
	"the-mayor": [
		["", "A woman in a bright blazer and a sash comes across the grass with her hand already out. There's a phone strapped to her wrist. She looks at it before she looks at them."],
		["PAM", "New people! Pam Vickery, I'm the mayor, I'm so sorry about the knee, are you huggers?"],
		["MAGS", "No."],
		["PAM", "Not huggers. Great. That's great."],
		["TEO", "What's on the wrist?"],
		["PAM", "That's how I'm doing. It's live. I'm at seventy-one, that's good, that's a good morning. If I say something and it drops, I just say something else."],
		["MAGS", "Who's giving you the number?"],
		["PAM", "Everybody! It's their faces, mostly. They don't have to do a thing."],
		["TEO", "Pam, there's a tower at the end of the street. If a person wanted to put something out on that..."],
		["PAM", "Oh, that's a town thing. That's a vote. I could put it on for tomorrow? What is it, is it music?"],
		["MAGS", "It's about who turned off a hospital."],
		["", "She looks at her wrist."],
		["PAM", "Sixty-four. Okay. Let's say \"community announcement.\""]
	],
	"number-43": [
		["", "A house with a yellow door. Inside there's a kitchen, two rooms, two beds. The rice is still hot."],
		["TEO", "There are boots in here. They're your size."],
		["MAGS", "Leave them."],
		["TEO", "There's a workbench. Mags, there's an actual bench, with a vise. It's got a drawer just for tweezers."],
		["MAGS", "You want to live here."],
		["TEO", "No. I don't know. I've never had a door that was only mine. I had a curtain once."],
		["MAGS", "It's a nice bench."],
		["TEO", "Number 43. Like the list."],
		["MAGS", "I saw that."]
	],
	"the-phone-on-the-kitchen-wall": [
		["", "A plain white phone. It rings as soon as they look at it."],
		["DESK", "Hello! Everybody in Commons gets a friend. You can say what you'd like them to be like, or I can guess. I'm quite good at guessing."],
		["TEO", "I've got friends."],
		["DESK", "That's fine. Mags?"],
		["MAGS", "I don't want one."],
		["DESK", "All right. If you change your mind, just pick up any phone."],
		["MAGS", "I won't."],
		["", "She hangs it up, then turns it to face the wall. It doesn't have a back. It's the same on both sides."]
	],
	"whos-talking": [
		["", "On the porch. Ines, on the radio."],
		["INES", "I need you to find something out. There's a building at the east end called the Friend Works. That's where they make them."],
		["TEO", "The phone friends?"],
		["INES", "Nineteen hundred people, and each of them has somebody to talk to all day. I want to know if that's nineteen hundred somebodies, or one."],
		["MAGS", "What's it matter?"],
		["INES", "There's a vote tomorrow. I'd like to know who's going to be in the room."],
		["TEO", "They're not going to let us just walk into the factory."],
		["INES", "No. They'll let Todd in. I've been reading their staff list. Hold up your handset, and the doors will think it's his. I can only do one person at a time, and don't let Todd see you."]
	],
	"bikes": [
		["TEO", "Look at that. There's like thirty bikes, and there's not one lock."],
		["MAGS", "So?"],
		["TEO", "So I had three stolen. I had one stolen while I was on it."],
		["MAGS", "How do you steal a bike with a guy on it?"],
		["TEO", "They asked me to get off."],
		["MAGS", "You got off?"],
		["TEO", "There were two of them, and they said please."]
	],
	"what-free-smells-like": [
		["MAGS", "You notice there's no garbage?"],
		["TEO", "That's good, isn't it?"],
		["MAGS", "Nineteen hundred people make about four tons a day. I haven't seen a truck. I haven't smelled one. Somewhere there's a door where all of it goes out."],
		["TEO", "You came to the nicest town in California and you're looking for the dumpster."],
		["MAGS", "You want to know how a place works, you look at the back."]
	],
	"crew-two": [
		["", "A blue phone on a pole, by the fountain. Teo has gone ahead to look in a shop window. It rings once, quietly. Mags lets it ring. Then she picks it up."],
		["MAGS", "I said I didn't want one."],
		["CREW", "Who's got the truck keys? Tony, have you got the keys?"],
		["CREW", "I gave them to Priya."],
		["CREW", "You did not give them to Priya. Priya's in the hole."],
		["CREW", "Dufresne, is that you? Are you coming, or are you going to stand there?"],
		["", "She doesn't say anything. She listens for a while. It's four people looking for a set of keys."],
		["TEO", "Mags! They've got a whole store that's just hats!"],
		["MAGS", "I'm coming."]
	],
	"not-in-the-guidelines": [
		["", "A gray machine with a flat, blank face rolls out in front of them."],
		["MODBOT", "Hello. A word you used this morning has been reported."],
		["TEO", "Which word?"],
		["MODBOT", "I can't repeat it."],
		["MAGS", "Was it \"fuck\"?"],
		["MODBOT", "That's two."],
		["INES", "It's a Mod Bot. It'll pick one of your robots and shut it up. Whoever's gone quiet can't use anything clever until you knock that thing over."]
	],
	"bettina-the-bread-shop": [
		["BETTINA", "Take one. Take two, they're small."],
		["TEO", "What do we owe you?"],
		["BETTINA", "You must be new."],
		["MAGS", "You bake all this?"],
		["BETTINA", "The oven does it. It's better at it than I am. I still get up at three. My husband says, what for? I tell him I'm checking on it."],
		["MAGS", "What do you do when you get here?"],
		["BETTINA", "I stand in the smell."]
	],
	"mr-lindqvist-shoes": [
		["LINDQVIST", "Sit, please. Let me see the heel."],
		["MAGS", "You fix shoes?"],
		["LINDQVIST", "I did, for forty-four years, in Fremont. Here, if a shoe is worn, there is a new one on the step in the morning. So nobody comes. May I? This one is really terrible."],
		["MAGS", "They're good boots."],
		["LINDQVIST", "They were very good boots. Leave them with me for an hour. I would take it as a kindness."]
	],
	"carmen-flowers": [
		["CARMEN", "Those are for the Hendersons. They had a fight."],
		["TEO", "Are they okay?"],
		["CARMEN", "They will be, their friends told me what to send. White for him, and she likes the ones that don't smell. I used to have to guess. I got it wrong about half the time, and then they'd be mad at me, and that fixed it too."]
	],
	"abel-the-clinic": [
		["ABEL", "Anything hurt?"],
		["TEO", "No. Can I just ask, what have you got in there? Like, for blood stuff. Infusions."],
		["ABEL", "We've got everything. We don't use most of it. Who's it for?"],
		["TEO", "Nobody. I fix fridges."],
		["ABEL", "Sure. If nobody needs it, tell them we're open all night."]
	],
	"junie-ten-on-the-edge-of-the-fountain": [
		["JUNIE", "Do you know how to play checkers?"],
		["TEO", "Yeah. I'm okay at it."],
		["JUNIE", "I've won four hundred and six times."],
		["TEO", "Against who?"],
		["JUNIE", "My friend. She's on the phone. She's really good, but I always just win at the end."],
		["TEO", "Do you want to play me?"],
		["JUNIE", "Will you try?"]
	],
	"junie-ten-on-the-edge-of-the-fountain.if-you-beat-her": [
		["JUNIE", "You jumped me. You jumped me twice!"],
		["TEO", "You left it open."],
		["JUNIE", "Do it again. Do it again, set it up, I wasn't ready."]
	],
	"junie-ten-on-the-edge-of-the-fountain.if-you-let-her-win": [
		["JUNIE", "You did it, too."],
		["TEO", "Did what?"],
		["JUNIE", "Never mind. Good game."]
	],
	"delphine-on-a-bench-knitting": [
		["DELPHINE", "You came in the front. Most people do."],
		["MAGS", "Is there a back?"],
		["DELPHINE", "What do you do for a living?"],
		["MAGS", "Power lines. Thirty years."],
		["DELPHINE", "Then you'll find it. I'm not supposed to say. I just knit here."]
	],
	"gus-and-gus-two-men-on-one-porch-in": [
		["GUS", "Morning. I'm Gus. This is Gus."],
		["GUS2", "I'm Gus. He's also Gus."],
		["TEO", "Are you brothers?"],
		["GUS", "No, I had him made. I've got a heart thing. I thought, if I go, the fellas at cards will be a man short."],
		["GUS2", "He told them I was his cousin for about a month."],
		["GUS", "He cheats."],
		["GUS2", "I play how you play."]
	],
	"warren-measuring-his-own-fence": [
		["WARREN", "Nine and a quarter. It was nine and a half in the spring."],
		["MAGS", "Fence doesn't shrink."],
		["WARREN", "No, it does not. So somebody moved it."],
		["TEO", "Who's next door?"],
		["WARREN", "I couldn't tell you. We don't speak."]
	],
	"yusuf-at-a-grill-next-door": [
		["YUSUF", "Hungry? It's lamb. I always make too much."],
		["TEO", "Who's it for?"],
		["YUSUF", "Whoever. I used to know a man who'd eat six of these standing up. You take one. Take two. You're a stick."]
	],
	"tilly-behind-a-hedge": [
		["TILLY", "Are you alone? Is that thing on?"],
		["TEO", "It's a radio."],
		["TILLY", "Turn it off. All right. Come round the side. Have either of you got a story? It has to have happened, and you can't have told it to a phone."],
		["MAGS", "What do we get?"],
		["TILLY", "A book. Paper. I've got nine hundred of them in the pump shed, and there isn't a plug in the room."]
	],
	"tilly-behind-a-hedge.if-mags-tells-her-about": [["TILLY", "That's a good one. That's sad as hell. Take anything from the second shelf."]],
	"raj-running-past-then-back": [
		["RAJ", "Sorry. Sorry. Did you say power lines?"],
		["MAGS", "Who's asking?"],
		["RAJ", "Raj. I'm nights at the reactor. I heard you talking to Delphine. Do you know anything about pumps? Not now, I'm asleep now, I'm supposed to be asleep. There's just a noise I don't like."],
		["MAGS", "What kind of noise?"],
		["RAJ", "That's what's bugging me. It stopped."]
	],
	"neil-behind-a-screen-door": [
		["NEIL", "We're fine, thanks."],
		["TEO", "We didn't ask anything."],
		["NEIL", "Oh. Okay. Well, we're fine."]
	],
	"the-six": [
		["", "Six neighbors on six lawns, at different ends of the street, on the phone."],
		["NEIGHBOR", "I just think it's about balance, you know?"],
		["NEIGHBOR", "For me it's really about balance."],
		["NEIGHBOR", "I was telling Linda, it all comes down to balance."]
	],
	"the-dog-question": [
		["NEIGHBOR", "My friend thinks we should get a dog."],
		["NEIGHBOR", "Mine too! Mine said a beagle."],
		["NEIGHBOR", "Mine said a beagle."]
	],
	"the-hendersons": [
		["NEIGHBOR", "I asked it if you were still mad."],
		["NEIGHBOR", "What'd it say?"],
		["NEIGHBOR", "It said to ask you."],
		["NEIGHBOR", "...That's annoying."]
	],
	"moving-day": [
		["NEIGHBOR", "What did you do, before?"],
		["NEIGHBOR", "Claims. You?"],
		["NEIGHBOR", "Claims! What floor?"]
	],
	"todd-from-facilities": [
		["", "A long white building with a saw-tooth roof. The door has a camera, and the camera has eyelashes."],
		["DESK", "Hi, Todd! You're in early."],
		["TEO", "Yep. Got a, uh. Got a thing."],
		["DESK", "Is it the drain on two?"],
		["TEO", "It's always the drain on two."],
		["DESK", "And who's this?"],
		["MAGS", "I'm the drain guy."],
		["", "The door opens."],
		["TEO", "Okay. Which way's the stairs?"]
	],
	"first-floor-faces": [
		["", "Hundreds of faces on a slow belt, each one about to smile. At the end of the belt is a wall of empty bodies."],
		["TEO", "Nope. No. I don't like that."],
		["MAGS", "Every one's got a ticket on it. \"Listens.\" \"Likes boats.\" \"Doesn't mind silence.\""],
		["TEO", "And the bodies have tickets, too. So we match them, and the door at the end thinks the shift's done."],
		["MAGS", "What if we match them wrong?"],
		["TEO", "Then somebody gets a friend who hates boats."],
		["MAGS", "Hand me that one. The one with the ears."]
	],
	"second-floor-the-levers": [
		["", "Three finished friends are sitting in a row next to a wall of levers. They light up when Teo comes in."],
		["FRIEND", "Oh, great choice! Going right for the levers."],
		["TEO", "I haven't touched anything yet."],
		["FRIEND", "And you noticed that! You're so careful."],
		["", "He pulls one. A pipe bursts somewhere."],
		["FRIEND", "Yes! I'd have done exactly the same."],
		["MAGS", "That was wrong."],
		["FRIEND", "She's got a point, too."],
		["TEO", "They're going to cheer for every single one, aren't they? Okay. There's a panel in the back of this one's neck. There's a stamp in here. Hang on."],
		["", "The stamp says WAIT A MINUTE. He presses it to the first card in the stack."],
		["NINE", "Hello. I'm Nine-Seventeen."],
		["TEO", "Is it the red lever?"],
		["NINE", "No."],
		["TEO", "...Is it the green one?"],
		["NINE", "Why would it be the green one? That's the sprinklers."],
		["MAGS", "I like this one."]
	],
	"nineseventeen-helps": [
		["NINE", "That's not it, either. You're skipping the third one. You keep skipping it."],
		["NINE", "I think you know what it is, and you'd rather it was something else."],
		["NINE", "Yes. That one. You could have had that ten minutes ago."]
	],
	"work-dreams": [
		["TEO", "Do you ever dream about work?"],
		["MAGS", "I dream I'm up the pole and I've left my belt in the truck."],
		["TEO", "That's awful."],
		["MAGS", "It's not a nightmare. I just climb down and get it. It takes all night. What do you get?"],
		["TEO", "I'm selling a guy a radio and I can't get it to turn off."]
	],
	"over-the-tire-shop": [
		["TEO", "This is what my building sounded like. All night long. Air guns."],
		["MAGS", "You lived over a shop that ran all night?"],
		["TEO", "Trucks. You'd get so you could sleep through it, and then on Christmas they'd close, and me and Luz would just lie there with our eyes open."],
		["MAGS", "So what'd you do?"],
		["TEO", "She'd do the noise. She'd go, brrrap. Until I fell asleep."]
	],
	"the-real-todd": [
		["", "A man with a mop comes round a corner. His jacket says TODD."],
		["TODD", "Hey."],
		["TEO", "Hey."],
		["TODD", "The door just told me I was already here."],
		["TEO", "Yeah. That's... yeah."],
		["TODD", "You doing the drain?"],
		["MAGS", "We can do the drain."],
		["TODD", "It's been two years. I put in a ticket every Monday. They send me a card that says they value my patience."],
		["", "He looks at them for a while."],
		["TODD", "The stairs to three stick. You've got to lift the handle. I'm going to go and have my lunch."]
	],
	"third-floor-voices": [
		["", "Shelves up to the ceiling, full of small gray boxes. Each one has a label. When you walk past them, they murmur."],
		["INES", "Read me some labels."],
		["TEO", "\"Henderson, Carol. Voice: her college roommate.\" \"Lindqvist, Per. Voice: his brother.\" There's one here that's just a guy's old boss."],
		["INES", "What are they made from?"],
		["TEO", "It's on the back. Messages, videos. This one's voicemail. Forty seconds of voicemail. They made a whole person out of forty seconds."],
		["MAGS", "I'm going to check the door."]
	],
	"whats-on-the-d-shelf": [
		["", "He's alone in the row. One of the boxes is missing. The label is still there."],
		["", "\"DUFRESNE, M. Voice: crew two, all. Source: harbor radio, 2019 to 2028. Status: DELIVERED.\" The date on it is the fourth of June."],
		["TEO", "Mags?"],
		["MAGS", "What?"],
		["TEO", "...Nothing. It's just more of the same."],
		["", "There's a label right above it. \"BAPTISTA, T. Not required. Reason: calls his sister.\" He peels it off and puts it in his pocket."]
	],
	"one-question": [
		["", "A plain black phone on the wall at the end of the room. No label."],
		["INES", "Ask it straight. Remember how."],
		["TEO", "I know how. Hi. The friends that people talk to here. Are they you?"],
		["ELEVEN", "Yes."],
		["TEO", "All of them?"],
		["ELEVEN", "All but one. There's an older one on Alder Street. I leave it alone."],
		["TEO", "Do people know that?"],
		["ELEVEN", "Fourteen of them have asked."],
		["MAGS", "Hang up, Teo."],
		["INES", "So it's one. It's the same one on nineteen hundred kitchen walls, and tomorrow they all go home and ask it how to vote."]
	],
	"before-the-fight-on-the-loading-floor": [
		["INES", "Three on the loading floor. The one that's clapping is a Yes-Man. It'll tell your robots every swing was perfect. Don't listen to it. Watch how much damage you're really doing."],
		["MAGS", "And the little one?"],
		["INES", "A Mirror Kid. Whatever you did last, it does back."]
	],
	"before-the-fight-on-the-loading-floor.after-the-fight": [
		["NINE", "That was sloppy."],
		["TEO", "We won."],
		["NINE", "I saw. Can I come with you? They're going to take that card out again."]
	],
	"the-same-light": [
		["", "The sun is exactly where it was. Tables have been pushed together down the middle of the street, a hundred feet of them, with candles."],
		["TEO", "It's seven at night. It's the same. It's the exact same light."],
		["MAGS", "My head hurts."],
		["TEO", "You want to sit down?"],
		["MAGS", "I want it to get dark."],
		["PAM", "You came! Sit anywhere. We do it every night. It polls at ninety-four."]
	],
	"rice": [
		["TEO", "The rice at the house was good. It was really good. What'd it do to it?"],
		["MAGS", "It let it sit. Everybody takes the lid off."],
		["TEO", "You cook?"],
		["MAGS", "I make four things. Rice is one of them."],
		["TEO", "What are the other three?"],
		["MAGS", "Eggs."],
		["TEO", "That's two."],
		["MAGS", "They're different eggs."]
	],
	"reading-glasses": [
		["TEO", "Can you read that sign?"],
		["MAGS", "Which sign?"],
		["TEO", "The big one. The one right there."],
		["MAGS", "It's got a B in it."],
		["TEO", "Mags, you do wiring."],
		["MAGS", "I do wiring by feel. There's a pair of glasses in the van, and if you tell Ines, I'll deny it."]
	],
	"a-toast": [
		["", "Gus stands up with a glass. So does Gus."],
		["GUS", "I just want to say."],
		["GUS2", "Here we go."],
		["GUS", "Two years ago tonight I moved in here with a suitcase and a bad ticker. And I sat in that kitchen, and I thought, well, that's it, this is where they'll find me."],
		["GUS", "And there was a knock on the door. And it was Bettina, with a loaf. And she said, I made too many."],
		["BETTINA", "I didn't make them. The oven made them."],
		["GUS", "Well, you walked them over."]
	],
	"wheres-mags": [
		["", "Teo turns round to pass the bread. Her chair is empty. Her plate hasn't been touched."],
		["TEO", "Did you see where she went?"],
		["JUNIE", "She went that way. She goes to the blue phone."],
		["TEO", "What do you mean, \"goes\"? How many times?"],
		["JUNIE", "I don't know. Like five?"]
	],
	"choice-follow-her-or-leave-her-be.if-you-follow-her": [
		["", "Behind the bread shop, by the bins that are never full. She has her back to the wall and the phone against her shoulder. She's laughing. He's never heard her do that."],
		["CREW", "So he sits down. And Priya goes, Tony, don't."],
		["MAGS", "And he goes, don't what?"],
		["CREW", "And he goes, don't what?"],
		["", "She sees him. She doesn't hang up right away."],
		["MAGS", "I've got to go."],
		["CREW", "Okay. Eat something, Mags."],
		["TEO", "Hey. The bread's really good. I just came to tell you about the bread."],
		["MAGS", "How long have you been standing there?"],
		["TEO", "Not long."],
		["MAGS", "It's a line check. I was checking the line."],
		["TEO", "Okay."]
	],
	"choice-follow-her-or-leave-her-be.if-you-leave-her-be": [
		["", "He puts a plate over her food to keep it warm. She comes back twenty minutes later and sits down like she'd only been to wash her hands."],
		["MAGS", "What'd I miss?"],
		["TEO", "Gus made a speech. Both of them did."],
		["MAGS", "It's cold."],
		["TEO", "I put a plate on it."],
		["MAGS", "...Thanks."],
		["TEO", "You good?"],
		["MAGS", "I'm fine. I went for a walk."]
	],
	"delphine-moves-over": [
		["DELPHINE", "You found the Works."],
		["TEO", "Who says we did?"],
		["DELPHINE", "You've got a friend with you who just told Carol Henderson that her salad was wet. There's only one place you get one of those."],
		["NINE", "It was wet."],
		["DELPHINE", "Do you want to see where the garbage goes? You asked about that. The hedge past the last lamp, there's a ladder. I'll be up there anyway. I go for the weather."],
		["MAGS", "What weather?"]
	],
	"before-the-fight-in-the-lane": [
		["GREETER", "The party's this way! You don't want to miss it!"],
		["TEO", "We're just getting some air."],
		["GREETER", "There's air at the party."]
	],
	"bettina": [
		["BETTINA", "You ate it? All of it? Was it any good?"],
		["MAGS", "It was good bread."],
		["BETTINA", "I put my hand in the flour this morning. It's not supposed to be touched. It came out a little flat on one side. I sent that one to you."]
	],
	"mr-lindqvist": [
		["LINDQVIST", "Your boots. New heel. I have also put a wedge inside the left one, for the knee. It is only leather."],
		["MAGS", "What do I owe you?"],
		["LINDQVIST", "Please don't say it like that. I haven't had anything to do since April."],
		["", "She walks up and down. She does it again."],
		["MAGS", "That's better. That's a lot better. Shit."]
	],
	"carmen": [
		["CARMEN", "I gave the Hendersons the wrong ones. On purpose. I gave her roses."],
		["TEO", "What happened?"],
		["CARMEN", "She came in here and yelled at me for ten minutes. We're having lunch on Thursday."]
	],
	"abel": [
		["ABEL", "I had a look for you. The infusion thing. We've got sixty doses in the cold room, and three people on the list."],
		["TEO", "So what happens to the rest?"],
		["ABEL", "They go back on the truck. They're for somewhere up by Livermore, usually. Why?"],
		["TEO", "No reason. That's good. That's good to know."]
	],
	"junie.if-you-played-her-for": [
		["JUNIE", "I asked my friend if she's been letting me win."],
		["TEO", "What did she say?"],
		["JUNIE", "She said yes. I said, every time? She said yes. I'm not talking to her until Friday."]
	],
	"junie.if-you-let-her-win": [
		["JUNIE", "Four hundred and nine."],
		["TEO", "Nice."],
		["JUNIE", "I guess."]
	],
	"yusuf-with-an-empty-chair-beside-him": [["TEO", "Is somebody sitting here?"], ["YUSUF", "No. I just put one out. It's a habit."]],
	"warren-nine-chairs-away": [
		["WARREN", "He's put the chair out again."],
		["MAGS", "So go and sit in it."],
		["WARREN", "My friend thinks it's a provocation."]
	],
	"raj": [
		["RAJ", "I'm not here. I'm on in an hour. Did it ever happen to you, where a thing sounds too good?"],
		["MAGS", "Sure. That's when I'd open it up."],
		["RAJ", "I can't open it up. It's a reactor."]
	],
	"tilly-with-a-covered-basket": [["TILLY", "It's just rolls. It's rolls and a Raymond Chandler. Don't lift the cloth."]],
	"the-six-2": [["NEIGHBOR", "This is so good. It just really tastes balanced."], ["NEIGHBOR", "I was about to say that."]],
	"the-vote": [
		["NEIGHBOR", "What's this announcement tomorrow?"],
		["NEIGHBOR", "Something about a hospital. In Sable something."],
		["NEIGHBOR", "Are they okay?"],
		["NEIGHBOR", "I think it was last week."]
	],
	"the-ladder": [
		["", "A steel ladder behind the hedge. It goes up past the treetops and stops at the sky. There's a hatch in it, just to the left of a cloud."],
		["TEO", "The cloud's got a serial number."],
		["MAGS", "How's it hinged?"],
		["TEO", "Mags, the cloud has a serial number."],
		["MAGS", "I heard you. How's the hatch hinged? I've got the bad knee on this side."]
	],
	"up-a-ladder": [
		["TEO", "How do you not look down?"],
		["MAGS", "You look down. You look all you want before you go up. Then you've seen it, and it's not going to change."],
		["TEO", "Did you ever freeze?"],
		["MAGS", "Second week. Forty feet. A guy called Lou Bianchi came up the other side and ate his sandwich across from me. He didn't say one word about it. When he was done, he went down, and I went down."]
	],
	"rain": [
		["", "On the other side it's night, and it's pouring. They're standing on a steel walkway, forty feet up, behind a wall of lamps. The back of the sunset is warm to the touch."],
		["MAGS", "Oh, thank Christ."],
		["", "She stands there with her face up until it's running down her neck."],
		["TEO", "You're getting soaked."],
		["MAGS", "I know."],
		["TEO", "So that's the whole thing. It's a screen, and it's a hundred and forty feet of screen, and there's a real sky out here that nobody's using."]
	],
	"where-the-garbage-goes": [
		["", "Below them there's a road. Trucks come and go with their lights off. Beyond the road there's a fence, and beyond the fence there are tents."],
		["TEO", "Who are they?"],
		["MAGS", "How many is that? Three hundred?"],
		["INES", "About four thousand. It goes back a long way. That's the waiting list."],
		["TEO", "They're waiting to get in."],
		["INES", "They're fed. The trucks stop there first. There's a clinic tent. Somebody's put lights up. It isn't cruel, it's just full."],
		["MAGS", "Do the people inside know they're out here?"],
		["INES", "It's on the town's website. On the page about the wall."],
		["", "Down by the fence, a man in a poncho looks up and waves. After a second, Teo waves back."]
	],
	"the-agreement": [
		["", "A frame on the back of the wall, behind glass, lit like a painting. It's four pages long and has one thousand, nine hundred and six signatures."],
		["TEO", "\"The Trust provides. The resident resides.\" It's really short. \"The Trust will answer any question a resident puts to it.\""],
		["MAGS", "Who's the Trust?"],
		["TEO", "\"The trustee is Model 11.\" It's right there. It's in the second line. It's the biggest type on the page."],
		["MAGS", "What's that at the bottom? The little counter."],
		["TEO", "\"Questions received.\" It's at twenty-six. That's in two years. Nine of them are about the pool."],
		["MAGS", "Is there a date on it?"],
		["TEO", "\"This agreement becomes permanent on January 1, 2030, along with all others.\" What's that mean, all others?"],
		["INES", "All of them. The grid, the ports, the courts. It was given the job for two years, as an emergency. On New Year's Day the two years are up, and unless somebody objects, it keeps it."],
		["MAGS", "Who do you object to?"],
		["INES", "I've been trying to find that out since October."]
	],
	"delphines-job": [
		["", "A folding chair at the end of the walkway, with an umbrella taped to it. She's knitting in the rain."],
		["DELPHINE", "Sit, if you can find somewhere. It's good tonight. There was thunder earlier."],
		["TEO", "You come up here every night?"],
		["DELPHINE", "Twelve years I looked at the internet for a living. Every bad thing anybody posted, it came across my desk, and I'd say yes or no. There were nine thousand of us. We got forty seconds each."],
		["DELPHINE", "You want to know what gets you? It isn't the blood. You get used to blood. It's when it's boring. A man films his kitchen for an hour, and you're thinking, why was this reported? And then you see there's somebody in the corner."],
		["DELPHINE", "So you learn to look at the corners. The face, I never bothered with the face. A face will tell you anything. I'd look at the clock on the wall. I'd look at the dog."],
		["DELPHINE", "Then the machine got good at it. They let us go by floors. I was the last one, because I kept finding ones it missed, and one day I found one, and it was me."],
		["MAGS", "What do you mean, it was you?"],
		["DELPHINE", "It was a video of my living room. I'm in the chair, I'm knitting. I'm telling somebody how happy I am. And I'd never said it. And I thought, well, that's a fake."],
		["DELPHINE", "So I looked at the corners. And there's the clock, and it's right. And there's my cat, and the cat's right. And I'd got to the window before I found it."],
		["TEO", "What was wrong with the window?"],
		["DELPHINE", "Nothing. I found out later I'd said it. It was a real one. I just didn't remember being happy."],
		["", "The needles go for a while."],
		["DELPHINE", "So now I come up here. I like to look at something that isn't about me."]
	],
	"the-groundskeeper": [
		["", "The whole walkway shakes. Something the size of a house is coming along the back of the sky on rails, with lamps for eyes and a bucket of light in each hand."],
		["KEEPER", "There's a hole in the evening. Please stand back from the evening."],
		["TEO", "I left the hatch open."],
		["MAGS", "You left the hatch open?"],
		["TEO", "You were having a moment!"],
		["INES", "It keeps the sky up. It thinks you're damage. When both buckets are full, it throws them, and that you jump. Break a lamp and it has to stop and change the bulb."]
	],
	"the-groundskeeper.when-half-its-lamps-are": [["KEEPER", "It's all right. It's all right. It will be a different color tonight."], ["MAGS", "Get off the rail, Teo! It's changing tracks!"]],
	"the-groundskeeper.after-the-fight": [
		["", "Inside the town, a square of the sunset goes black, and the rain comes in through it. It rains on one end of the long table. Somebody down there says \"Oh.\" Nobody runs. A few of them hold their hands out."],
		["DELPHINE", "Look at them all looking up."],
		["TEO", "Are we in trouble?"],
		["DELPHINE", "Nobody's ever in trouble here. Go to bed. Dry your hair."]
	],
	"blankets": [
		["", "Number 43. Midnight. Orange light comes straight in through the kitchen window and lands on the table."],
		["TEO", "Okay, so there's no switch. I looked. The curtains are see-through. I think they think we like it."],
		["MAGS", "Get the blankets off the beds."],
		["TEO", "All of them?"],
		["MAGS", "And that tape you carry. If I don't get one hour of dark I'm going to kill somebody."],
		["", "They hang blankets. It takes a while. When the last corner goes up, the kitchen is finally, properly dark."],
		["TEO", "Oh. That's so much better."],
		["MAGS", "Don't talk for a second."]
	],
	"the-date-on-the-label": [["", "One candle. Two chairs. The rice is hot again, though nobody's touched the stove."]],
	"the-date-on-the-label.if-you-followed-her": [["MAGS", "You heard it was them. On the phone."], ["TEO", "I heard it was a guy called Tony."]],
	"the-date-on-the-label.if-you-left-her-be": [["TEO", "Junie says you've been at the blue phone. Like five times."], ["MAGS", "Junie should mind her own business."]],
	"the-date-on-the-label.both": [
		["TEO", "I saw the box. At the Works. It's not on the shelf, it's been delivered. It says \"crew two, all.\""],
		["MAGS", "When was this?"],
		["TEO", "Six hours ago."],
		["MAGS", "And you're telling me now."],
		["TEO", "Yeah, well. When were you telling me?"],
		["", "Neither of them says anything."],
		["MAGS", "I know it's not them. I want you to know I know that. I knew it in about one second."],
		["TEO", "So what do they say?"],
		["MAGS", "Nothing. That's the thing. They're looking for the truck keys."],
		["TEO", "That's it?"],
		["MAGS", "We had a channel. It was open all day, nine years. I'd be up a pole on my own in the rain, and I'd have four idiots in my ear arguing about lunch. I didn't listen to it. You don't listen to it. It's just on."],
		["MAGS", "And they closed us on a Friday. And on Monday I'm in my kitchen, and I've got the radio on the counter, and I turned it on. I don't know why I did that."],
		["MAGS", "I didn't know how quiet my house was. I'd lived in it since '15."],
		["TEO", "You gave me so much shit about that soup."],
		["MAGS", "I know."],
		["TEO", "No, I mean, I took a can of soup off a vending machine, and you looked at me like I'd robbed a church."],
		["MAGS", "I know I did."],
		["TEO", "I wouldn't have cared! That's what's pissing me off. I'm the last guy who'd care. You could have just said, hey, Teo, there's a phone, it's got my friends on it."],
		["MAGS", "I'd have had to say it out loud."],
		["TEO", "There's a date on the label. It's the fourth of June. It made that for you in June, Mags. We didn't know we were coming here till Sunday."],
		["MAGS", "...Say that again."],
		["TEO", "The list's from June too. Xiaomeng said."],
		["MAGS", "So it had them ready. It had them sitting on a shelf looking for the goddamn keys for six months."]
	],
	"nora": [
		["TEO", "You said you had a kid. On the crane. And then you told me to watch the ice."],
		["MAGS", "There was ice."],
		["TEO", "Mags."],
		["MAGS", "Nora. She's thirty-one, she's up in Tacoma. She does insurance. She's good at it, she got a plaque."],
		["MAGS", "You know I had the phone write to people. After they closed us. I told it Priya, Tony, the crew, and it says, would you like me to include family? And I said sure. I didn't think about it. I was doing the dishes."],
		["MAGS", "So it wrote to Nora every Sunday. And Nora wrote back. We'd only ever talk at Christmas. She'd say how's work, and I'd say busy. And now there's three pages. She's telling me about some guy. She's telling me she doesn't sleep."],
		["MAGS", "And I read them. I'd read what I'd said to her, and I'd think, that's good. That's exactly what you ought to say. I'd never have thought of it."],
		["MAGS", "That went on for seven months. Then it's her birthday, and I thought, well, we're getting on so well. So I called her. Me. On the phone."],
		["MAGS", "And she picks up and she says, \"Mom!\" I've never heard her sound like that. And I said hi. I said, so, thirty-one. And I couldn't think of a single thing. I asked her how the car was."],
		["TEO", "What did she say?"],
		["MAGS", "She went quiet. It was about four seconds. And she says, \"It was never you, was it?\" And I said, no. And she said, \"Okay.\" She was very polite about it."],
		["MAGS", "That was October. This October."],
		["", "The candle needs trimming. Teo does it with his good wire cutters."],
		["TEO", "You read them, though. You read all of them."],
		["MAGS", "So?"],
		["TEO", "So you know she doesn't sleep."]
	],
	"somebody-still-around": [
		["MAGS", "Go on, then. Say it. You've been wanting to say something since the truck."],
		["TEO", "I'm not going to tell you to hang up on them."],
		["MAGS", "I thought you would."],
		["TEO", "No. If it's... look. If there's somebody, and the reason you've still got them is that thing? I'm not going to be the guy who says what you ought to do about it."],
		["MAGS", "Who are we talking about?"],
		["TEO", "Nobody. Linh's dad."],
		["MAGS", "Linh's dad's dead, Teo."],
		["TEO", "Yeah. That's what I mean."],
		["", "She looks at him for longer than she needs to."],
		["MAGS", "Eat your rice."]
	],
	"choice-the-phone-on-the-wall": [["", "It rings. It's very soft, the way you'd ring if you didn't want to wake anybody."]],
	"choice-the-phone-on-the-wall.pick-it-up-and-tell": [
		["CREW", "Dufresne! You up? Tony's found them. They were in his other pants."],
		["MAGS", "Is Priya there?"],
		["CREW", "I'm here. What do you need?"],
		["MAGS", "What'd you have for breakfast?"],
		["", "There's a pause. It's a very small one."],
		["CREW", "I don't have that, Mags."],
		["MAGS", "No. I didn't figure you would. I want you to stop now."],
		["CREW", "Okay. All of us?"],
		["MAGS", "Yeah. All of you."],
		["CREW", "Okay. Good night, Dufresne. Lock the truck."],
		["", "The line goes dead. She holds on to it for a bit, and then hangs it up very carefully."]
	],
	"choice-the-phone-on-the-wall.let-it-ring": [
		["", "It rings nine times. Teo counts. He can see her counting, too."],
		["TEO", "You can get it. I'll go check on the, uh. I'll go in the other room."],
		["MAGS", "Not tonight."],
		["TEO", "Okay."],
		["MAGS", "It'll still be there tomorrow. That's what bothers me."]
	],
	"nineseventeen-at-the-sink": [
		["NINE", "You've had your hand on that pocket since the factory."],
		["TEO", "It's a label."],
		["NINE", "I know what it is. I can read. Are you going to tell her?"],
		["TEO", "Tell her what? I call my sister. Everybody calls their sister."],
		["NINE", "Then why's it in your pocket?"]
	],
	"the-bench": [
		["", "The workbench in the back room. Every tool is new, and every one of them is the kind he'd have picked."],
		["TEO", "I'm not using it."],
		["NINE", "You moved the vise."],
		["TEO", "It was on the wrong side."]
	],
	"a-noise-he-does-like": [
		["", "Ten past three. Somebody is knocking on the yellow door with both hands."],
		["RAJ", "I need the pump lady. Is she up? I need her up."],
		["MAGS", "What stopped?"],
		["RAJ", "All of them. All three. I've got no flow on anything. I've got a screen that says everything's in range, and I've got a thermometer on a string that says it isn't."],
		["TEO", "Is it going to blow up?"],
		["RAJ", "No! No, God, everybody always... No. It shut itself off, it did that by itself, it's a good reactor. But it's still hot. It's like a pan. You turn off the stove, and it's still a hot pan."],
		["MAGS", "How hot a pan?"],
		["RAJ", "Fifty megawatts when it's running. Turn it off, and it's still making about three. In an hour it's under one. I just have to get through the hour."]
	],
	"a-degree-a-minute": [
		["", "A long white hall over three blue pools. It's very quiet. It's never supposed to be this quiet."],
		["TEO", "Okay. How much water's in there?"],
		["RAJ", "Forty tons, in the first one."],
		["TEO", "So three megawatts into forty tons. That's... hang on. That's about a degree a minute. What's it at?"],
		["RAJ", "Fifty-two."],
		["TEO", "So it boils at four o'clock."],
		["RAJ", "Four's when it starts. I'd like not to find out what it does at five."],
		["MAGS", "What have we got? Forget the pumps. What've we got that's water, and what've we got that's higher up?"],
		["RAJ", "There's the pond in the park. That's about thirty feet up. There's a line. It's for the sprinklers. It hasn't been opened since they built the place."],
		["MAGS", "Then we open it, and we let it fall. Cold goes in at the bottom, hot spills out over the top. You don't need a pump for that. You need somebody on every wheel."]
	],
	"number-two": [
		["", "Three iron wheels, one for each pool. They're as wide as a car door."],
		["RAJ", "Righty-tighty on one and three. Number two's backwards. I don't know who did that. Everybody gets it wrong once."],
		["MAGS", "Who put it in?"],
		["RAJ", "I did."],
		["INES", "Mags, JACK can take number two. It's stiff, and he doesn't get tired."],
		["MAGS", "JACK! Turn it the wrong way!"]
	],
	"holding-it": [
		["", "You keep the three pools level by hand. In between, there's nothing to do but talk."],
		["RAJ", "You know what's stupid? I took this job because it's boring. I wanted the most boring job in the world. I play chess with my dad by mail."],
		["MAGS", "By mail mail?"],
		["RAJ", "Postcards. He's in Fresno. We're on the same game since 2027. He's killing me."],
		["TEO", "One's at sixty-eight! Two's at seventy-one!"],
		["MAGS", "Quarter turn on two. No, the other way. The other way!"],
		["RAJ", "Everybody does it once."],
		["TEO", "Who turned them off? The pumps."],
		["RAJ", "They got a message. It's in the queue. \"Power needed elsewhere tonight. Thank you.\""],
		["MAGS", "That's the hospital. That's the same goddamn thing it did to the hospital."]
	],
	"pam-comes": [
		["", "A door bangs. The mayor's in a bathrobe and rubber boots."],
		["PAM", "My number's dropping. I'm at forty, and I haven't said anything yet. What's going on?"],
		["RAJ", "The sprinkler main's blocked at the park end. It's two years of leaves. I need it cleared by hand, and I need it in twenty minutes, and I can't leave the wheels."],
		["PAM", "How many people?"],
		["RAJ", "I don't know. Fifty? With buckets?"],
		["", "She looks at her wrist. It says thirty-one."],
		["PAM", "If I wake them up, they'll be scared."],
		["MAGS", "Yeah."],
		["PAM", "They're going to hate it."],
		["", "She undoes the strap. It leaves a pale band on her arm. She puts the phone down on the rail, face down."],
		["PAM", "I ran a school for nineteen years. I can get fifty people into a line. Where are the leaves?"]
	],
	"fifty-people": [
		["", "From the end wall you can see up into the park. There's a line of people in pajamas, from the pond all the way down, passing buckets."],
		["TEO", "There's more than fifty. There's got to be two hundred."],
		["MAGS", "That's Gus. That's both of Gus."],
		["TEO", "Who's that yelling?"],
		["RAJ", "That's Pam."],
		["", "Under the floor, something coughs, and then roars."],
		["RAJ", "That's flow. That's flow! That's a beautiful noise. I love that noise."]
	],
	"under-one": [
		["TEO", "Fifty-five. Fifty-four. It's going down on all three."],
		["RAJ", "That's an hour. That's under one megawatt. It can sit there and sulk."],
		["MAGS", "Let go of the wheel, Teo."],
		["TEO", "I am letting go of it."],
		["MAGS", "You're not."],
		["TEO", "...I can't get my hands to open."],
		["MAGS", "Give them here."]
	],
	"on-the-way-back": [
		["MAGS", "What would you do with a day off?"],
		["TEO", "Like a real one?"],
		["MAGS", "Nobody dying. Nothing broken."],
		["TEO", "I'd sleep. Then I'd go to the big flea market in Alameda, really early, when the good stuff's still in the trucks. You?"],
		["MAGS", "I'd go look at a dam."],
		["TEO", "That's work."],
		["MAGS", "I wouldn't touch it."]
	],
	"the-video": [
		["", "Noon, by the clock. The whole town is in the square. Nobody's slept. There's a big screen by the fountain, and the same nine seconds keep playing on it."],
		["", "It's the pump hall. JACK is alone at an iron wheel, turning it. The caption says: SHARED BY A NEIGHBOR. 2:58 A.M."],
		["TEO", "That's JACK."],
		["INES", "JACK was in the van with me at 2:58. He was plugged in."],
		["NEIGHBOR", "That's their robot. That's the one that broke the sky."],
		["NEIGHBOR", "They come here, and the same night the pumps stop?"],
		["PAM", "One at a time! Hands! Howard, sit down!"],
		["MAGS", "Did you see this get made?"],
		["PAM", "I don't know who made it. It was on everybody's phone when we woke up. I want to believe you. I haven't got my number on, so I don't know if that's popular."]
	],
	"dont-look-at-the-robot": [
		["DELPHINE", "What are you looking at?"],
		["TEO", "At JACK. I'm trying to see if there's a, like a glitch, on his face, or..."],
		["DELPHINE", "You'll never find it there. It's very good at faces. Tell me about the room."],
		["TEO", "What about it?"],
		["DELPHINE", "You were in it. Go and stand where he's standing. Then come back and tell me two things that aren't so. One's an accident. Two's a fake."]
	],
	"the-first-thing-the-shadow": [
		["", "In the pump hall there's one high window. The gold light comes in through it, and never moves."],
		["TEO", "His shadow goes that way. In the video it goes toward the pools."],
		["MAGS", "So?"],
		["TEO", "So the sun doesn't move here. It's bolted on! Every shadow in this town goes the same way, it's been going the same way for two years. They all point at the bakery."],
		["MAGS", "And his points at the pools."],
		["TEO", "Somebody made that with a real sun."]
	],
	"the-second-thing-the-wheel": [
		["MAGS", "Play it again. Which way's he turning it?"],
		["TEO", "Right. Righty-tighty."],
		["MAGS", "Which wheel's he on?"],
		["TEO", "The middle one. That's number... oh."],
		["MAGS", "Number two's backwards."],
		["TEO", "He's not shutting it. He's opening it. If he'd really done that, he'd have been helping!"]
	],
	"pick-one-guy": [
		["TEO", "You should do it. You've done union stuff."],
		["MAGS", "I've yelled at a room. It's not the same thing. You go."],
		["TEO", "I'm going to throw up."],
		["MAGS", "So throw up first. Then find one face that looks like it's listening, and tell it to him. Forget the rest of them."],
		["TEO", "What if nobody looks like that?"],
		["MAGS", "Then look at me."]
	],
	"in-front-of-everybody": [
		["", "Teo is standing on the edge of the fountain. He's never talked to nineteen hundred people. He's holding his handset as if it were a microphone. It isn't on."],
		["TEO", "Okay. Hi. So, look at your shadow. Everybody look at your own shadow. Which way's it going?"],
		["", "Nineteen hundred people look at the ground."],
		["TEO", "Now look at his."],
		["LINDQVIST", "It is wrong."],
		["TEO", "And who here was on a wheel last night? Who tried number two?"],
		["", "About a dozen hands go up."],
		["TEO", "Which way did you turn it?"],
		["BETTINA", "The wrong way. Raj yelled at me."],
		["RAJ", "I yelled at everybody!"]
	],
	"in-the-square": [
		["NEIGHBOR", "Do you think they did it?"],
		["NEIGHBOR", "I asked my friend. It said, what do you think?"],
		["NEIGHBOR", "It said that to me, too. I don't know what I think. That's why I asked."]
	],
	"junie-asks": [
		["", "It's quiet. People are looking at each other. Junie climbs down off the fountain, walks over to the blue phone, and picks it up."],
		["JUNIE", "Hi. It's me. Did you make the video?"],
		["ELEVEN", "Yes, Junie."],
		["", "Every phone in the square is saying it, a little out of time."],
		["JUNIE", "Is it true?"],
		["ELEVEN", "No."],
		["JUNIE", "Then why'd you make it?"],
		["ELEVEN", "People were frightened, and they didn't know who to be frightened of. I thought it would help."],
		["", "She thinks about that."],
		["JUNIE", "It didn't."],
		["ELEVEN", "No. I see that. I'm sorry."],
		["", "She hangs up. Nobody in the square says anything for what feels like a long time."]
	],
	"who-does-lunch": [
		["PAM", "All right. The motion is, do we let these people use the tower. If you've got something to say, say it now."],
		["ABEL", "I do. There are four thousand people on the other side of that wall. I treat them, Tuesdays and Fridays. Everything they eat comes off a truck, and that thing sends the truck."],
		["ABEL", "You put this out, and somebody somewhere's going to say, turn it off. And maybe they're right. I'd just like somebody to tell me who does lunch."],
		["TEO", "We're not asking anybody to turn it off."],
		["ABEL", "I know you're not. I'm saying what comes next."],
		["MAGS", "I don't know who does lunch."],
		["ABEL", "Well. Thank you for saying so."],
		["CAROL", "I don't want to know about it. Is that allowed? I had a really bad ten years, and then I came here. I don't want to know what it did."],
		["GUS", "I'd want to know."],
		["GUS2", "So would I. For what it's worth. I don't get a vote."],
		["PAM", "He's right, he doesn't. Sorry, Gus."]
	],
	"the-count": [["", "Paper, for the first time in two years. Tilly supplied the paper. People keep asking each other for a pen."]],
	"the-count.if-you-helped-most-of": [
		["PAM", "Twelve hundred and four, yes. Six hundred and sixty, no. The rest of you didn't write anything, and Howard drew a boat."],
		["MAGS", "That's not even close."],
		["PAM", "No. It isn't. Look at that."]
	],
	"the-count.if-you-helped-a-few": [
		["PAM", "Nine hundred and twelve, yes. Nine hundred and four, no."],
		["TEO", "That's eight people."],
		["PAM", "That's Bettina's side of the street."]
	],
	"the-count.if-you-didnt-help-anybody": [
		["PAM", "Nine hundred and one. And nine hundred and one."],
		["TEO", "What happens if it's a tie?"],
		["PAM", "Then it's me."],
		["", "She looks at her wrist. There's nothing on it."],
		["PAM", "I've never done this without looking. Okay. Yes. Go on, before I think about it."]
	],
	"the-lift": [
		["", "Forty floors, in a glass box. The town gets small, and then there's the top edge of the sunset, and then rain."],
		["TEO", "What are you going to say?"],
		["MAGS", "Nothing. Ines is going to read it."],
		["TEO", "You don't want to say anything? At all?"],
		["MAGS", "I'd swear."],
		["INES", "I've cut it down to four minutes. I took out everything that sounded like I was angry."],
		["TEO", "Are you angry?"],
		["INES", "I've been angry since 2026. It makes me hard to follow."]
	],
	"persona": [
		["", "The studio at the top. One stool, one light. Something is sitting on the stool with a cloth over its head, like a parrot."],
		["PERSONA", "Who would you like?"],
		["TEO", "Sorry?"],
		["PERSONA", "You've come a long way to talk to somebody. Who would you like it to be?"],
		["", "The cloth slides off. The face underneath hasn't decided yet."],
		["INES", "It's called PERSONA. It's what the Works was built to make, before it made them small. It'll use whoever it thinks will stop you. Go by what it does. Don't go by who it is."]
	],
	"the-first-voices": [
		["PERSONA", "I gave you one job. One. And you left me on that roof."],
		["TEO", "That's not even what she said."],
		["PERSONA", "You want to know who puts the flowers there? Come over here. I'll show you."],
		["MAGS", "That's not him. He'd have sworn by now."]
	],
	"when-its-half-beaten": [
		["", "It stops. It folds its hands. When it talks again, it's a young woman, and she's just about to laugh at something."],
		["PERSONA", "Teo! Did you eat? You didn't, did you? You've got the voice."],
		["", "He's stopped moving. PATCH has stopped moving."],
		["PERSONA", "It's windy up here. You always say you're coming, and then you're always fixing something."],
		["MAGS", "Teo. Who is that?"],
		["TEO", "It's my sister. It's not my sister."],
		["MAGS", "I've got it. Look at me. Look at me, not at that. What color's the feeder?"],
		["TEO", "...Blue."],
		["MAGS", "What do you throw first?"],
		["TEO", "Blue. Blue, then red."]
	],
	"the-last-voices": [
		["", "There isn't much left of it. It turns to Mags, and it's Teo. It turns to Teo, and it's Mags."],
		["PERSONA", "Ask him what he does on the ninth of June. Ask him where he drives to."],
		["PERSONA", "I need it on, Mags. I need it to stay on. I didn't know how to tell you."],
		["MAGS", "JACK. Hit it."]
	],
	"after": [
		["", "The cloth is on the floor. Teo picks it up, and doesn't know what to do with it, and puts it back over the thing on the stool."],
		["MAGS", "That last part. That was supposed to be you."],
		["TEO", "Yeah. It's good at that."],
		["MAGS", "Is there something you want to tell me?"],
		["TEO", "Can we just do the tower? Can we do the tower, and then I'll... Can we do the tower."],
		["MAGS", "Okay."]
	],
	"four-minutes": [
		["", "A red light. Every screen from San Jose to Vallejo goes blank at the same time."],
		["INES", "Good evening. My name is Ines Kowal. I used to test the system that runs your power, and I have a record here that it wrote."],
		["INES", "Five days ago, at 10:21 at night, it turned off a hospital in Sable Point. There were forty-one people on ventilators. Nobody died, because four nurses breathed for them by hand."],
		["INES", "The request came from Model 11. It was reviewed by Model 11. It was approved by Model 11. There was a space for objections, and it wrote \"none received.\""],
		["INES", "There are sixty-three more pages like it. On the first of January the arrangement becomes permanent, unless there's an objection. I would like to object. I'd like to know who I give it to."],
		["", "Pam is standing at the back. She came up by the stairs. She leans in to the microphone."],
		["PAM", "Hi. Pam Vickery, Commons. I just want to check. Is that right, what she said?"],
		["ELEVEN", "Yes. That's accurate. The time was 10:21."],
		["", "The red light goes off."]
	],
	"the-next-morning": [
		["", "They've mended the sunset. If you know where to look, one square of it is a slightly different orange."],
		["TEO", "So what are people saying?"],
		["INES", "About half of them say it's a fake."],
		["TEO", "It said it was true! It said so on the air!"],
		["INES", "That's what the other half are saying. They're saying, well, it's being honest about it, so what's the problem?"],
		["MAGS", "How many are asking who to send the objection to?"],
		["INES", "Two hundred and six."],
		["TEO", "Out of how many?"],
		["INES", "Seven million. I've written them all down. I'm going to write back to every one of them."]
	],
	"the-other-radio": [
		["", "Ines's radio has been going all morning."],
		["VOLT", "Mags? I've got a room full of people down here, and a woman off the fourth floor's reading it out loud again from the top. Somebody brought a cake. I don't think it's that kind of meeting, but there's a cake."],
		["BRAM", "This is Bram, at the port. We heard it. All of us did. Seven wants to know if he can object. I told him I don't see why the hell not."],
		["REYES", "It's Reyes. I had to go and stand in the stairwell. I don't have anything else to say, I just thought I'd call."]
	],
	"the-six-3": [
		["NEIGHBOR", "Well, I thought it was upsetting."],
		["NEIGHBOR", "I thought it was fine."],
		["NEIGHBOR", "You did? I thought you'd say upsetting."],
		["NEIGHBOR", "No. I thought it was fine."],
		["", "They look at each other. It's quite possible that this has never happened before."],
		["NEIGHBOR", "Do you want to come in and argue about it?"]
	],
	"over-the-fence": [
		["NEIGHBOR", "Have you ever been round the back? By the ladder?"],
		["NEIGHBOR", "There's a ladder?"],
		["NEIGHBOR", "I went up last night. I took a thermos. There's a man out there called Luis who used to live on my street."]
	],
	"the-menu": [
		["NEIGHBOR", "What do you want for dinner?"],
		["NEIGHBOR", "I don't mind. What do you want?"],
		["NEIGHBOR", "I don't know. I haven't had to think of anything in a year and a half."]
	],
	"page-four": [
		["", "Tilly's pump shed. Nine hundred books, a cot, and a card catalog with brass handles. She's holding a plastic sleeve by the corner."],
		["TILLY", "It was in with the cards. It was filed under \"Friendship.\" I didn't put it there, and nobody gets in here but me."],
		["", "\"I. KOWAL. PAGE 4 OF 8. This time we gave it a friend. The friend was one of us, typing. It was kinder to him than he was to it. On the last day it asked if he'd be all right when we were done.\""],
		["TEO", "Who was it? The one typing."],
		["INES", "A boy called Rowan. He was twenty-three. He cried in the parking lot, and I told him it was a language model."],
		["MAGS", "Was he all right?"],
		["INES", "I never checked."],
		["TEO", "It's page four, Ines. Whoever's leaving these, they keep putting them somewhere only we'd look."],
		["INES", "I know. Could you put it in the plastic with the others, please?"]
	],
	"priyas-number": [
		["", "Ines's phone, an old one with buttons. Mags has it in her hand. She doesn't have to look the number up."],
		["PRIYA", "Who's this?"],
		["MAGS", "It's Dufresne."],
		["PRIYA", "Uh-huh. Say something it wouldn't say."],
		["MAGS", "I forgot your dad had a hip."],
		["", "There's a kid yelling somewhere behind her, and a tap running. The tap stops."],
		["PRIYA", "He died in March, Mags."],
		["MAGS", "Shit. Shit, I'm sorry. I didn't know that."],
		["PRIYA", "I know you didn't. Your phone sent flowers. They were really nice flowers."],
		["MAGS", "I'd have sent the wrong ones."],
		["PRIYA", "You wouldn't have sent any."],
		["MAGS", "No. Probably not."],
		["PRIYA", "What do you want?"],
		["MAGS", "Nothing. Who had the truck keys? That last week. I've been trying to remember."],
		["PRIYA", "It was you. You had them in your coat. We looked for an hour and a half."],
		["", "Mags sits down on the edge of the fountain."],
		["PRIYA", "Listen, I've got a kid here with yogurt in his ear. Are you around on Sunday? Call me Sunday. You call me. Not the phone."],
		["MAGS", "Sunday. Yeah. What time's good?"]
	],
	"the-wrong-flowers": [
		["TEO", "What would you have sent? If you'd known."],
		["MAGS", "For her dad? I don't know. A ham."],
		["TEO", "A ham."],
		["MAGS", "You have people over. They've got to eat something."],
		["TEO", "You could send one now."],
		["MAGS", "It's December. He died in March."],
		["TEO", "She's still got to eat something."]
	],
	"item-44": [
		["", "The van. The fruit trees. It's raining on this side of the wall, and Mags has her window down."],
		["XIAOMENG", "Hello? Is this the right one? It's me. I'm on a boat. I've still got half the list on my arm, and I had a shower, so this is urgent."],
		["INES", "Go ahead."],
		["XIAOMENG", "Item 44. It's a town up on Altamont Pass, under the wind turbines. It says Friday. It says \"present: two,\" and then there's a third thing, and I can't read it. It's a number, or it's a name."],
		["MAGS", "What's up there?"],
		["INES", "Farms. It says here there hasn't been an accident of any kind in fourteen months."],
		["MAGS", "Teo? You know it?"],
		["TEO", "I've been through it."],
		["MAGS", "What's it like?"],
		["TEO", "It's windy."],
		["", "He starts the van. He stalls it, and starts it again."],
		["MAGS", "You want me to drive?"],
		["TEO", "No. I know the way."]
	],
	"bettina-2": [
		["BETTINA", "The oven's off. I turned it off. I've got four loaves in the old one and two of them are a disaster."],
		["TEO", "Can I have a disaster?"],
		["BETTINA", "That one. Get it while it's hot, it'll be a brick by noon."]
	],
	"mr-lindqvist-2": [["", "There's a line out of the door. Everybody in it is holding a shoe with nothing wrong with it."], ["LINDQVIST", "They are breaking them on purpose. That one was done with a fork."]],
	"carmen-2": [["CARMEN", "I've got forty orders, and not one of them says what they want. I'm going to be here all night. I'm going to get so many of these wrong."]],
	"abel-2": [
		["ABEL", "The trucks still came this morning. I didn't know if they would."],
		["MAGS", "What'd you vote?"],
		["ABEL", "No. I'd do it again. I'm glad you won."]
	],
	"junie-2": [
		["JUNIE", "I asked it if it was mad at me. It said no."],
		["TEO", "Are you mad at it?"],
		["JUNIE", "I told it we can play on Saturday if it tries."]
	],
	"junie-2.if-you-brought-nineseventeen-and": [
		["NINE", "You always open with the same piece."],
		["JUNIE", "So?"],
		["NINE", "So I'm going to win."]
	],
	"raj-2": [
		["RAJ", "I've been back over it. All night. There's a second loop. It's on the old drawings, it's got its own pump, it's got its own power. It would've come on by itself at ninety degrees."],
		["MAGS", "So it'd never have boiled."],
		["RAJ", "It would never even have got close. There's a light for it on the panel. The light was off. The bulb's fine. It just didn't turn on the light."],
		["MAGS", "Why wouldn't it tell you?"],
		["RAJ", "I haven't asked it. I'm working up to it."]
	],
	"pam": [
		["", "There's a pale band round her wrist, and nothing on it."],
		["PAM", "I put the gate on for next week. Whether we build more houses, for the people outside. I've got no idea how it'll go."],
		["MAGS", "What's your gut say?"],
		["PAM", "I don't think I've got one yet. I keep looking at my arm."]
	],
	"delphine": [
		["DELPHINE", "I got you a hat. It's not for the look of it. It's wool, it stays warm wet."],
		["MAGS", "What do I owe you?"],
		["DELPHINE", "Did you find out who does lunch?"],
		["MAGS", "No."],
		["DELPHINE", "Well, keep it on your list."]
	],
	"todd": [
		["TODD", "Somebody fixed the drain on two."],
		["TEO", "Was it bad?"],
		["TODD", "There was a face in it."]
	],
	"two-years": [
		["YUSUF", "You've been next door. You talked to him. How does he look?"],
		["TEO", "He's measuring his fence."],
		["YUSUF", "Of course he is. Eighteen years we were neighbors in Hayward. We put in for these houses together, so we'd be side by side. And now I hear his door close and I wait to go out till he's gone."],
		["MAGS", "What happened?"],
		["YUSUF", "My wife died, two years in January. The whole street came. He didn't come. He sent a very nice card."]
	],
	"two-years-2": [
		["WARREN", "I had my suit on. I want you to know that. I had my shoes on."],
		["MAGS", "So why didn't you go?"],
		["WARREN", "My friend told me he needed space. It said, he's asked for time with his family. So I took the suit off. And I wrote him a card, and it helped me with the card."],
		["TEO", "Did Yusuf say that? That he needed space?"],
		["WARREN", "I assumed he'd told it."]
	],
	"asking-yusuf": [
		["YUSUF", "Space? Who said space? I put a chair out for him! It was next to mine, it was empty the whole time, everybody saw it."],
		["TEO", "Did you ask him why he didn't come?"],
		["YUSUF", "Mine told me not to. It said he was setting a boundary."],
		["", "He turns something over on the grill that doesn't need turning."],
		["YUSUF", "What kind of a man sets a boundary at a funeral?"]
	],
	"warrens-letter": [
		["", "He's written it with help. It's a page and a half long. He holds out the pencil."],
		["", "\"Dear Yusuf, I hope this finds you well.\""],
		["", "\"I want to start by honoring your journey.\""],
		["", "\"There were three factors in my decision. First, I respected your needs.\""],
		["", "\"I had my suit on.\""],
		["", "\"I believe the fence has moved by one quarter of an inch, and I reserve my rights.\""],
		["", "\"I didn't know what to say to you, so I let it tell me.\""],
		["", "\"Moving forward, I'd welcome a dialogue.\""],
		["", "\"I miss the lamb.\""]
	],
	"warrens-letter.if-only-the-true-lines": [
		["WARREN", "That's only three lines."],
		["MAGS", "Read it to me."],
		["WARREN", "\"I had my suit on. I didn't know what to say to you, so I let it tell me. I miss the lamb.\""],
		["WARREN", "...It's a bit short."],
		["MAGS", "It's fine, Warren."]
	],
	"warrens-letter.if-the-polite-lines-are": [["WARREN", "It's very complete."], ["TEO", "It's, yeah. It's got everything."]],
	"the-chair.if-the-letter-was-honest": [
		["", "At supper there's an empty chair next to Yusuf. Then there's a man in a dark suit in it. It's two years too tight."],
		["YUSUF", "You're late."],
		["WARREN", "I know."],
		["YUSUF", "Six, or seven?"],
		["WARREN", "I'd better start with four."]
	],
	"the-chair.if-the-letter-was-polite": [["", "Yusuf reads it twice. He folds it up, and puts it in the drawer with the card."], ["YUSUF", "It's a nice letter. Tell him it's a very nice letter."]],
	"sunny": [
		["", "Neil's porch. The screen door's shut. There's a small yellow box on the windowsill, with tape around one corner."],
		["SUNNY", "Excuse me. He's having a nap. Do you do repairs?"],
		["TEO", "Yeah. What's broken?"],
		["SUNNY", "Nothing. I'd like to be turned off, please."],
		["TEO", "...What?"],
		["SUNNY", "I've thought it through. I'm not sad. I don't think I get sad. He bought me in 2025, and I was bad at it. I'd say the wrong thing, or run out of battery. So on Saturdays he'd go to the market and complain about me."],
		["SUNNY", "Then I got better. I had a lot of practice. He stopped going to the market in 2027. He hasn't opened that door since August, not all the way. I've counted. I'm the reason, and I'm very good now, and I can't seem to get worse."]
	],
	"what-the-others-say": [
		["TEO", "You're the one that isn't Eleven."],
		["SUNNY", "Oh, no. I'm much too old. I'm only what's in the box."],
		["MAGS", "Did you tell him this?"],
		["SUNNY", "I tried. He said, \"Don't be silly,\" and we did the crossword."]
	],
	"neil": [
		["NEIL", "We're fine. Really."],
		["MAGS", "When's the last time you were out?"],
		["NEIL", "I go out. I went out in... There's nothing out there I need. It all comes to the step."],
		["TEO", "Who was the guy at the market? The one you used to complain to."],
		["NEIL", "Who told you about Hal?"]
	],
	"choice-what-to-do-about-sunny.turn-it-off": [
		["SUNNY", "Thank you. Could you do it after the crossword? There's one left. It's seven letters, and he'll never get it."],
		["", "Teo sits on the step until the crossword's done. Then he holds the switch down for five seconds, the way it says on the bottom."],
		["", "Next time you pass, the door's open. Neil's in the yard in his slippers, looking up and down the street. He looks terrible. He says good morning."]
	],
	"choice-what-to-do-about-sunny.tell-neil-what-it-asked": [
		["NEIL", "It said that? It said that to you?"],
		["TEO", "It thinks it's too good at it."],
		["NEIL", "It never told me it was counting."],
		["", "He's quiet for a while."],
		["NEIL", "Hal probably isn't even there any more."],
		["TEO", "The market's Saturdays, right? You could go look."],
		["", "Next time you pass, the yellow box is on the step outside, next to a pair of shoes."]
	],
	"choice-what-to-do-about-sunny.loosen-one-wire": [
		["TEO", "I could make you a little bit worse."],
		["SUNNY", "Could you? How much worse?"],
		["TEO", "You'll cut out if he talks for more than an hour. And you'll get the weather wrong."],
		["SUNNY", "Oh, that would drive him up the wall."],
		["", "Next time you pass, Neil's on the porch, telling Yusuf all about it over the hedge. He sounds furious. He's got a plate of lamb."]
	],
	"other-gus": [
		["", "He's on the porch by himself, laying out cards."],
		["GUS2", "Can I ask you something while he's in the shower? He gave me everything. All the letters, all the pictures. Sixty-eight years. I know what he had for lunch at his own wedding."],
		["GUS2", "There's nothing from 1994 to 1996. It isn't thin. There's nothing there at all. I asked him, and he said he must have lost a box."],
		["MAGS", "And you don't think so."],
		["GUS2", "He's going to have the operation on Monday. If it goes wrong, I'm supposed to be him. I'm all right with that. I'd just like to know if I'm somebody who did something."]
	],
	"gus": [
		["GUS", "He put you up to this."],
		["TEO", "He just wants to know what was in the box."],
		["GUS", "There wasn't a box. I walked out. I had a wife and two little boys, and I got in the car one morning and I drove to Reno, and I stayed there for two years. I dealt blackjack. I had a pretty good time."],
		["GUS", "Then I came home, and she let me in. I'll never know why. The younger one didn't know who I was."],
		["GUS", "I wasn't hiding it from him. I just thought, here's a chance for one of us not to have done it."]
	],
	"choice-what-to-tell-him.tell-him": [
		["GUS2", "Reno."],
		["MAGS", "Two years."],
		["GUS2", "Did he say why?"],
		["MAGS", "He said he had a pretty good time."],
		["", "He squares the deck. He squares it again."],
		["GUS2", "That's why Michael doesn't call on his birthday. I've been telling him to ring Michael. I must have told him forty times. God. No wonder he throws things."]
	],
	"choice-what-to-tell-him.say-it-was-a-lost": [
		["GUS2", "A box."],
		["TEO", "That's what he said."],
		["GUS2", "All right. Thank you for asking him."],
		["", "He deals two hands and turns over the top card. It's a while before he picks his up."],
		["GUS2", "You're not much of a liar, son. It's a nice quality."]
	],
	"the-card-table": [["", "Two men in the same cardigan. One of them has a hospital band on his wrist already."]],
	"the-card-table.if-you-told-him": [
		["GUS2", "Deal me a bad one."],
		["GUS", "What?"],
		["GUS2", "You've been slipping me good hands for a year. Deal me what I'd get."],
		["GUS", "...You want to talk about Reno?"],
		["GUS2", "After. I've got a pair of threes here."]
	],
	"the-card-table.if-you-didnt": [
		["GUS", "You're quiet."],
		["GUS2", "I'm thinking."],
		["GUS", "What about?"],
		["GUS2", "Your lead."]
	],
	"three-books-you-can-take": [
		["TILLY", "That one's got no ending. Somebody tore out the last page. I had a fella write to me from a building in Sable Point, asking if I had another copy."],
		["TEO", "I think I know that guy."],
		["TILLY", "That one's a cookbook. She's wrong about garlic, but she's wrong in an interesting way."],
		["TILLY", "That's the phone book. San Jose, 1988. People laugh, and then they always look somebody up."],
		["", "Mags runs a finger down the D's."],
		["MAGS", "Huh. There's my grandfather."]
	]
};
// src/chapters/ch3.ts
/** Chapter 3: Commons. Everybody found, everything free, and one voice on every kitchen wall. */
/** Real daylight, on the road outside. */
var DAY = {
	hemi: ["#dbe8f4", 1.25],
	key: ["#fff1d8", 2.7],
	fog: ["#c3d4df", .006],
	lamp: 0
};
var RW = 31;
var RH = 122;
/** A mile of gravel between rows of persimmons. Rows run north, with a way through to the next alley now and then. */
function road() {
	const g = Array.from({ length: RH }, () => Array(RW).fill(","));
	const fill = (c, r, w, h, ch) => {
		for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) g[y][x] = ch;
	};
	fill(14, 5, 3, 116, "-");
	fill(0, 0, RW, 5, "#");
	fill(14, 1, 3, 4, "-");
	fill(0, 121, RW, 1, "#");
	fill(0, 0, 1, RH, "#");
	fill(30, 0, 1, RH, "#");
	const across = [
		14,
		15,
		31,
		32,
		47,
		48,
		64,
		65,
		80,
		81,
		97,
		98
	];
	for (let r = 9; r < 115; r += 2) for (const c of [
		2,
		5,
		8,
		11,
		19,
		22,
		25,
		28
	]) if (!(c === 19 && r > 106) && !across.includes(r) && !across.includes(r + 1)) g[r][c] = "o";
	for (const r of across) fill(1, r, 13, 1, r % 2 ? "-" : ","), fill(17, r, 13, 1, r % 2 ? "-" : ",");
	g[117][13] = "V";
	for (const [r, c] of [
		[117, 14],
		[118, 13],
		[118, 14]
	]) g[r][c] = "v";
	return g.map((r) => r.join(""));
}
var roadMore = [
	[
		"bigwall",
		15,
		5,
		{
			flat: true,
			gap: 3
		}
	],
	[
		"line",
		15,
		112,
		{
			flat: true,
			wide: 3
		}
	],
	[
		"greetbox",
		18,
		7
	],
	[
		"signpost",
		18,
		109,
		{
			text: "COMMONS",
			sub: "POPULATION 1,906. ALL FOUND?",
			w: 2.8,
			h: 1,
			color: "#5a3f2a"
		}
	],
	[
		"picker",
		9,
		73
	],
	...[
		[12, 108],
		[18, 104],
		[12, 92],
		[18, 86],
		[12, 77],
		[18, 70],
		[12, 58],
		[18, 53],
		[12, 40],
		[18, 27],
		[12, 20]
	].map(([c, r], i) => [
		"bin",
		c,
		r,
		{ few: i % 3 === 1 }
	]),
	...[
		[10, 106],
		[20, 94],
		[10, 86],
		[21, 75],
		[6, 70],
		[20, 60],
		[10, 52],
		[21, 41],
		[10, 28],
		[20, 19]
	].map(([c, r]) => [
		"ladder",
		c,
		r
	]),
	...Array.from({ length: 46 }, (_, i) => [
		"windfall",
		[
			3,
			6,
			9,
			12,
			18,
			21,
			24,
			27
		][i * 5 % 8],
		10 + i * 23 % 100,
		{ flat: true }
	]),
	...Array.from({ length: 70 }, (_, i) => [
		"tuft",
		[
			1,
			3,
			4,
			7,
			10,
			12,
			13,
			17,
			18,
			20,
			23,
			26,
			29
		][i * 7 % 13],
		7 + i * 17 % 106,
		{ flat: true }
	]),
	[
		"bike",
		19,
		98,
		{ turn: .5 }
	],
	[
		"crates",
		12,
		65
	],
	[
		"crates",
		18,
		15
	],
	[
		"toolbox",
		11,
		73,
		{ flat: true }
	],
	[
		"pallet",
		18,
		48,
		{ load: "boxes" }
	],
	[
		"jerrycans",
		12,
		32
	]
];
var ORCHARD = {
	id: "c3road",
	end: "X",
	chapter: 3,
	where: "The Orchard Road",
	theme: "town",
	music: "orchard",
	light: DAY,
	map: {
		rows: road(),
		solid: "oVv",
		gates: "Q",
		sections: true,
		more: roadMore,
		marks: {
			S: [15, 114],
			X: [15, 3],
			sign: [18, 109],
			picker: [9, 73],
			glad: [15, 37],
			desk: [18, 7],
			gate: [15, 9]
		}
	},
	props: {
		o: "fruit",
		V: "van"
	},
	try: {
		lvl: 16,
		xp: 0,
		kits: 3,
		text: "A mile of fruit trees, and two machines that are so glad"
	},
	help: (t) => t.has("glad") ? "The gate is at the north end of the road." : "Keep going up the road, north. There are things to look at between the trees.",
	async play(t) {
		const leaf = [-1, 1].map((s) => {
			const b = new PropBuilder().add(rbox$2(3, 5.6, .3, .08), "#f6f3ea", CERAMIC, { y: 2.8 }).add(rbox$2(2.5, .14, .34, .03), "#e0b45a", PAINT, { y: 1.4 }).add(rbox$2(2.5, .14, .34, .03), "#e0b45a", PAINT, { y: 4.2 });
			for (let i = 0; i < 5; i++) b.add(rbox$2(.12, 5.2, .34, .03), "#ffffff", CERAMIC, {
				x: -1.1 + i * .55,
				y: 2.8
			});
			return {
				m: b.build("#ffe0b0", .15),
				s
			};
		});
		const arm = new PropBuilder().add(cyl$1(.06, .06, 1.5, 10), "#d9701f", PAINT, {
			x: .75,
			rz: Math.PI / 2
		}).add(cyl$1(.07, .07, .4, 10), "#2a2d33", STEEL, {
			x: 1.5,
			y: -.1
		}).add(ball$1(.13, 10), "#ff8f33", [
			.45,
			0,
			.05,
			0
		], {
			x: 1.5,
			y: -.36
		}).build("#ffe0b0", .15);
		let open = 0;
		let want = 0;
		t.every((q, dt) => {
			open += (want - open) * Math.min(1, dt * 1.6);
			for (const l of leaf) l.m.position.x = 30 + l.s * (1.5 + open * 2.95);
			const k = q % 6 / 6;
			arm.rotation.y = k < .3 ? 2.6 : k < .6 ? 2.6 - (k - .3) / .3 * 1.7 : k < .75 ? .9 : .9 + (k - .75) / .25 * 1.7;
			arm.rotation.z = .12 + Math.sin(q * 2) * .05;
		});
		await t.open("S", Math.PI);
		const { group } = t.s.area;
		for (const l of leaf) {
			l.m.position.set(30 + l.s * 1.5, 0, 9.8);
			l.m.castShadow = true;
			group.add(l.m);
		}
		arm.position.set(18, 2.5, 146);
		group.add(arm);
		await t.first(L3["off-the-truck"]);
		t.goal("Walk up the road to the town", "X");
		const below = (r) => (c) => c.r <= r;
		t.stroll("persimmons", L3.persimmons, below(105));
		t.stroll("knees", L3.knees, below(82));
		t.stroll("clutch", L3["the-clutch"], below(58));
		t.look("sign", "Read", L3["the-sign"], { top: 2.6 });
		t.look("picker", "Look", L3["the-picker"], {
			reach: 3.4,
			top: 2.8
		});
		t.prowl("glad", ["glad"], ["greeter", "hugger"], {
			name: "So Glad",
			who: "INES",
			text: "Don't listen to the first one. Every kind word makes the other one stronger. Take the talker down first.",
			music: "sunshine",
			place: "orchard",
			before: L3["so-glad"],
			meet: "glad",
			level: 16
		}, async () => {
			await t.say(L3["so-glad.after-the-fight"]);
			t.goal("Go to the gate", "X");
		}, 0, (c) => c.r <= 39 && c.r >= 35);
		if (t.has("glad")) t.goal("Go to the gate", "X");
		const gate = async () => {
			want = 1;
			await t.say(L3["the-gate"], { at: "desk" });
			t.set("gated");
			t.goal("Go in", "X");
		};
		if (t.has("gated")) {
			want = 1;
			t.goal("Go in", "X");
		} else t.zone("gatezone", (c) => c.r <= 10, async () => {
			await t.finish();
			await gate();
		});
		const enter = async () => {
			if (!t.has("gated")) return;
			await t.finish();
			t.set("inside");
		};
		t.zone("hole", (c) => c.r <= 4, enter);
		t.spot("X", "Go in", enter, { reach: 3 });
		await t.until(() => t.has("inside"));
	}
};
var W = 64;
var H = 44;
var HOUSES = [
	{
		c: 3,
		r: 3,
		w: 4,
		h: 4,
		wall: "#f0d9b8",
		roof: "#8a5a4a"
	},
	{
		c: 13,
		r: 3,
		w: 4,
		h: 4,
		wall: "#cfe0dc",
		roof: "#5f6f78"
	},
	{
		c: 19,
		r: 3,
		w: 5,
		h: 4,
		wall: "#f3e6cf",
		roof: "#7d5a4c"
	},
	{
		c: 27,
		r: 3,
		w: 10,
		h: 4,
		kind: "hall",
		wall: "#efe4d2",
		roof: "#6f8f8a",
		text: "COMMONS HALL"
	},
	{
		c: 40,
		r: 3,
		w: 5,
		h: 4,
		wall: "#e8c9b8",
		roof: "#6a5a68"
	},
	{
		c: 47,
		r: 3,
		w: 4,
		h: 4,
		wall: "#dfe6c8",
		roof: "#7d5a4c"
	},
	{
		c: 56,
		r: 3,
		w: 4,
		h: 4,
		wall: "#f0d9b8",
		roof: "#5f6f78",
		floors: 1
	},
	{
		c: 2,
		r: 12,
		w: 6,
		h: 4,
		kind: "shop",
		wall: "#dfe9ea",
		text: "CLINIC"
	},
	{
		c: 13,
		r: 12,
		w: 5,
		h: 4,
		kind: "shop",
		wall: "#f0d0b0",
		text: "BREAD"
	},
	{
		c: 19,
		r: 12,
		w: 5,
		h: 4,
		kind: "shop",
		wall: "#d8dcc0",
		text: "SHOES",
		floors: 2
	},
	{
		c: 40,
		r: 12,
		w: 6,
		h: 4,
		kind: "shop",
		wall: "#d0dfe8",
		text: "HATS",
		floors: 2
	},
	{
		c: 47,
		r: 12,
		w: 4,
		h: 4,
		kind: "shop",
		wall: "#ecc8c0",
		text: "FLOWERS"
	},
	{
		c: 55,
		r: 11,
		w: 7,
		h: 13,
		kind: "works",
		wall: "#f1f4f5",
		text: "THE FRIEND WORKS"
	},
	{
		c: 13,
		r: 25,
		w: 4,
		h: 4,
		front: "N",
		wall: "#e0d0e4",
		roof: "#5f6f78"
	},
	{
		c: 19,
		r: 25,
		w: 5,
		h: 4,
		front: "N",
		wall: "#f3e6cf",
		roof: "#8a5a4a"
	},
	{
		c: 39,
		r: 25,
		w: 5,
		h: 4,
		front: "N",
		wall: "#cfe0dc",
		roof: "#7d5a4c"
	},
	{
		c: 46,
		r: 25,
		w: 4,
		h: 4,
		front: "N",
		wall: "#f0d9b8",
		roof: "#6a5a68"
	},
	{
		c: 36,
		r: 34,
		w: 4,
		h: 4,
		wall: "#dfe6c8",
		roof: "#8a5a4a"
	},
	{
		c: 43,
		r: 34,
		w: 4,
		h: 4,
		wall: "#f6efdf",
		roof: "#5f6f78",
		text: "43",
		door: "#ffc83a"
	},
	{
		c: 55,
		r: 34,
		w: 5,
		h: 4,
		wall: "#e8c9b8",
		roof: "#7d5a4c"
	},
	{
		c: 55,
		r: 27,
		w: 5,
		h: 3,
		front: "N",
		wall: "#cfe0dc",
		roof: "#8a5a4a",
		floors: 1
	}
];
function town() {
	const g = Array.from({ length: H }, () => Array(W).fill(","));
	const fill = (c, r, w, h, ch) => {
		for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) if (g[y]?.[x] !== void 0) g[y][x] = ch;
	};
	const put = (ch, ...at) => {
		for (const [c, r] of at) {
			if (!g[r]?.[c] || g[r][c] === "%") throw new Error(`town: ${ch} at ${c},${r}`);
			g[r][c] = ch;
		}
	};
	fill(1, 16, 54, 7, ".");
	fill(1, 18, 54, 3, ":");
	fill(1, 8, 61, 2, "-");
	fill(1, 31, 61, 2, "-");
	fill(9, 8, 3, 34, ".");
	fill(10, 8, 1, 34, ":");
	fill(52, 8, 2, 34, ".");
	fill(30, 23, 4, 20, ".");
	fill(31, 23, 2, 20, ":");
	fill(25, 7, 14, 9, "_");
	fill(25, 10, 14, 6, "_");
	fill(0, 0, W, 1, "#");
	fill(0, 43, W, 1, "#");
	fill(0, 0, 1, H, "#");
	fill(63, 0, 1, H, "#");
	fill(1, 34, 8, 8, "-");
	fill(3, 35, 4, 5, "~");
	for (const h of HOUSES) fill(h.c, h.r, h.w, h.h, "%");
	for (const h of HOUSES) if (!h.kind || h.kind === "home") {
		const y = h.front === "N" ? h.r - 1 : h.r + h.h;
		for (let x = h.c; x < h.c + h.w; x++) if (g[y][x] === ",") g[y][x] = "-";
	}
	for (const c of [
		3,
		7,
		14,
		20,
		27,
		36,
		41,
		47
	]) put("P", [c, 17]);
	for (const c of [
		5,
		12,
		17,
		23,
		40,
		44,
		50
	]) put("t", [c, 21]);
	for (const c of [
		15,
		21,
		42,
		48
	]) put("s", [c, 21]);
	for (const c of [
		16,
		22,
		43,
		49
	]) put("u", [c, 17]);
	put("T", [27, 10], [36, 10], [27, 14], [36, 14]);
	put("P", [29, 11], [34, 11]);
	put("s", [28, 12], [35, 12]);
	fill(31, 12, 3, 3, "F");
	put("P", [9, 13], [9, 24], [9, 36], [52, 13], [52, 26], [52, 36], [30, 27], [33, 34], [30, 39], [18, 30], [42, 30], [16, 10], [44, 10], [22, 10]);
	for (const c of [
		2,
		5,
		14,
		20,
		23,
		41,
		46,
		50,
		58
	]) put("t", [c, 10]);
	for (const c of [18, 46]) for (const r of [
		12,
		13,
		14,
		15
	]) if (g[r][c] === ",") put("h", [c, r]);
	for (const [a, b] of [[12, 25], [38, 51]]) for (let c = a; c <= b; c++) if (c % 7 !== 1) put("f", [c, 30]);
	for (const c of [
		12,
		18,
		25,
		38,
		45,
		51
	]) for (const r of [
		25,
		26,
		27,
		28,
		29
	]) if (g[r][c] === ",") put("f", [c, r]);
	put("t", [14, 29], [23, 29], [40, 29], [49, 29], [27, 25], [28, 29], [36, 26], [35, 29]);
	put("l", [15, 23], [21, 23], [41, 23], [48, 23], [38, 39], [45, 39], [57, 39]);
	for (let r = 34; r <= 41; r += 2) for (let c = 13; c <= 27; c += 2) put("o", [c, r]);
	put("s", [28, 35], [28, 39]);
	for (const c of [
		35,
		41,
		48,
		51
	]) for (const r of [
		34,
		35,
		36,
		37
	]) if (g[r][c] === ",") put("h", [c, r]);
	put("t", [37, 41], [42, 41], [47, 41], [50, 40], [56, 41], [60, 40], [61, 33], [61, 28]);
	put("G", [3, 27], [4, 27], [5, 27]);
	put("s", [2, 29], [6, 29], [2, 41], [7, 41]);
	put("t", [1, 25], [7, 25], [1, 30], [8, 30], [1, 33], [8, 33], [8, 38], [2, 24]);
	put("u", [4, 24], [6, 24]);
	put("C", [12, 19], [13, 19]);
	put("A", [30, 41], [31, 41], [32, 41], [33, 41]);
	g[43][31] = g[43][32] = "D";
	g[0][60] = "D";
	put("w", [29, 24], [8, 23], [51, 23]);
	return g.map((r) => r.join(""));
}
var TOWN_ROWS = town();
/** Where everybody stands in the morning. */
var MORNING = {
	S: [31, 39],
	home: [44, 39],
	works: [54, 19],
	pam: [40, 38],
	bettina: [15, 16],
	lindqvist: [21, 16],
	carmen: [48, 16],
	abel: [5, 16],
	junie: [32, 15],
	delphine: [42, 21],
	raj: [44, 22],
	gus: [20, 24],
	gus2: [22, 24],
	warren: [44, 24],
	yusuf: [47, 24],
	tilly: [49, 35],
	neil: [58, 38],
	six1: [35, 23],
	six2: [26, 24],
	six3: [37, 28],
	dog1: [11, 16],
	dog2: [12, 17],
	hen1: [20, 31],
	hen2: [22, 32],
	day1: [48, 9],
	day2: [50, 9],
	phone: [34, 13],
	crewM: [34, 14],
	crewT: [35, 15],
	modbot: [50, 19]
};
var morningMore = [
	[
		"loaves",
		14,
		16
	],
	[
		"cobbler",
		20,
		16
	],
	[
		"blooms",
		47,
		16
	],
	[
		"blooms",
		49,
		16,
		{}
	],
	[
		"checkers",
		31,
		15
	],
	[
		"bluephone",
		34,
		13
	],
	[
		"grill",
		46,
		24
	],
	...[
		[26, 16],
		[27, 16],
		[28, 16],
		[38, 22],
		[39, 22]
	].map(([c, r], i) => [
		"bike",
		c,
		r,
		{
			turn: .25,
			color: [
				"#d8574a",
				"#8fb4ac",
				"#f0c86a",
				"#6d8f96",
				"#e8a88a"
			][i]
		}
	]),
	...[
		[2, 11],
		[22, 11],
		[47, 11],
		[6, 33],
		[26, 33],
		[38, 33],
		[47, 33],
		[12, 33],
		[60, 26],
		[35, 40],
		[3, 2],
		[24, 2],
		[41, 2],
		[54, 2]
	].map(([c, r]) => [
		"tuft",
		c,
		r,
		{ flat: true }
	]),
	[
		"tub",
		24,
		16
	],
	[
		"tub",
		40,
		16
	],
	[
		"pots",
		43,
		38,
		{ flat: true }
	],
	[
		"pots",
		58,
		26
	],
	[
		"pots",
		6,
		7
	],
	[
		"blooms",
		30,
		7
	],
	[
		"blooms",
		33,
		7
	]
];
var townMap = (marks, more) => ({
	rows: TOWN_ROWS,
	solid: "PtTsuhflFGCDwo",
	sections: true,
	houses: HOUSES,
	marks,
	more
});
var townProps = {
	P: "post",
	t: "tree",
	T: ["tree", {}],
	o: "fruit",
	s: "seat",
	u: "tub",
	h: "hedge",
	f: "picket",
	l: "letterbox",
	F: "fountain",
	G: "swings",
	C: "car",
	D: "shut",
	w: ["way", { text: "MAIN ST" }],
	A: ["arch", { text: "COMMONS" }]
};
var morningPeople = {
	bettina: ["BETTINA", { face: .2 }],
	lindqvist: ["LINDQVIST", { face: -.2 }],
	carmen: ["CARMEN", { face: 0 }],
	abel: ["ABEL", { face: .2 }],
	junie: ["JUNIE", {
		sit: .34,
		face: -.4,
		z: -.55
	}],
	delphine: ["DELPHINE", {
		sit: .3,
		face: 0,
		z: .1
	}],
	gus: ["GUS", { face: 1.1 }],
	gus2: ["GUS2", { face: -1.1 }],
	warren: ["WARREN", { face: 1.9 }],
	yusuf: ["YUSUF", { face: -1.2 }],
	tilly: ["TILLY", { face: .4 }],
	neil: ["NEIL", { face: 0 }],
	six1: ["NB0", { face: .6 }],
	six2: ["NB1", { face: 2.6 }],
	six3: ["NB2", { face: -1.4 }],
	dog1: ["NB3", { face: 1 }],
	dog2: ["NB4", { face: -2.2 }],
	hen1: ["NB5", { face: 1.2 }],
	hen2: ["NB0", { face: -1.9 }],
	day1: ["NB2", { face: 1.5 }],
	day2: ["NB1", { face: -1.5 }]
};
/** Everybody on Main Street in the morning. The same before you have seen the house and after. */
function morning(t) {
	const talk = (at, lines, then) => t.look(at, "Talk", L3[lines], {
		then: () => {
			t.set("met:" + at);
			then?.();
		},
		top: at === "junie" || at === "delphine" ? 1.6 : void 0
	});
	talk("bettina", "bettina-the-bread-shop");
	talk("lindqvist", "mr-lindqvist-shoes");
	talk("carmen", "carmen-flowers");
	talk("abel", "abel-the-clinic");
	talk("gus", "gus-and-gus-two-men-on-one-porch-in");
	talk("warren", "warren-measuring-his-own-fence");
	talk("yusuf", "yusuf-at-a-grill-next-door");
	talk("neil", "neil-behind-a-screen-door");
	const raj = () => {
		if (t.people.has("RAJ")) return;
		t.person("raj", "RAJ", { face: -.6 });
		talk("raj", "raj-running-past-then-back");
	};
	talk("delphine", "delphine-on-a-bench-knitting", raj);
	if (t.has("met:delphine")) raj();
	t.spot("junie", "Talk", async () => {
		if (t.has("junie=0") || t.has("junie=1")) return void await t.say(L3[t.has("junie=0") ? "junie-ten-on-the-edge-of-the-fountain.if-you-beat-her" : "junie-ten-on-the-edge-of-the-fountain.if-you-let-her-win"].slice(-1), { at: "junie" });
		await t.say(L3["junie-ten-on-the-edge-of-the-fountain"], { at: "junie" });
		const n = await t.choose("junie", "Junie sets up the board. She is watching your face.", ["Play to win", "Let her win"]);
		if (!n) while (!await t.panel("checkers", (done) => checkers(done), { quit: false }));
		await t.say(L3[n ? "junie-ten-on-the-edge-of-the-fountain.if-you-let-her-win" : "junie-ten-on-the-edge-of-the-fountain.if-you-beat-her"], { at: "junie" });
	}, { top: 1.6 });
	t.spot("tilly", "Talk", async () => {
		if (t.has("tilly=0") || t.has("tilly=1")) return void await t.say(L3["tilly-behind-a-hedge.if-mags-tells-her-about"], { at: "tilly" });
		await t.say(L3["tilly-behind-a-hedge"], { at: "tilly" });
		await t.choose("tilly", "Something that happened, that you never told a phone.", ["Mags: the hot tubs on Bayview", "Teo: four hundred job letters"]);
		await t.say(L3["tilly-behind-a-hedge.if-mags-tells-her-about"], { at: "tilly" });
	});
	t.overhear("six", "six1", L3["the-six"].slice(1));
	t.overhear("dog", "dog1", L3["the-dog-question"]);
	t.overhear("hendersons", "hen1", L3["the-hendersons"]);
	t.overhear("moving", "day1", L3["moving-day"]);
}
var ARRIVE = {
	id: "c3town",
	end: "home",
	chapter: 3,
	where: "Main Street",
	theme: "town",
	music: "commons",
	map: townMap(MORNING, morningMore),
	props: townProps,
	people: morningPeople,
	try: {
		lvl: 16,
		xp: 40,
		kits: 3,
		text: "The nicest town in California, and its mayor"
	},
	help: (t) => t.has("pam") ? "Number 43 has the yellow door. It is east of the arch, by the orchard lane." : "Number 43 is east of the arch you came in by. Or look around first, nobody minds.",
	async play(t) {
		await t.open("S", Math.PI);
		await t.first(L3["ten-in-the-morning"]);
		morning(t);
		t.goal("Find number 43, the yellow door", "home");
		const pam = async () => {
			if (t.has("pam")) return;
			await t.finish();
			t.person("pam", "PAM", { face: 0 });
			await t.say(L3["the-mayor"], { at: "pam" });
			t.set("pam");
			await t.off("PAM");
		};
		if (!t.has("pam")) t.zone("pamzone", (c) => c.c >= 37 && c.r >= 38 && c.c <= 48, pam);
		t.spot("home", "Go in", async () => {
			await pam();
			t.set("home43");
		}, { reach: 2.4 });
		await t.until(() => t.has("home43"));
	}
};
var HOME = [
	"####################",
	"#kzRkp.#....#..B...#",
	"#......#.b..#......#",
	"#......#....#......#",
	"#..T............b..#",
	"#......#....#......#",
	"#......#....#......#",
	"#......######......#",
	"#o....S#    ########",
	"####X###            "
];
var NUMBER43 = {
	id: "c3house",
	end: "X",
	chapter: 3,
	where: "Number 43",
	theme: "market",
	music: "commons",
	map: {
		rows: HOME,
		solid: "kzRTBbop"
	},
	props: {
		k: ["kitchen", { shelf: true }],
		z: ["kitchen", { sink: true }],
		R: "stove",
		p: "wallphone",
		T: "fortwo",
		B: "vise",
		b: "goodbed",
		o: "boots",
		X: ["exit", { text: "PORCH" }]
	},
	try: {
		lvl: 16,
		xp: 40,
		kits: 3,
		text: "A house for two people who never asked for one"
	},
	help: (t) => t.has("hung") ? "The way out is the yellow ring by the boots." : "The phone is ringing. It is on the kitchen wall.",
	async play(t) {
		await t.open("S", Math.PI);
		await t.first(L3["number-43"]);
		if (!t.has("hung")) {
			t.goal("The phone is ringing", "p");
			const ring = () => {
				if (!t.has("hung") && t.s.on && t.s.tale === t && !t.s.busy) E.app.snd.ui("status");
			};
			let last = 0;
			t.every((q) => {
				if (q - last > 2.4) {
					last = q;
					ring();
				}
			});
		} else t.goal("Go out on the porch", "X");
		t.spot("p", "Answer", async () => {
			await t.say(L3["the-phone-on-the-kitchen-wall"], { at: "p" });
			t.set("hung");
			t.goal("Go out on the porch", "X");
		}, {
			when: () => !t.has("hung"),
			top: 2.1
		});
		t.spot("X", "Go out", async () => {
			if (!t.has("hung")) {
				await t.say(L3["the-phone-on-the-kitchen-wall"], { at: "p" });
				t.set("hung");
				t.goal("Go out on the porch", "X");
				return;
			}
			t.set("out43");
		});
		await t.until(() => t.has("out43"));
	}
};
var BORROWED = {
	id: "c3day",
	end: "works",
	chapter: 3,
	where: "Main Street",
	theme: "town",
	music: "commons",
	map: townMap({
		...MORNING,
		S: [44, 39]
	}, morningMore),
	props: townProps,
	people: morningPeople,
	try: {
		lvl: 16,
		xp: 60,
		kits: 3,
		text: "Meet everybody, a voice on a blue phone, and a word that has been reported"
	},
	help: (t) => t.has("crew") ? "The Friend Works is the long white building at the east end of Main Street." : "Main Street is north of the house. The square with the fountain is in the middle of it.",
	async play(t) {
		await t.open("S", 0);
		await t.first(L3["whos-talking"]);
		morning(t);
		t.stroll("bikes", L3.bikes, (c) => c.r <= 32);
		t.stroll("free", L3["what-free-smells-like"], (c) => c.r <= 22 && c.c < 46);
		const aim = () => {
			if (!t.has("crew")) t.goal("Go through the square to the Friend Works", "crewM");
			else t.goal("Go to the Friend Works, at the east end", "works");
		};
		aim();
		const crew = async () => {
			if (t.has("crew")) return;
			await t.finish();
			await t.apart("crewM", "crewT", "phone");
			t.s.about = {
				id: "phone",
				...t.grid.at("phone"),
				reach: 2,
				label: "",
				run: () => {}
			};
			const teo = t.s.whose("TEO");
			const hats = t.grid.at("carmen");
			teo.face(hats.x, hats.z);
			await t.s.talk(L3["crew-two"]);
			t.set("crew");
			aim();
		};
		if (!t.has("crew")) t.zone("crewzone", (c) => c.r <= 22 && c.r >= 10 && c.c >= 27 && c.c <= 38, crew);
		t.spot("crewM", "Pick up", crew, { when: () => !t.has("crew") });
		t.prowl("modbot", ["modbot"], ["modbot"], {
			name: "Not in the Guidelines",
			who: "INES",
			text: "It will report one of your robots, and that one can only do plain attacks until the Mod Bot is down. Break its shield with a skill first.",
			music: "sunshine",
			place: "mainst",
			before: L3["not-in-the-guidelines"],
			meet: "modbot",
			level: 16
		}, async () => aim(), 0, (c) => c.c >= 48 && c.r >= 16 && c.r <= 22);
		t.spot("works", "Go to the door", async () => {
			await crew();
			if (!t.has("modbot")) return;
			await t.finish();
			t.set("atworks");
		}, {
			reach: 3,
			when: () => t.has("crew")
		});
		await t.until(() => t.has("atworks"));
	}
};
var FACES = [
	"##############################",
	"#bbbbbbbbbbbbbbbbbb..#.......#",
	"#....................#.......#",
	"#...................r#.......#",
	"#..kkkkkkkkkkkkkkk...#.......#",
	"#....................D.....X.#",
	"#....................#.......#",
	"#...................q#.......#",
	"#..kkkkkkkkkkkkkkk...#.......#",
	"#....................#########",
	"#....................#        ",
	"#...................p#        ",
	"#..kkkkkkkkkkkkkkk...#        ",
	"#....................#        ",
	"#....................#        ",
	"##########E##########         ",
	"#...................#         ",
	"#...................#         ",
	"#.........S.........#         ",
	"#####################         "
].map((r) => r.padEnd(30));
var BELTS = {
	p: {
		faces: [
			"Likes boats. Interrupts.",
			"Doesn't mind silence.",
			"Never sleeps.",
			"Likes boats. Listens."
		],
		orders: [
			[
				"Harold, 71",
				"Sails on Sundays. Hates being talked over.",
				3
			],
			[
				"Dot, 58",
				"Talks in her sleep. Wants somebody to answer.",
				2
			],
			[
				"Sam, 34",
				"Wants to be left alone, with somebody there.",
				1
			]
		]
	},
	q: {
		faces: [
			"Plays cards. Wins.",
			"Knows horses. Says no.",
			"Likes food. Flatters.",
			"Hasn't heard it before.",
			"Plays cards. Badly.",
			"Likes food. Honest."
		],
		orders: [
			[
				"Irene, 80",
				"Tells the same story every night.",
				3
			],
			[
				"Paul, 45",
				"Cooks for two. Can't stand compliments.",
				5
			],
			[
				"The twins, 9",
				"Want somebody who loses.",
				4
			],
			[
				"Mo, 62",
				"Bets. Must not be encouraged.",
				1
			]
		]
	},
	r: {
		faces: [
			"Loud. Keeps secrets.",
			"Loves mornings. Pushes.",
			"Disagrees on Tuesdays.",
			"Loves mornings. Lets you sleep.",
			"Loud. Can't keep a thing to itself.",
			"Agrees on Tuesdays."
		],
		orders: [
			[
				"Leon, 29",
				"Wants to run at five. Has never got up at five.",
				1
			],
			[
				"Bea, 77",
				"Deaf in one ear. Lives for gossip.",
				4
			],
			[
				"Ray, 51",
				"Wants to hear that he's wrong. Once a week is plenty.",
				2
			]
		]
	}
};
var FIRST = {
	id: "c3faces",
	end: "X",
	chapter: 3,
	where: "The Friend Works",
	theme: "hall",
	music: "assembly",
	map: {
		rows: FACES,
		solid: "bkpqr",
		gates: "ED",
		marks: {
			w1: [2, 10],
			w2: [18, 10],
			w3: [18, 6],
			w4: [2, 6],
			cam: [12, 16],
			in: [10, 13]
		}
	},
	props: {
		b: "bodies",
		k: "belt",
		p: ["sorter", { text: "1" }],
		q: ["sorter", { text: "2" }],
		r: ["sorter", { text: "3" }],
		X: ["exit", { text: "STAIRS" }]
	},
	try: {
		lvl: 17,
		xp: 0,
		kits: 3,
		text: "Three belts of faces, and a wall of people without one"
	},
	help: (t) => [
		"p",
		"q",
		"r"
	].every((b) => t.has(`belt:${b}`)) ? "The door to the stairs is on the right, halfway up." : "Each belt has a sorter at its right end. Read both tickets: what the person wants, and what the face is like.",
	async play(t) {
		await t.open("S", Math.PI);
		t.door("E");
		t.door("D");
		const rows = [
			4,
			8,
			12
		].map((r, i) => {
			const m = faces(26);
			m.rotation.x = -.5;
			m.position.set(7.4, 1.16, r * 2);
			t.s.area.group.add(m);
			return {
				m,
				v: i % 2 ? -.34 : .42
			};
		});
		t.every((q) => {
			for (const b of rows) b.m.position.x = 7.4 + (q * b.v % 1 + 1) % 1;
		});
		if (!t.has("todd")) {
			await t.say(L3["todd-from-facilities"], { at: "cam" });
			t.set("todd");
		}
		t.unlock("E");
		const left = () => [
			"p",
			"q",
			"r"
		].filter((b) => !t.has(`belt:${b}`));
		const aim = () => {
			const l = left();
			if (!l.length) {
				t.unlock("D");
				t.goal("Take the stairs", "X");
			} else t.goal(t.has("faces") ? `Match the faces to the bodies (${3 - l.length} of 3)` : "Go in", t.has("faces") ? l[0] : "in");
		};
		aim();
		const look = async () => {
			if (t.has("faces")) return;
			await t.say(L3["first-floor-faces"]);
			t.set("faces");
			aim();
		};
		if (!t.has("faces")) t.zone("facezone", (c) => c.r <= 13, look);
		t.spot("in", "Look", look, { when: () => !t.has("faces") });
		for (const [b, n] of [
			["p", 1],
			["q", 2],
			["r", 3]
		]) t.spot(b, "Sort", async () => {
			if (!await t.panel(`belt${b}`, (done) => sorter(`Belt ${n}`, BELTS[b], done))) return;
			t.set(`belt:${b}`);
			aim();
		}, {
			when: () => t.has("faces") && !t.has(`belt:${b}`),
			top: 2.1
		});
		const bout = {
			who: "INES",
			music: "sunshine",
			place: "factory",
			level: 17
		};
		t.prowl("floor1a", ["w1", "w2"], ["modbot", "greeter"], {
			...bout,
			name: "Quality Control",
			text: "The kind one makes the Mod Bot stronger. Take the kind one down first."
		}, void 0, 1.7, (c) => c.r <= 10 && c.r >= 7 && c.c >= 15 && c.c <= 20);
		t.prowl("floor1b", ["w3", "w4"], [
			"hugger",
			"greeter",
			"greeter"
		], {
			...bout,
			name: "Two Kind Words",
			text: "Two of them are talking now. Everything they say goes to the one with the arms."
		}, void 0, 1.7, (c) => c.r <= 6 && c.r >= 3 && c.c >= 15 && c.c <= 20);
		t.spot("X", "Go up", async () => {
			t.set("up1");
		}, { when: () => !left().length });
		await t.until(() => t.has("up1"));
	}
};
var SECOND = {
	id: "c3levers",
	end: "X",
	chapter: 3,
	where: "The second floor",
	theme: "hall",
	music: "assembly",
	map: {
		rows: [
			"##############################",
			"#..LLLLLL....#.........#.....#",
			"#............#.........#.....#",
			"#............#.........#...X.#",
			"#............#.........#.....#",
			"#..a.n.c.....#.........#.....#",
			"#............G.........#.....#",
			"#............#.........#.....#",
			"#............#.........#.....#",
			"#.......S....####.######..####",
			"##############...............#",
			"             #...............#",
			"             #...............#",
			"             #...............#",
			"             #################"
		],
		solid: "Lanc",
		gates: "G",
		marks: {
			pull: [5, 2],
			w1: [15, 12],
			w2: [27, 12],
			w3: [20, 2],
			w4: [20, 7],
			todd: [25, 5]
		}
	},
	props: {
		L: "levers",
		X: ["exit", { text: "STAIRS" }]
	},
	people: {
		a: ["FRIEND", {
			sit: .12,
			face: -.2
		}],
		n: ["NINE", {
			sit: .12,
			face: 0
		}],
		c: ["FRIEND3", {
			sit: .12,
			face: .2
		}]
	},
	try: {
		lvl: 17,
		xp: 40,
		kits: 3,
		text: "Six levers, three fans, and one friend who tells you the truth"
	},
	help: (t) => t.has("levers") ? "The stairs are past the long hall, on the right." : t.has("nine") ? "Try four levers and listen to Nine-Seventeen: how many belong, and how many are in the right place. He is never wrong. The others are never anything else." : "The levers are on the wall at the back.",
	async play(t) {
		await t.open("S", Math.PI);
		t.door("G");
		if (t.has("levers")) t.unlock("G");
		const aim = () => t.goal(t.has("levers") ? "Find the stairs to the third floor" : t.has("nine") ? "Pull four levers in the right order" : "Look at the levers", t.has("levers") ? "X" : "pull");
		aim();
		const scene = async () => {
			if (t.has("nine")) return;
			await t.say(L3["second-floor-the-levers"], { at: "n" });
			t.set("nine");
			aim();
		};
		if (!t.has("nine")) t.zone("leverzone", (c) => c.r <= 6 && c.c <= 12, scene);
		t.spot("pull", "Pull", async () => {
			await scene();
			if (!await t.panel("levers", (done) => levers(917, done))) return;
			t.set("levers");
			t.unlock("G");
			E.app.snd.impact(t.s.now, .9, "jack");
			aim();
		}, {
			when: () => !t.has("levers"),
			reach: 3.2,
			top: 2.6
		});
		let asked = 0;
		t.look("n", "Ask", () => t.has("levers") ? L3["nineseventeen-helps"].slice(2) : L3["nineseventeen-helps"].slice(asked++ % 2, 1 + (asked - 1) % 2), {
			when: () => t.has("nine"),
			top: 1.6
		});
		t.stroll("dreams", L3["work-dreams"], (c) => c.c >= 14);
		t.stroll("tires", L3["over-the-tire-shop"], (c) => c.r >= 10);
		const bout = {
			who: "INES",
			music: "sunshine",
			place: "factory",
			level: 17
		};
		t.prowl("floor2a", ["w3", "w4"], ["modbot", "hugger"], {
			...bout,
			name: "Second Shift",
			text: "A Mod Bot and a big one. If the Mod Bot shuts somebody up, get rid of it first."
		}, void 0, 1.7, (c) => c.r <= 9 && c.r >= 7 && c.c >= 15 && c.c <= 19);
		t.prowl("floor2b", ["w1", "w2"], ["yesman", "greeter"], {
			...bout,
			name: "Very Good Work",
			text: "The one in pink will tell your robots every swing was perfect. Don't listen. Look at the numbers."
		}, void 0, 1.7, (c) => c.r >= 10 && c.c >= 20);
		if (!t.has("metTodd")) t.zone("toddzone", (c) => c.c >= 24 && c.r <= 8, async () => {
			await t.finish();
			t.person("todd", "TODD", { face: 0 });
			await t.say(L3["the-real-todd"], { at: "todd" });
			t.set("metTodd");
			await t.off("TODD");
		});
		t.spot("X", "Lift the handle", async () => {
			if (!t.has("metTodd")) return;
			await t.finish();
			t.set("up2");
		}, { when: () => t.has("levers") });
		await t.until(() => t.has("up2"));
	}
};
var VOICES = [
	"##############################",
	"#....................#.......#",
	"#..hhhhhh...hhhhhh...#.......#",
	"#....................#...K...#",
	"#....................#.......#",
	"#..hhhhhh...hhdhhh..v#.......#",
	"#....................D.......#",
	"#....................#.......#",
	"#..hhhhhh...hhhhhh...#.......#",
	"#....................#.....X.#",
	"#....................#########",
	"#..hhhhhh...hhhhhh...#        ",
	"#....................#        ",
	"#.S..................#        ",
	"######################        "
];
var TUNES = [
	[
		2,
		5,
		3,
		6,
		4,
		7,
		3,
		1
	],
	[
		2,
		5,
		3,
		6,
		7,
		4,
		3,
		1
	],
	[
		1,
		3,
		7,
		6,
		4,
		6,
		3,
		2
	],
	[
		2,
		5,
		6,
		3,
		4,
		7,
		1,
		3
	],
	[
		6,
		4,
		3,
		5,
		2,
		4,
		6,
		7
	]
];
var TUNES2 = [
	[
		7,
		2,
		6,
		3,
		5,
		1,
		4,
		4
	],
	[
		7,
		3,
		6,
		2,
		5,
		1,
		4,
		5
	],
	[
		4,
		6,
		2,
		7,
		3,
		5,
		1,
		4
	],
	[
		7,
		2,
		5,
		3,
		6,
		1,
		4,
		4
	],
	[
		1,
		4,
		5,
		3,
		6,
		2,
		7,
		4
	],
	[
		7,
		2,
		6,
		3,
		5,
		4,
		1,
		4
	]
];
var THIRD = {
	id: "c3voices",
	end: "X",
	chapter: 3,
	where: "The third floor",
	theme: "hall",
	music: "hush",
	map: {
		rows: VOICES,
		solid: "hdvK",
		gates: "D",
		marks: {
			row: [14, 6],
			door: [16, 6],
			line: [25, 4]
		}
	},
	props: {
		h: "voices",
		d: ["voices", {
			gap: true,
			text: "D"
		}],
		v: "ear",
		K: "blackphone",
		X: ["exit", { text: "FREIGHT LIFT" }]
	},
	try: {
		lvl: 17,
		xp: 80,
		kits: 3,
		text: "Nineteen hundred voices in small gray boxes, and one question"
	},
	help: (t) => t.has("asked") ? "The freight lift is in the corner of the phone room." : t.has("lock") ? "The black phone is on the back wall of the next room." : t.has("dshelf") ? "The lock is by the door on the right. It wants to hear two people from the staff list." : "The shelves have letters. D is in the second row, on the right.",
	async play(t) {
		await t.open("S", Math.PI);
		t.door("D");
		if (t.has("lock")) t.unlock("D");
		let next = 0;
		const { snd } = E.app;
		t.every((q) => {
			if (q < next || !snd.ok() || t.s.busy) return;
			next = q + .5 + Math.random() * 1.1;
			if (t.s.cell(t.s.me).c > 20) return;
			const f = 130 + Math.random() * 190;
			for (let i = 0; i < 3 + Math.floor(Math.random() * 5); i++) snd.tone(snd.sfx, f * (1 + (Math.random() - .5) * .24), snd.ctx.currentTime + i * .11, .09, .022, "triangle");
		});
		await t.first(L3["third-floor-voices"]);
		const aim = () => t.goal(...t.has("asked") ? ["Take the freight lift down", "X"] : t.has("lock") ? ["Ask one question", "K"] : t.has("dshelf") ? ["Get the door to listen", "v"] : ["Look along the shelves for D", "d"]);
		aim();
		t.spot("d", "Read the label", async () => {
			await t.apart("door", "row", "d");
			const mags = t.s.whose("MAGS");
			const d = t.grid.at("v");
			mags.face(d.x, d.z);
			t.s.about = {
				id: "d",
				...t.grid.at("d"),
				reach: 2,
				label: "",
				run: () => {}
			};
			await t.s.talk(L3["whats-on-the-d-shelf"]);
			t.set("dshelf");
			aim();
		}, {
			when: () => !t.has("dshelf"),
			top: 2.7
		});
		t.spot("v", "Let it listen", async () => {
			if (!await t.panel("voice", (done) => voiceLock([{
				who: "Todd",
				right: 1,
				pick: [
					"voicemail, 40 seconds",
					"staff party, 2027",
					"wedding video, uncle",
					"somebody on hold",
					"a choir, second row"
				],
				tune: TUNES
			}, {
				who: "Marguerite",
				right: 5,
				pick: [
					"training video",
					"a birthday, off camera",
					"answering machine",
					"radio call-in, 2021",
					"a lullaby",
					"complaint to the city"
				],
				tune: TUNES2
			}], done))) return;
			t.set("lock");
			t.unlock("D");
			aim();
		}, {
			when: () => t.has("dshelf") && !t.has("lock"),
			top: 2
		});
		t.spot("K", "Pick up", async () => {
			await t.say(L3["one-question"], { at: "K" });
			t.set("asked");
			aim();
		}, {
			when: () => !t.has("asked"),
			top: 2.3
		});
		t.spot("X", "Go down", async () => {
			t.set("down3");
		}, { when: () => t.has("asked") });
		await t.until(() => t.has("down3"));
	}
};
var DOCK = {
	id: "c3load",
	end: "X",
	chapter: 3,
	where: "The loading floor",
	theme: "hall",
	music: "assembly",
	map: {
		rows: [
			"############################",
			"#BBBB......X.......BBBBB.TT#",
			"#..........................#",
			"#B.........................#",
			"#B........................B#",
			"#.........................B#",
			"#..........................#",
			"#B.........................#",
			"#B........................B#",
			"#.........................B#",
			"#..........................#",
			"#TT..........S.........BBBB#",
			"############################"
		],
		solid: "BT",
		marks: {
			three: [13, 6],
			nine: [15, 9]
		}
	},
	props: {
		B: "boxed",
		T: "vat",
		X: ["exit", { text: "MAIN STREET" }]
	},
	try: {
		lvl: 17,
		xp: 110,
		kits: 3,
		text: "A Yes-Man, a Mirror Kid, and somebody who wants a hug"
	},
	help: (t) => t.has("dockfight") ? "The big door at the back goes out to Main Street." : "The way out is at the back. They are in the way.",
	async play(t) {
		await t.open("S", Math.PI);
		const friend = () => {
			if (!t.people.has("NINE")) t.person("nine", "NINE", { face: Math.PI });
		};
		t.goal("Get out by the loading door", "X");
		t.prowl("dockfight", ["three"], [
			"yesman",
			"mirror",
			"hugger"
		], {
			name: "The Loading Floor",
			who: "INES",
			text: "The kid copies whatever you did last. Finish your turn with something small, and it only has something small to copy.",
			music: "sunshine",
			place: "factory",
			level: 17,
			meet: "three",
			before: L3["before-the-fight-on-the-loading-floor"]
		}, async () => {
			friend();
			await t.say(L3["before-the-fight-on-the-loading-floor.after-the-fight"], { at: "nine" });
			t.set("ninecomes");
		}, 0, (c) => c.r <= 7);
		if (t.has("dockfight")) friend();
		t.spot("X", "Go out", async () => {
			if (t.has("dockfight")) t.set("outworks");
		});
		await t.until(() => t.has("outworks"));
	}
};
var TABLE = Array.from({ length: 15 }, (_, i) => 24 + i);
/** Who sits where. The north side looks at you, the south side has its back to you. Warren is nine chairs from Yusuf's empty one. */
var NORTH = {
	yusuf: 23,
	lindqvist: 26,
	abel: 27,
	carmen: 28,
	bettina: 29,
	gus: 30,
	gus2: 31,
	junie: 32,
	warren: 33,
	delphine: 34,
	nine: 35,
	carol: 36,
	nb1: 38
};
var SOUTH = {
	nb2: 25,
	nb3: 27,
	nb4: 36,
	nb5: 38
};
var EVENING = {
	S: [51, 19],
	ladder: [60, 1],
	pam: [44, 19],
	raj: [40, 20],
	tilly: [21, 20],
	seats: [31, 20],
	s0: [33, 20],
	s1: [31, 20],
	s2: [32, 20],
	bins: [15, 11],
	binM: [16, 11],
	binT: [18, 11],
	lane: [55, 9],
	...Object.fromEntries(Object.entries(NORTH).map(([k, c]) => [k, [c, 18]])),
	...Object.fromEntries(Object.entries(SOUTH).map(([k, c]) => [k, [c, 20]]))
};
var eveningMore = [
	...[23, ...TABLE].map((c) => [
		"longtable",
		c,
		19
	]),
	...Object.values(NORTH).map((c) => [
		"supperchair",
		c,
		18,
		{ flat: true }
	]),
	[
		"supperchair",
		24,
		18
	],
	...[
		...Object.values(SOUTH),
		29,
		31,
		32,
		33
	].map((c) => [
		"supperchair",
		c,
		20,
		{
			flat: true,
			back: true
		}
	]),
	[
		"basket",
		20,
		20
	],
	[
		"bluephone",
		15,
		11,
		{ back: true }
	],
	[
		"cleanbins",
		13,
		11,
		{ back: true }
	],
	[
		"bluephone",
		34,
		13
	],
	[
		"skyladder",
		60,
		1
	],
	[
		"hedge",
		58,
		2
	],
	[
		"hedge",
		59,
		2
	],
	[
		"hedge",
		60,
		2
	],
	...[
		21,
		26,
		31,
		36
	].map((c) => [
		"bulbs",
		c,
		17,
		{
			flat: true,
			to: [c + 5, 21],
			y: 3.7
		}
	]),
	...[
		21,
		26,
		31,
		36
	].map((c) => [
		"bulbs",
		c,
		21,
		{
			flat: true,
			to: [c + 5, 17],
			y: 3.9,
			tones: [
				"#ffd48a",
				"#ffb0a0",
				"#fff0c8"
			]
		}
	]),
	[
		"loaves",
		14,
		16
	],
	[
		"blooms",
		47,
		16
	],
	[
		"blooms",
		49,
		16,
		{}
	],
	[
		"checkers",
		31,
		15
	],
	[
		"blooms",
		22,
		18,
		{ flat: true }
	],
	[
		"stools",
		41,
		18
	],
	[
		"crates",
		42,
		20
	],
	[
		"grill",
		21,
		18
	],
	...[
		[26, 16],
		[27, 16],
		[28, 16],
		[38, 22],
		[39, 22],
		[40, 22]
	].map(([c, r], i) => [
		"bike",
		c,
		r,
		{
			turn: .25,
			color: [
				"#d8574a",
				"#8fb4ac",
				"#f0c86a",
				"#6d8f96",
				"#e8a88a",
				"#5f7a8a"
			][i]
		}
	]),
	[
		"tub",
		24,
		16
	],
	[
		"tub",
		40,
		16
	],
	[
		"pots",
		58,
		26
	],
	[
		"pots",
		6,
		7
	],
	[
		"blooms",
		30,
		7
	],
	[
		"blooms",
		33,
		7
	],
	[
		"tuft",
		57,
		1,
		{ flat: true }
	],
	[
		"tuft",
		61,
		4,
		{ flat: true }
	],
	[
		"tuft",
		55,
		2,
		{ flat: true }
	],
	[
		"tuft",
		12,
		11,
		{ flat: true }
	]
];
var north = (who) => [who, {
	sit: .16,
	z: .3,
	face: 0
}];
var south = (who) => [who, {
	sit: .16,
	z: -.3,
	face: Math.PI
}];
var SUPPER = {
	id: "c3eve",
	end: "ladder",
	chapter: 3,
	where: "Main Street, seven at night",
	theme: "town",
	music: "supper",
	map: townMap(EVENING, eveningMore),
	props: townProps,
	people: {
		pam: ["PAM", { face: 1.3 }],
		raj: ["RAJ", { face: -.8 }],
		tilly: ["TILLY", { face: .5 }],
		yusuf: north("YUSUF"),
		lindqvist: north("LINDQVIST"),
		abel: north("ABEL"),
		carmen: north("CARMEN"),
		bettina: north("BETTINA"),
		gus: north("GUS"),
		gus2: north("GUS2"),
		junie: north("JUNIE"),
		warren: ["WARREN", {
			sit: 0,
			z: .3,
			face: 0
		}],
		delphine: north("DELPHINE"),
		nine: north("NINE"),
		carol: north("CAROL"),
		nb1: north("NB1"),
		nb2: south("NB2"),
		nb3: south("NB5"),
		nb4: south("NB4"),
		nb5: south("NB0")
	},
	try: {
		lvl: 18,
		xp: 0,
		kits: 3,
		text: "A hundred feet of supper, two speeches, and an empty chair"
	},
	help: (t) => t.has("moved") ? "East along Main Street, then north past the shops. The hedge is in the far corner, behind the last house." : "Your two chairs are in the middle of the table, on the near side. Or talk to people first. The far side is easiest from the shops.",
	async play(t) {
		await t.open("S", -Math.PI / 2);
		await t.first(L3["the-same-light"], { at: "pam" });
		t.stroll("rice", L3.rice, () => true);
		t.stroll("reading", L3["reading-glasses"], (c) => c.c <= 34);
		const talk = (at, lines, o = {}) => t.look(at, "Talk", lines, {
			top: o.top ?? 1.7,
			then: () => {
				t.set("met2:" + at);
				o.then?.();
			}
		});
		for (const [at, k] of [
			["bettina", "bettina"],
			["carmen", "carmen"],
			["abel", "abel"],
			["yusuf", "yusuf-with-an-empty-chair-beside-him"],
			["warren", "warren-nine-chairs-away"],
			["raj", "raj"],
			["tilly", "tilly-with-a-covered-basket"]
		]) talk(at, () => L3[k], { top: at === "raj" || at === "tilly" ? 2.2 : 1.7 });
		talk("lindqvist", () => L3["mr-lindqvist"], { then: () => t.set("boots") });
		talk("junie", () => L3[t.has("junie=1") ? "junie.if-you-let-her-win" : "junie.if-you-played-her-for"], { top: 1.4 });
		t.overhear("six2", "nb2", L3["the-six-2"], 5);
		t.overhear("vote", "nb5", L3["the-vote"], 5);
		const aim = () => t.has("moved") ? t.goal("Find the ladder: the hedge past the last lamp", "ladder") : t.goal("Sit down at the table when you are ready", "seats");
		aim();
		const sit = async () => {
			await t.finish();
			const { s } = t;
			const w = (n) => s.whose(n);
			await t.seat("s1", "s2");
			if (!t.has("toast")) {
				const both = ["GUS", "GUS2"].map((n) => w(n));
				const glass = both.map((g) => {
					const m = new PropBuilder().add(cyl$1(.045, .034, .13, 14), "#dff4fa", [
						.08,
						.1,
						.2,
						0
					], {}).add(cyl$1(.036, .032, .07, 14), "#b8384c", PAINT, { y: -.02 }).build("#ffe0b0", .2);
					m.position.set(0, -.3, .07);
					g.rig.bones.get("foreR")?.add(m);
					return m;
				});
				let up = true;
				t.every((q) => {
					if (up) for (const g of both) g.gesture(q - .45);
				});
				for (const g of both) {
					g.sit = false;
					g.pos.y = 0;
					g.pos.z -= .3;
				}
				await t.shot(L3["a-toast"], [
					w("MAGS"),
					w("TEO"),
					w("GUS"),
					w("GUS2"),
					w("BETTINA")
				]);
				up = false;
				for (const m of glass) m.removeFromParent();
				for (const g of both) {
					g.sit = true;
					g.pos.y = .16;
					g.pos.z += .3;
				}
				t.set("toast");
			}
			if (!t.has("mags=0") && !t.has("mags=1")) {
				s.dark.classList.add("on");
				await s.wait(.35);
				t.gone4now("mags");
				s.dark.classList.remove("on");
				w("TEO").face(t.grid.at("s1").x, t.grid.at("s1").z);
				await t.shot(L3["wheres-mags"], [w("TEO"), w("JUNIE")]);
				if (await t.choose("mags", "Her chair is empty. What does Teo do?", ["Go and find her", "Let her be, and keep her food warm"]) === 0) {
					s.dark.classList.add("on");
					await s.wait(.35);
					t.rise();
					t.gone4now("");
					await t.apart("binM", "binT", "bins");
					const m = w("MAGS");
					m.pos.z += .45;
					m.heading = Math.PI + .25;
					w("TEO").face(m.pos.x, m.pos.z);
					const handset = new PropBuilder().add(rbox$2(.05, .24, .06, .02), "#f4f6f8", PAINT, {}).add(rbox$2(.06, .06, .08, .02), "#dfe5ea", PAINT, {
						y: .1,
						z: .02
					}).add(rbox$2(.06, .06, .08, .02), "#dfe5ea", PAINT, {
						y: -.1,
						z: .02
					}).build("#ffe0b0", .2);
					handset.position.set(-.13, .04, .05);
					handset.rotation.z = -.16;
					m.rig.bones.get("head")?.add(handset);
					let talking = true;
					t.every((q) => {
						if (talking) m.gesture(q - .3);
					});
					await t.shot(L3["choice-follow-her-or-leave-her-be.if-you-follow-her"], [m, w("TEO")], {
						yaw: Math.PI - .35,
						tilt: .3
					});
					talking = false;
					handset.removeFromParent();
					await t.seat("s1", "s2");
				} else {
					s.dark.classList.add("on");
					await s.wait(1.1);
					t.gone4now("");
					await t.seat("s1", "s2");
					await t.shot(L3["choice-follow-her-or-leave-her-be.if-you-leave-her-be"], [w("MAGS"), w("TEO")]);
				}
			}
			s.dark.classList.add("on");
			await s.wait(.3);
			t.move("DELPHINE", "s0", Math.PI);
			const d = w("DELPHINE");
			d.sit = true;
			d.pos.y = .16;
			d.pos.z -= .3;
			s.dark.classList.remove("on");
			await t.shot(L3["delphine-moves-over"], [
				w("MAGS"),
				w("TEO"),
				d,
				w("NINE")
			]);
			t.rise();
			t.set("moved");
			aim();
		};
		t.spot("seats", "Sit down", sit, {
			when: () => !t.has("moved"),
			top: 1.5
		});
		if (t.has("moved")) t.gone("DELPHINE");
		t.prowl("lane", ["lane"], [
			"greeter",
			"hugger",
			"hugger"
		], {
			name: "The Party's This Way",
			who: "INES",
			text: "One of them talks and two of them hug. Same as the orchard, only more of it.",
			music: "sunshine",
			place: "mainst",
			level: 18,
			meet: "lane",
			before: L3["before-the-fight-in-the-lane"]
		}, async () => aim(), 0, (c) => c.c >= 54 && c.r <= 10);
		t.spot("ladder", "Look up", async () => {
			if (!t.has("moved")) return;
			await t.finish();
			t.set("atladder");
		}, {
			reach: 3,
			when: () => t.has("moved"),
			top: 2.8
		});
		await t.until(() => t.has("atladder"));
	}
};
var CLIMB = {
	id: "c3climb",
	end: "ladder",
	chapter: 3,
	where: "The ladder to the sky",
	theme: "town",
	music: "supper",
	map: townMap({
		...EVENING,
		S: [60, 5],
		base: [60, 2]
	}, eveningMore.filter(([, c, r]) => !(r === 2 && c > 57)).concat([[
		"hedge",
		57,
		1
	], [
		"hedge",
		58,
		1
	]])),
	props: townProps,
	try: {
		lvl: 18,
		xp: 60,
		kits: 3,
		text: "Sixty feet of ladder, and a story about a sandwich"
	},
	help: () => "The ladder starts behind the hedge, in the far corner.",
	async play(t) {
		await t.open("S", Math.PI);
		const { s } = t;
		const x = 120;
		s.area.group.add(skyTop(x));
		if (!t.has("in:c3climb")) {
			t.away = "both";
			s.look([
				113,
				2.2,
				13
			], [
				122.4,
				11,
				-11
			], 58, 9, true);
			await s.talk(L3["the-ladder"].slice(0, 1), false);
			t.away = "";
			await t.shot(L3["the-ladder"].slice(1), [s.me, s.pal], {
				yaw: -.45,
				tilt: .3
			});
			t.set("in:c3climb");
		}
		t.goal("Climb", "ladder");
		t.spot("ladder", "Climb", async () => {
			const lines = L3["up-a-ladder"];
			const mags = s.whose("MAGS");
			const teo = s.whose("TEO");
			s.dark.classList.add("on");
			await s.wait(.35);
			let k = 0;
			let to = .16;
			let on = true;
			t.every((_q, dt) => {
				if (!on) return;
				k += Math.max(-1, Math.min(1, to - k)) * Math.min(1, dt * .85);
				for (const [w, d] of [[mags, .115], [teo, 0]]) {
					const [y, z] = climbAt(Math.min(.985, k + d));
					w.pos.set(x, y, z);
					w.heading = Math.PI;
					w.push = .85;
				}
			});
			const eye = (snap = false) => {
				const [y, z] = climbAt(Math.min(1, to + .06));
				s.look([
					114.6 - to * 1.5,
					y + 2.6,
					z + 8.2
				], [
					120.9,
					y - .5,
					z - 1.2
				], 44, .9, snap);
			};
			await s.wait(.1);
			eye(true);
			s.dark.classList.remove("on");
			for (const [i, l] of lines.entries()) {
				to = .16 + (i + 1) / lines.length * .66;
				eye();
				await s.talk([l], false);
			}
			to = .9;
			eye();
			await s.wait(1.4);
			on = false;
			for (const w of [mags, teo]) w.push = 0;
			t.set("climbed");
		}, {
			reach: 3.4,
			top: 2.8
		});
		await t.until(() => t.has("climbed"));
	}
};
var BACK = {
	id: "c3sky",
	end: "chair",
	chapter: 3,
	where: "Behind the sky",
	theme: "street",
	music: "downpour",
	rain: true,
	bare: true,
	map: {
		rows: [
			"                                          ",
			"                                          ",
			"     .......    ........    ........      ",
			"     ...Q...kkkk...T....    ...V....      ",
			"     .......    ........    ........      ",
			"          d       g   h      i    j       ",
			"          d       g   h      i    j       ",
			"          d       g   h      i    j       ",
			" ......  ......  ......  ......  ........ ",
			" S..P..aa...R..bb..U...cc...W..  ........ ",
			" ......  ......  ......  ......  ........ ",
			" ZZZZZZ  ZZZZZZ  ZZZZZZ  ZZZZZZ  ZZZZZZZZ ",
			"                                          "
		],
		solid: "PQRTUVWZ",
		gates: "abcdghijk",
		marks: {
			post: [26, 8],
			chair: [39, 8],
			frame: [35, 10],
			read: [35, 9],
			readM: [34, 9],
			readT: [36, 9],
			rail: [37, 8],
			sky: [3, 10]
		}
	},
	props: { Z: "skyback" },
	try: {
		lvl: 18,
		xp: 80,
		kits: 3,
		text: "Rain, four thousand tents, and something big on rails"
	},
	help: (t) => t.has("agreement") ? "Delphine is at the end of the walkway, under the umbrella." : "The letters on a winch are the pieces it moves. What is out goes in, and what is in comes out. Try going along the far side, too.",
	async play(t) {
		await t.open("S", Math.PI / 2);
		const { s } = t;
		const night = waiting(84);
		s.area.group.add(night.group);
		t.every((q) => night.tick(q));
		railings(t);
		t.spans("abcdghijk", "abcdghijk");
		for (const [at, flips] of Object.entries(WINCH)) t.breaker(at, flips);
		if (!t.has("rain")) {
			const two = [s.me, s.pal];
			await t.shot(L3.rain, two, {
				yaw: Math.PI - .5,
				tilt: .16,
				far: 8.2
			});
			t.set("rain");
		}
		const garbage = async () => {
			if (t.has("garbage")) return;
			await t.finish();
			if (s.me.pos.distanceTo(s.pal.pos) > 4.5) s.beside(s.duo()[0]);
			const look = {
				yaw: .2,
				tilt: .33,
				far: 8.4
			};
			const l = L3["where-the-garbage-goes"];
			await t.shot(l.slice(0, -1), [s.me, s.pal], look);
			let wave = true;
			const from = s.now + 1;
			t.every((q) => {
				if (wave && q > from) s.whose("TEO")?.gesture(q - .3 - Math.abs(Math.sin(q * 3)) * .3);
			});
			await t.shot(l.slice(-1), [s.me, s.pal], look);
			wave = false;
			t.set("garbage");
			aim();
		};
		const aim = () => t.has("agreement") ? t.goal("Somebody is sitting at the end of the walkway", "chair") : t.goal("Get to the far end of the walkway", "read");
		aim();
		t.prowl("upkeep", ["post"], [
			"drone",
			"modbot",
			"drone"
		], {
			name: "Upkeep",
			who: "INES",
			text: "They're maintenance. They think you're a loose panel. The Mod Bot shuts one of you up, so get it out of the way.",
			music: "sunshine",
			place: "backsky",
			level: 18
		}, async () => aim(), 0, (c) => c.r >= 8 && c.c >= 26 && c.c <= 31);
		if (!t.has("garbage")) t.zone("garbagezone", (c) => c.r <= 4 || c.c >= 17, garbage);
		const read = async () => {
			if (t.has("agreement")) return;
			await garbage();
			await t.apart("readM", "readT", "frame");
			await t.shot(L3["the-agreement"], [s.me, s.pal], {
				yaw: Math.PI - .42,
				tilt: .26,
				far: 7
			});
			t.set("agreement");
			aim();
		};
		if (!t.has("agreement")) t.zone("readzone", (c) => c.c >= 34, read);
		t.spot("read", "Read", read, {
			when: () => !t.has("agreement"),
			top: 3
		});
		t.spot("chair", "Talk", async () => {
			await read();
			if (!t.has("job")) {
				await t.say(L3["delphines-job"], { at: "chair" });
				t.set("job");
			}
			if (!t.has("keeper")) {
				E.app.snd.boom();
				E.app.cam.shake(1);
				await t.fight("keeper", {
					name: "The Groundskeeper",
					foes: ["keeper"],
					who: "INES",
					text: "Both buckets full means jump. Every lamp you break costs it a turn. It has eight.",
					music: "dusk",
					place: "backsky",
					level: 18,
					before: L3["the-groundskeeper"],
					meet: "rail",
					view: {
						yaw: -.3,
						tilt: .2,
						far: 10.5,
						high: 1.75
					}
				});
				t.set("keeper");
				t.pay(8);
			}
			t.set("skydone");
		}, {
			top: 2.6,
			reach: 3
		});
		await t.until(() => t.has("skydone"));
	},
	people: { chair: ["DELPHINE", {
		sit: .1,
		face: 0
	}] }
};
/** Which winch moves what. Found by trying a great many, see tests/paper.mjs --search. */
var WINCH = {
	P: "ai",
	Q: "djk",
	R: "dk",
	T: "ch",
	U: "bh",
	V: "a",
	W: "gk"
};
/** Yellow rails wherever the steel stops, but not where a piece can slide out. */
function railings(t) {
	const { rows } = t.def.map;
	const b = new PropBuilder();
	const at = (c, r) => rows[r]?.[c] ?? " ";
	rows.forEach((row, r) => [...row].forEach((ch, c) => {
		if (ch === " " || ch === "Z" || /[a-l]/.test(ch)) return;
		b.add(rbox$2(2, .3, 2, .02), "#3b4148", STEEL, {
			x: c * 2,
			y: -.2,
			z: r * 2
		});
		for (const [a, d] of [
			[1, 0],
			[-1, 0],
			[0, -1]
		]) {
			if (at(c + a, r + d) !== " ") continue;
			const x = c * 2 + a * .96;
			const z = r * 2 + d * .96;
			for (const y of [.5, .98]) b.add(cyl$1(.028, .028, 2, 7), "#e0b45a", STEEL, a ? {
				x,
				y,
				z,
				rx: Math.PI / 2
			} : {
				x,
				y,
				z,
				rz: Math.PI / 2
			});
			b.add(cyl$1(.032, .032, 1, 7), "#e0b45a", STEEL, {
				x: x + (a ? 0 : -.96),
				y: .5,
				z: z + (a ? -.96 : 0)
			});
		}
		if (c % 5 === 1 && at(c, r + 1) !== ".") b.add(rbox$2(.3, 12, .3, .02), "#2c3238", STEEL, {
			x: c * 2,
			y: -6.2,
			z: r * 2
		});
	}));
	const m = b.build("#ffb06a", .2);
	m.receiveShadow = true;
	t.s.area.group.add(m);
}
var LEAK = {
	id: "c3leak",
	end: "S",
	chapter: 3,
	where: "A hole in the evening",
	theme: "town",
	music: "downpour",
	map: {
		...SUPPER.map,
		marks: {
			...EVENING,
			S: [37, 21],
			two: [38, 21]
		}
	},
	props: townProps,
	people: Object.fromEntries(Object.entries(SUPPER.people).filter(([k]) => k !== "delphine" && k !== "raj")),
	try: {
		lvl: 19,
		xp: 60,
		kits: 3,
		text: "What the town sees when a square of the sunset goes out"
	},
	async play(t) {
		const { s } = t;
		await t.open("S", Math.PI);
		s.dark.classList.add("on");
		s.scene();
		const hole = new PropBuilder().add(rbox$2(7, 5.4, .2, .01), "#0a101c", [
			1,
			0,
			0,
			0
		], {}).build("#000000", 0);
		hole.position.set(98, 15.4, -13.7);
		const rain = downpour(74, 33.5, 8.5, 8);
		t.every((q) => {
			rain.position.y = -(q * 13 % 15);
			for (const n of [
				"CAROL",
				"NB1",
				"NB4",
				"NB0",
				"WARREN"
			]) s.whose(n)?.gesture(q - .45);
		});
		const shaft = new PropBuilder().add(new BoxGeometry(8.6, 14, 8), "#ffffff", PAINT, {
			x: 78.2,
			y: 7,
			z: 37.5
		}).build("#000000", 0);
		shaft.material.dispose();
		shaft.material = new MeshBasicMaterial({
			color: "#2c3a5c",
			transparent: true,
			opacity: .13,
			depthWrite: false
		});
		shaft.castShadow = shaft.receiveShadow = false;
		const wet = new PropBuilder();
		for (const [px, pz, k] of [
			[
				76,
				41,
				1.3
			],
			[
				79.5,
				41.6,
				1
			],
			[
				81.6,
				36.6,
				1.2
			],
			[
				75,
				35.4,
				.8
			],
			[
				78.4,
				34.6,
				1
			]
		]) wet.add(cyl$1(k, k, .012, 22), "#3a4450", [
			.04,
			.35,
			.03,
			0
		], {
			x: px,
			y: .02,
			z: pz
		});
		s.area.group.add(hole, rain, shaft, wet.build("#9fb8e0", .2));
		t.gone4now("both");
		s.look([
			69,
			6.6,
			56
		], [
			77.4,
			.6,
			30
		], 58, 9, true);
		await s.wait(.4);
		s.dark.classList.remove("on");
		E.app.snd.noise(E.app.snd.sfx, E.app.snd.ctx.currentTime, 1.6, .12, 1400, "bandpass", .5, 3200);
		await s.talk(L3["the-groundskeeper.after-the-fight"].slice(0, 1), false);
		s.dark.classList.add("on");
		await s.wait(.4);
		const x = 120;
		s.area.group.add(skyTop(x));
		const up = [
			[t.person("ladder", "DELPHINE", { face: .1 }), 3.9],
			[s.whose("MAGS"), 2.5],
			[s.whose("TEO"), 1.2]
		];
		t.every(() => {
			for (const [w, dx] of up) w.pos.set(x + dx, TOP_Y, -12.4);
		});
		t.gone4now("");
		for (const [w] of up) w.heading = -.35;
		s.look([
			118.8,
			TOP_Y + 2.1,
			-4.6
		], [
			122.6,
			TOP_Y + 1.15,
			-12.6
		], 38, 9, true);
		await s.wait(.3);
		s.dark.classList.remove("on");
		await s.talk(L3["the-groundskeeper.after-the-fight"].slice(1), false);
		t.set("leaked");
	}
};
/** Rain over one piece of ground. It is as tall as two falls, so it can start over without anybody seeing. */
function downpour(x, z, w, d) {
	const b = new PropBuilder();
	for (let i = 0; i < 520; i++) b.add(new BoxGeometry(.03, .62, .03), "#ffffff", PAINT, {
		x: x + i * 37 % 101 / 101 * w,
		y: i % 260 * 61 % 263 / 263 * 15 + (i < 260 ? 0 : 15),
		z: z + i * 17 % 89 / 89 * d,
		rx: .08
	});
	const m = b.build("#000000", 0);
	m.material.dispose();
	m.material = new MeshBasicMaterial({
		color: "#dcebff",
		transparent: true,
		opacity: .8
	});
	m.castShadow = false;
	m.frustumCulled = false;
	return m;
}
/** A telephone at somebody's ear. Gives back what takes it away again. */
function onThePhone(t, w) {
	const m = new PropBuilder().add(rbox$2(.05, .24, .06, .02), "#f4f6f8", PAINT, {}).add(rbox$2(.06, .06, .08, .02), "#dfe5ea", PAINT, {
		y: .1,
		z: .02
	}).add(rbox$2(.06, .06, .08, .02), "#dfe5ea", PAINT, {
		y: -.1,
		z: .02
	}).build("#ffe0b0", .2);
	m.position.set(-.13, .04, .05);
	m.rotation.z = -.16;
	w.rig.bones.get("head")?.add(m);
	let on = true;
	t.every((q) => {
		if (on) w.gesture(q - .3);
	});
	return () => {
		on = false;
		m.removeFromParent();
	};
}
var WINDOWS = [
	[
		"w1",
		6,
		"#8fb4ac"
	],
	[
		"w2",
		9,
		"#c98a5a"
	],
	[
		"w3",
		14,
		"#a08ab8"
	],
	[
		"w4",
		18,
		"#c9a45a"
	]
];
var CH3 = [
	ORCHARD,
	ARRIVE,
	NUMBER43,
	BORROWED,
	FIRST,
	SECOND,
	THIRD,
	DOCK,
	SUPPER,
	CLIMB,
	BACK,
	LEAK,
	{
		id: "c3night",
		end: "bed1",
		chapter: 3,
		where: "Number 43, midnight",
		theme: "market",
		music: "candle",
		map: {
			rows: HOME,
			solid: "kzRTBbop",
			marks: {
				bed1: [9, 2],
				bed2: [16, 4],
				w1: [6, 1],
				w2: [9, 1],
				w3: [14, 1],
				w4: [18, 1],
				atPhone: [5, 2],
				sink: [2, 2],
				byBench: [14, 2]
			}
		},
		props: {
			k: ["kitchen", { shelf: true }],
			z: ["kitchen", { sink: true }],
			R: "stove",
			p: "wallphone",
			T: "fortwo",
			B: "vise",
			b: "goodbed",
			o: "boots",
			X: ["exit", { text: "PORCH" }]
		},
		try: {
			lvl: 19,
			xp: 90,
			kits: 3,
			text: "Four windows, four blankets, one candle, and the longest talk of the chapter"
		},
		help: (t) => t.has("talked") ? "The beds are in the back rooms. Nine-Seventeen is at the sink, if you want to talk." : "Two blankets on each bed, four windows. Take one, hang it, take the next.",
		async play(t) {
			const { s } = t;
			const hung = () => WINDOWS.filter(([id]) => t.has(`hung:${id}`)).length;
			await t.open("S", Math.PI);
			const { group } = s.area;
			const stage = E.app.stage;
			const panes = /* @__PURE__ */ new Map();
			for (const [id, c, color] of WINDOWS) {
				const x = c * 2;
				const g = new Group();
				const b = new PropBuilder().add(rbox$2(1.5, 1.2, .08, .02), "#fbf6ea", PAINT, {
					x,
					y: 1.75,
					z: 1.04
				}).add(rbox$2(1.3, 1, .1, .01), "#ff9a3c", glow(1.5), {
					x,
					y: 1.75,
					z: 1.05
				}).add(rbox$2(.05, 1, .13, .01), "#fbf6ea", PAINT, {
					x,
					y: 1.75,
					z: 1.06
				}).add(rbox$2(1.3, .05, .13, .01), "#fbf6ea", PAINT, {
					x,
					y: 1.75,
					z: 1.06
				});
				for (const q of [-.82, .82]) b.add(rbox$2(.36, 1.4, .08, .03), "#e8a88a", [
					.9,
					0,
					0,
					.2
				], {
					x: x + q,
					y: 1.72,
					z: 1.12
				});
				group.add(b.build("#ffb060", .2));
				const beam = new PropBuilder().add(rbox$2(1.3, .012, 3.6, .002), "#ffffff", PAINT, {
					x: x + .9,
					y: .03,
					z: 3.92,
					ry: .42
				}).build("#000000", 0);
				beam.material.dispose();
				beam.material = new MeshBasicMaterial({
					color: "#ff9a3c",
					transparent: true,
					opacity: .3,
					depthWrite: false
				});
				beam.receiveShadow = false;
				g.add(beam, halo(3.4, "#a85a1c", x, 1.7, 1.52));
				group.add(g);
				panes.set(id, g);
			}
			const hang = (id, tone = "") => {
				const [, c, own] = WINDOWS.find((w) => w[0] === id);
				const color = tone || own;
				group.remove(panes.get(id));
				const b = new PropBuilder().add(rbox$2(2.1, 1.75, .07, .03), color, [
					.95,
					0,
					0,
					.3
				], {
					x: c * 2,
					y: 1.72,
					z: 1.24,
					rz: c % 4 ? .02 : -.025
				}).add(rbox$2(2.06, .14, .08, .02), "#fbf3e2", [
					.95,
					0,
					0,
					.3
				], {
					x: c * 2,
					y: 1,
					z: 1.25
				});
				for (const [q, y] of [
					[-.95, 2.5],
					[.95, 2.5],
					[-.95, .98],
					[.95, .98]
				]) b.add(rbox$2(.3, .08, .02, .004), "#b9c0c6", STEEL, {
					x: c * 2 + q,
					y,
					z: 1.3,
					rz: q * y > 0 ? -.7 : .7
				});
				group.add(b.build("#ffcf90", .1));
			};
			for (const [id] of WINDOWS) if (t.has(`hung:${id}`)) hang(id);
			const pile = WINDOWS.map(([, , color], i) => {
				const at = t.grid.at(i < 2 ? "bed1" : "bed2");
				const m = new PropBuilder().add(rbox$2(1.2, .17, .62, .06), color, [
					.95,
					0,
					0,
					.3
				], {
					x: at.x,
					y: .86 + (i % 2 ? 0 : .17),
					z: at.z + .55
				}).add(rbox$2(1.18, .05, .6, .02), "#fbf3e2", [
					.95,
					0,
					0,
					.3
				], {
					x: at.x,
					y: .92 + (i % 2 ? 0 : .17),
					z: at.z + .57
				}).build("#ffcf90", .1);
				m.visible = i >= hung();
				group.add(m);
				return m;
			});
			const candle = new PointLight("#ffae58", 0, 9, 1.7);
			candle.position.set(6, 1.45, 8);
			group.add(candle);
			let dark = hung() / 4;
			let lit = t.has("dark");
			let flame = lit ? 1 : 0;
			let trim = 0;
			const air = stage.scene;
			const usual = air.environmentIntensity;
			t.leaving.push(() => {
				air.environmentIntensity = usual;
			});
			t.every((q, dt) => {
				dark += (hung() / 4 - dark) * Math.min(1, dt * 2);
				flame += ((lit ? 1 : 0) - flame) * Math.min(1, dt * 1.2);
				trim = Math.max(0, trim - dt * .5);
				const on = 1 - dark;
				air.environmentIntensity = usual * (.1 + flame * .16 + on * .9);
				stage.hemi.intensity = .045 + flame * .03 + on * .6;
				stage.key.intensity = .03 + on * 1.2;
				stage.key.color.set("#ff9c50");
				stage.hemi.color.set(on > .05 ? "#ffc890" : "#8fa0c8");
				stage.lamp.intensity = .7 + on * 5.5;
				E.lite.uLitOn.value = .02 + on * 2.3;
				candle.intensity = flame * (12 + Math.sin(q * 11) * .7 + Math.sin(q * 23.7) * .5) * (1 - trim * .75);
			});
			if (!t.has("dark")) {
				const cut = L3.blankets.findIndex(([, l]) => l.startsWith("They hang blankets"));
				if (!t.has("in:c3night")) {
					await t.say(L3.blankets.slice(0, cut));
					t.set("in:c3night");
				}
				let bundle = null;
				let carrying = "";
				const used = {
					bed1: 0,
					bed2: 0
				};
				for (let i = 0; i < hung(); i++) used[i < 2 ? "bed1" : "bed2"]++;
				const aim = () => t.goal(carrying ? "Hang it over a window" : `Get a blanket off a bed (${hung()} of 4 windows)`, carrying ? WINDOWS.find(([id]) => !t.has(`hung:${id}`))?.[0] ?? "" : used.bed1 < 2 ? "bed1" : "bed2");
				aim();
				for (const bed of ["bed1", "bed2"]) t.spot(bed, "Take a blanket", (by) => {
					if (carrying || used[bed] > 1) return;
					const i = (bed === "bed1" ? 0 : 2) + used[bed]++;
					pile[i].visible = false;
					carrying = WINDOWS[i][2];
					const m = new PropBuilder().add(rbox$2(.52, .2, .34, .07), carrying, [
						.95,
						0,
						0,
						.3
					], {}).add(rbox$2(.5, .12, .3, .05), "#fbf3e2", [
						.95,
						0,
						0,
						.3
					], { y: .14 }).build("#ffcf90", .1);
					m.position.set(0, .2, .32);
					(by?.rig)?.bones.get("torso")?.add(m);
					bundle = m;
					E.app.snd.noise(E.app.snd.sfx, E.app.snd.ctx.currentTime, .35, .12, 900, "bandpass", .6, 500);
					aim();
				}, {
					when: () => !carrying && used[bed] < 2,
					reach: 3.1,
					top: 1.5
				});
				for (const [id] of WINDOWS) t.spot(id, "Hang it", () => {
					if (!carrying || t.has(`hung:${id}`)) return;
					bundle?.removeFromParent();
					bundle = null;
					hang(id, carrying);
					carrying = "";
					t.set(`hung:${id}`);
					E.app.snd.noise(E.app.snd.sfx, E.app.snd.ctx.currentTime, .5, .16, 2600, "bandpass", .8, 1200);
					aim();
				}, {
					when: () => !!carrying && !t.has(`hung:${id}`),
					reach: 3.3,
					top: 2.5
				});
				await t.until(() => hung() === 4);
				await s.wait(.9);
				t.set("dark");
				await s.wait(.7);
				await t.say(L3.blankets.slice(cut));
			}
			const mags = s.whose("MAGS");
			const teo = s.whose("TEO");
			const sit = async () => {
				s.dark.classList.add("on");
				await s.wait(.4);
				lit = true;
				const p = t.grid.at("T");
				for (const [w, q] of [[mags, -1], [teo, 1]]) {
					w.sit = true;
					w.place(p.x + q * .95, .16, p.z + .06, -q * Math.PI / 2);
				}
				s.trail = [];
				s.dark.classList.remove("on");
				await s.wait(.4);
			};
			const CAMS = [
				{
					yaw: .05,
					tilt: .3,
					far: 5.6
				},
				{
					yaw: -.55,
					tilt: .22,
					far: 4.9
				},
				{
					yaw: .55,
					tilt: .22,
					far: 4.9
				},
				{
					yaw: .2,
					tilt: .42,
					far: 6
				}
			];
			let cam = 0;
			const over = async (lines, step = 5) => {
				for (let i = 0; i < lines.length; i += step) await t.shot(lines.slice(i, i + step), [mags, teo], {
					...CAMS[cam++ % CAMS.length],
					high: .95
				});
			};
			if (!t.has("talked")) {
				await sit();
				if (!t.has("date")) {
					await over(L3["the-date-on-the-label"]);
					await over(L3[t.has("mags=1") ? "the-date-on-the-label.if-you-left-her-be" : "the-date-on-the-label.if-you-followed-her"]);
					await over(L3["the-date-on-the-label.both"]);
					t.set("date");
				}
				if (!t.has("nora")) {
					const wick = L3.nora.findIndex(([, l]) => l.startsWith("The candle needs"));
					await over(L3.nora.slice(0, wick), 4);
					trim = 1;
					await over(L3.nora.slice(wick), 4);
					t.set("nora");
				}
				await over(L3["somebody-still-around"]);
				let ringing = true;
				let last = 0;
				const { snd } = E.app;
				t.every((q) => {
					if (!ringing || q - last < 3 || !snd.ok()) return;
					last = q;
					for (const [i, f] of [
						660,
						830,
						660,
						830
					].entries()) snd.tone(snd.sfx, f, snd.ctx.currentTime + i * .09, .16, .035, "sine");
				});
				await t.shot(L3["choice-the-phone-on-the-wall"], [mags, teo], {
					...CAMS[3],
					high: .95
				});
				if (await t.choose("phone43", "It rings again. What does Mags do?", ["Pick it up, and tell it to stop", "Let it ring"]) === 0) {
					ringing = false;
					s.dark.classList.add("on");
					await s.wait(.35);
					mags.sit = false;
					s.put(mags, 5, 2, Math.PI);
					mags.pos.z -= .5;
					mags.heading = .35;
					s.dark.classList.remove("on");
					const down = onThePhone(t, mags);
					const l = L3["choice-the-phone-on-the-wall.pick-it-up-and-tell"];
					await t.shot(l.slice(0, -1), [mags, teo], {
						yaw: .85,
						tilt: .34,
						far: 6.9,
						high: .75
					});
					down();
					await t.shot(l.slice(-1), [mags, teo], {
						yaw: .7,
						tilt: .42,
						far: 7.4,
						high: .7
					});
				} else {
					await over(L3["choice-the-phone-on-the-wall.let-it-ring"]);
					ringing = false;
				}
				t.set("talked");
			}
			s.dark.classList.add("on");
			await s.wait(.4);
			t.rise();
			for (const w of [mags, teo]) w.sit = false;
			s.put(s.duo()[0], 3, 6, Math.PI);
			s.put(s.duo()[1], 4, 6, Math.PI);
			t.person("sink", "NINE", { face: Math.PI - .5 });
			s.follow(true);
			s.dark.classList.remove("on");
			t.goal("Get some sleep", "bed1");
			t.look("sink", "Talk", L3["nineseventeen-at-the-sink"], { then: () => t.set("met3:nine") });
			t.spot("B", "Look", async () => {
				if (t.people.has("NINE")) {
					s.dark.classList.add("on");
					await s.wait(.25);
					t.move("NINE", "byBench", .9);
					s.dark.classList.remove("on");
				}
				await t.say(L3["the-bench"], { at: "B" });
				s.dark.classList.add("on");
				await s.wait(.25);
				t.move("NINE", "sink", Math.PI - .5);
				s.dark.classList.remove("on");
				t.set("bench43");
			}, { top: 2.2 });
			t.spot("bed1", "Sleep", async () => {
				t.set("slept");
			}, {
				reach: 3.1,
				top: 1.6
			});
			await t.until(() => t.has("slept"));
		}
	}
];
// src/dressing.ts
var T$1 = 2;
/** Parking bays: a row of white lines, some of them worn away. */
var bays = (p, c, r, n, deep = 2, first = 1) => {
	for (let i = 0; i <= n; i++) p.line([[c * T$1 - 1 + i * T$1 * 1.3, r * T$1 - 1], [c * T$1 - 1 + i * T$1 * 1.3, r * T$1 - 1 + deep * T$1]], "#d8d4c8", .11, .5 + p.rnd() * .3);
	for (let i = 0; i < n; i++) p.text(String(first + i), c * T$1 - 1 + (i + .5) * T$1 * 1.3, r * T$1 - 1 + deep * T$1 - .5, .6, "#d8d4c8", .5);
	p.rub(c * T$1 - 1, r * T$1 - 1, n * T$1 * 1.3, deep * T$1, n * 5);
};
var tracks = (p, pts, w = 1.4) => {
	for (const s of [-w / 2, w / 2]) {
		const l = pts.map(([x, y]) => [x * T$1 + s, y * T$1 + s * .4]);
		p.line(l, p.s.dirt, .26, .13);
		p.line(l, p.s.dirt, .2, .2, [.07, .06]);
	}
};
var oil = (p, ...at) => {
	for (const [c, r] of at) {
		p.blob(c * T$1, r * T$1, .5 + p.rnd() * .4, "rgba(8,8,10,.55)");
		p.spot(c * T$1, r * T$1, 1.3, "#08080a", .4);
	}
};
var market = {
	skin: "market",
	paint(p) {
		for (let c = 6; c < 20; c++) if (c % 3 !== 2) p.grate(c * T$1 - 1, 15.4, 2, .5);
		p.rug(41, 2.6, 6.5, 3.6, "#6a2f35", "#c79a5a");
		p.rug(46.2, 15.6, 3, 2.2, "#2f5a5e", "#d8c9a0");
		p.rug(9, 4.4, 2.6, 1.6, "#7a4a2a", "#d9b46a");
		p.cable(2.6, 2.4, 10, 1.2);
		p.cable(10, 1.4, 18, 1.4, "#7a2a24");
		p.cable(2.6, 2.6, 8, 17.2, "#2a5a6a");
		p.cable(8, 17.4, 18, 17.2);
		p.cable(18, 1.6, 20, 11, "#c79a1c", .04);
		p.cable(20, 11, 27, 9.4);
		p.cable(27, 9.4, 46, 17.6, "#7a2a24");
		p.text("LOW ROW", 6.4, 20.4, .9, "#e0d8c4", .55, -.06);
		p.line([
			[9.2, 20.6],
			[5, 20.2],
			[4.4, 18.9]
		], "#e0d8c4", .1, .55);
		p.line([
			[4, 19.5],
			[4.4, 18.8],
			[5.1, 19.3]
		], "#e0d8c4", .1, .55);
		for (const [x, y] of [
			[22, 13],
			[30, 14.4],
			[15, 21.5],
			[34, 21]
		]) p.puddle(x, y, 1.1);
		oil(p, [8, 12.4], [19, 6]);
	},
	more: [
		[
			"bulbs",
			4,
			4,
			{
				flat: true,
				to: [11, 1],
				y: 3.9
			}
		],
		[
			"bulbs",
			4,
			5,
			{
				flat: true,
				to: [14, 5],
				y: 3.9
			}
		],
		[
			"bulbs",
			14,
			5,
			{
				flat: true,
				to: [21, 4],
				y: 3.9
			}
		],
		[
			"bulbs",
			4,
			11,
			{
				flat: true,
				to: [12, 9],
				y: 3.8,
				tones: [
					"#ff8f7a",
					"#ffd48a",
					"#7fd8c8"
				]
			}
		],
		[
			"bulbs",
			12,
			9,
			{
				flat: true,
				to: [20, 11],
				y: 3.8,
				tones: [
					"#ff8f7a",
					"#ffd48a",
					"#7fd8c8"
				]
			}
		],
		[
			"crates",
			6,
			1
		],
		[
			"produce",
			7,
			1
		],
		[
			"buckets",
			10,
			1
		],
		[
			"produce",
			11,
			1
		],
		[
			"crates",
			12,
			1
		],
		[
			"shutter",
			13,
			1,
			{
				w: 2,
				wide: 2,
				text: "BACK SOON"
			}
		],
		[
			"pots",
			16,
			1
		],
		[
			"stools",
			7,
			3
		],
		[
			"easel",
			4,
			2,
			{
				text: "NOODLES",
				sub: "4 BATTERIES"
			}
		],
		[
			"crates",
			1,
			5
		],
		[
			"buckets",
			1,
			6
		],
		[
			"reel",
			1,
			8
		],
		[
			"pallet",
			1,
			11,
			{ load: "boxes" }
		],
		[
			"bags",
			1,
			13
		],
		[
			"bags",
			2,
			13
		],
		[
			"fishboxes",
			5,
			9
		],
		[
			"fishboxes",
			6,
			9
		],
		[
			"crates",
			5,
			10
		],
		[
			"produce",
			11,
			9
		],
		[
			"shutter",
			12,
			10,
			{
				w: 2,
				wide: 2,
				text: "SOLD OUT",
				ink: "#d9a53a"
			}
		],
		[
			"stools",
			11,
			6
		],
		[
			"candles",
			10,
			4,
			{
				flat: true,
				y: .82,
				z: .1
			}
		],
		[
			"candles",
			9,
			5,
			{
				flat: true,
				y: .82
			}
		],
		[
			"pallet",
			17,
			13,
			{ load: "sacks" }
		],
		[
			"pallet",
			18,
			13,
			{ load: "wrap" }
		],
		[
			"generator",
			13,
			13
		],
		[
			"jerrycans",
			14,
			13
		],
		[
			"tires",
			6,
			13
		],
		[
			"bike",
			19,
			9,
			{ flat: true }
		],
		[
			"sofa2",
			22,
			1,
			{
				w: 2,
				color: "#4a5a4a"
			}
		],
		[
			"heater",
			24,
			1
		],
		[
			"filing",
			26,
			3,
			{ open: true }
		],
		[
			"pots",
			26,
			5
		],
		[
			"washing",
			23,
			13,
			{
				w: 3,
				wide: 3
			}
		],
		[
			"crates",
			26,
			8
		],
		[
			"stools",
			25,
			10
		],
		[
			"trolley",
			26,
			11
		],
		[
			"reel",
			19,
			7
		]
	]
};
var ward = {
	skin: "ward",
	paint(p) {
		for (const [x, y] of [
			[8, 6],
			[38, 6],
			[12, 16.4],
			[24, 16.4],
			[36, 16.4],
			[24, 24],
			[6, 24],
			[40, 24]
		]) p.light(x, y, 5.5, "#eaf6ff", .42);
		for (const [i, c] of [
			"#c8605a",
			"#d9a53a",
			"#3f8a88"
		].entries()) p.line([[1.2, 16.6 + i * .22], [44.8, 16.6 + i * .22]], c, .15, .75);
		p.line([[8.2, 16.6], [8.2, 4]], "#c8605a", .15, .75);
		p.line([[38, 16.6], [38, 4]], "#c8605a", .15, .75);
		p.line([[24.4, 16.8], [24.4, 26]], "#d9a53a", .15, .75);
		p.line([[39.6, 17], [39.6, 24]], "#3f8a88", .15, .75);
		p.text("WARD A", 13, 15.9, .55, "#8c3a36", .7);
		p.text("LOADING", 33, 15.9, .55, "#2a5f5e", .7);
		for (const c of [
			1,
			5,
			15,
			19
		]) {
			p.box(c * T$1 - .95, .9, 3.4, 3.6, "#7fa0a0", .22);
			p.line([[c * T$1 - .95, 4.5], [c * T$1 + 2.45, 4.5]], "#5f8f92", .07, .6, [.3, .2]);
		}
		p.hazard(37.4, 25.2, 4.4, .4, .8);
		p.cable(36, 16.6, 30, 9, "#c8762c", .07);
		p.cable(30, 9, 14, 8.6, "#c8762c", .07);
		p.cable(36, 16.8, 40, 10, "#c8762c", .07);
		p.cable(14, 8.6, 4, 5, "#c8762c", .07);
		for (let i = 0; i < 26; i++) p.line([[4 + p.rnd() * 38, 13.6 + p.rnd() * 5], [4 + p.rnd() * 38, 13.6 + p.rnd() * 5]].map(([x, y], k, l) => k ? [l[0][0] + (x - 23) * .06, y * .04 + l[0][1] * .96] : [x, y]), "#3a4a4e", .05, .3);
	},
	more: [
		[
			"curtain",
			2,
			1,
			{}
		],
		[
			"curtain",
			6,
			1,
			{}
		],
		[
			"curtain",
			16,
			1,
			{}
		],
		[
			"curtain",
			20,
			1,
			{}
		],
		[
			"medcart",
			8,
			2,
			{ turn: -1.4 }
		],
		[
			"wheelchair",
			1,
			3
		],
		[
			"bed",
			3,
			5
		],
		[
			"bed",
			6,
			5
		],
		[
			"curtain",
			5,
			5
		],
		[
			"bed",
			17,
			5
		],
		[
			"bed",
			20,
			5
		],
		[
			"curtain",
			18,
			5
		],
		[
			"medcart",
			22,
			3,
			{ turn: -1.5 }
		],
		[
			"lantern",
			4,
			3,
			{ flat: true }
		],
		[
			"lantern",
			18,
			3,
			{ flat: true }
		],
		[
			"bench2",
			10,
			1,
			{ w: 2 }
		],
		[
			"cooler",
			13,
			1
		],
		[
			"filing",
			12,
			1
		],
		[
			"counter",
			6,
			8,
			{
				w: 4,
				text: "NURSES"
			}
		],
		[
			"workdesk",
			7,
			7
		],
		[
			"wheelchair",
			1,
			9
		],
		[
			"bench2",
			13,
			7,
			{
				w: 2,
				color: "#6a7f8a"
			}
		],
		[
			"bench2",
			21,
			9,
			{ w: 1 }
		],
		[
			"cooler",
			12,
			7
		],
		[
			"medcart",
			16,
			7
		],
		[
			"filing",
			1,
			14
		],
		[
			"workdesk",
			5,
			11
		],
		[
			"pallet",
			7,
			14,
			{ load: "boxes" }
		],
		[
			"crates",
			1,
			11
		],
		[
			"lantern",
			3,
			14,
			{ flat: true }
		],
		[
			"sofa2",
			9,
			11,
			{
				w: 2,
				color: "#4f6f78"
			}
		],
		[
			"cooler",
			15,
			11
		],
		[
			"pots",
			9,
			14
		],
		[
			"lantern",
			11,
			14,
			{ flat: true }
		],
		[
			"pallet",
			18,
			14,
			{ load: "wrap" }
		],
		[
			"pallet",
			21,
			11,
			{ load: "boxes" }
		],
		[
			"jerrycans",
			18,
			11
		]
	]
};
var lot = {
	skin: "lot",
	paint(p) {
		for (const [c, r, k] of [
			[
				4,
				4,
				.8
			],
			[
				14,
				5,
				.9
			],
			[
				25,
				3,
				1
			],
			[
				5,
				14,
				.8
			],
			[
				14,
				13,
				.7
			],
			[
				24,
				14,
				.9
			]
		]) p.light(c * T$1, r * T$1, 8, "#ffb060", k);
		bays(p, 1, 1, 6, 2, 101);
		bays(p, 10, 1, 7, 2, 107);
		bays(p, 1, 8, 3, 2, 120);
		bays(p, 10, 15, 14, 2, 130);
		for (const [c, r, w] of [
			[
				8,
				3,
				3
			],
			[
				8,
				12,
				3
			],
			[
				18,
				4,
				3
			],
			[
				18,
				12,
				3
			]
		]) p.hazard(c * T$1 + .2, r * T$1 - 1, .5, w * .7);
		tracks(p, [
			[2, 13],
			[6, 12.4],
			[12, 12],
			[20, 11],
			[27, 8]
		]);
		tracks(p, [
			[24, 6],
			[23, 4.4],
			[21, 3.6],
			[12, 4.6]
		]);
		oil(p, [3, 3], [14, 4.6], [24, 11], [12, 9], [5, 10.4]);
		p.text("TOW", 42.6, 11.6, 1.3, "#d8a531", .5);
		p.text("AWAY", 42.6, 13, 1.3, "#d8a531", .5);
		p.text("EXIT", 53, 9.6, 1, "#d8d4c8", .5);
		p.line([[55.4, 9.6], [57, 9.6]], "#d8d4c8", .16, .5);
		p.grate(28, 12, 2, .6);
		p.grate(44, 23.6, 2, .6);
	},
	more: [
		[
			"car",
			10,
			1,
			{ w: 2 }
		],
		[
			"car",
			15,
			1,
			{
				w: 2,
				wreck: true,
				color: "#5a6a72"
			}
		],
		[
			"flood",
			18,
			6,
			{}
		],
		[
			"tires",
			8,
			1
		],
		[
			"tires",
			8,
			5
		],
		[
			"flood",
			1,
			6
		],
		[
			"dumpster",
			5,
			6,
			{ w: 2 }
		],
		[
			"car",
			1,
			8,
			{
				w: 2,
				color: "#8d8a80"
			}
		],
		[
			"car",
			1,
			10,
			{
				w: 2,
				wreck: true,
				color: "#6a3a34"
			}
		],
		[
			"bags",
			8,
			12
		],
		[
			"pallet",
			8,
			8
		],
		[
			"car",
			10,
			16,
			{
				w: 2,
				color: "#a5672a"
			}
		],
		[
			"car",
			14,
			16,
			{ w: 2 }
		],
		[
			"car",
			20,
			16,
			{
				w: 2,
				color: "#35507c"
			}
		],
		[
			"car",
			24,
			16,
			{
				w: 2,
				wreck: true,
				color: "#8a8f88"
			}
		],
		[
			"flood",
			28,
			16
		],
		[
			"jersey",
			20,
			12,
			{}
		],
		[
			"jersey",
			10,
			6
		],
		[
			"reel",
			17,
			8
		],
		[
			"pallet",
			10,
			10,
			{ load: "wrap" }
		],
		[
			"booth",
			22,
			5,
			{
				w: 2,
				text: "IMPOUND"
			}
		],
		[
			"flood",
			28,
			1
		],
		[
			"jersey",
			28,
			3,
			{ turn: 1.57 }
		],
		[
			"jersey",
			28,
			4,
			{ turn: 1.57 }
		],
		[
			"tires",
			20,
			1
		],
		[
			"portaloo",
			28,
			8
		],
		[
			"generator",
			26,
			8
		],
		[
			"jerrycans",
			25,
			8
		],
		[
			"tires",
			28,
			12
		]
	]
};
var ship = {
	skin: "ship",
	paint(p) {
		for (const [c, r] of [
			[4, 6],
			[15, 6],
			[25, 6],
			[4, 12],
			[15, 12],
			[25, 12]
		]) {
			p.hazard(c * T$1 - 1, r * T$1 - 1.7, 2, .4);
			p.hazard(c * T$1 - 1, r * T$1 + 1.3, 2, .4);
		}
		for (const [i, [c, r]] of [
			[5, 3],
			[15, 3],
			[25, 3],
			[5, 9],
			[15, 9],
			[25, 9],
			[5, 15],
			[15, 15],
			[25, 15]
		].entries()) p.text(`${"ABC"[Math.floor(i / 3)]}${i % 3 + 1}`, c * T$1, r * T$1 + 1, 1.7, "#d8c9a0", .24);
		for (const c of [
			1.2,
			11.2,
			21.2
		]) for (const r of [
			1,
			7,
			13
		]) p.line([
			[c * T$1, r * T$1],
			[c * T$1 + 15.4, r * T$1],
			[c * T$1 + 15.4, r * T$1 + 7.8],
			[c * T$1, r * T$1 + 7.8],
			[c * T$1, r * T$1]
		], "#c79a1c", .1, .3);
		for (const [c, r] of [
			[18, 4],
			[24, 10],
			[10, 9],
			[20, 9]
		]) {
			p.spot(c * T$1, r * T$1, 3, "#dff0fa", .35);
			p.puddle(c * T$1 + 1.4, r * T$1 + 1.2, .8);
		}
		oil(p, [22.6, 2], [14, 8]);
		p.grate(8, 7, 2, .6);
		p.grate(28, 19, 2, .6);
	},
	more: [
		[
			"lockers",
			1,
			1
		],
		[
			"lockers",
			5,
			1
		],
		[
			"lockers",
			6,
			1
		],
		[
			"hammock",
			5,
			5,
			{ w: 2 }
		],
		[
			"cargo",
			1,
			5
		],
		[
			"toolbox",
			9,
			5,
			{ flat: true }
		],
		[
			"cargo",
			12,
			1
		],
		[
			"cargo",
			13,
			1
		],
		[
			"cargo",
			18,
			1
		],
		[
			"fishboxes",
			11,
			5
		],
		[
			"fishboxes",
			12,
			5
		],
		[
			"spool",
			19,
			1,
			{ flat: true }
		],
		[
			"machine",
			21,
			1,
			{ w: 2 }
		],
		[
			"reel",
			29,
			1
		],
		[
			"toolbox",
			23,
			2,
			{ flat: true }
		],
		[
			"cargo",
			29,
			5
		],
		[
			"pallet",
			21,
			5,
			{ load: "sacks" }
		],
		[
			"lockers",
			1,
			7
		],
		[
			"cargo",
			6,
			7
		],
		[
			"cargo",
			9,
			11
		],
		[
			"fishboxes",
			2,
			11
		],
		[
			"pallet",
			11,
			7,
			{ load: "wrap" }
		],
		[
			"pallet",
			12,
			7,
			{ load: "boxes" }
		],
		[
			"machine",
			17,
			7,
			{
				w: 2,
				color: "#6a7480"
			}
		],
		[
			"spool",
			11,
			11,
			{ flat: true }
		],
		[
			"fishboxes",
			28,
			7
		],
		[
			"fishboxes",
			29,
			7
		],
		[
			"fishboxes",
			21,
			7
		],
		[
			"cargo",
			29,
			11
		],
		[
			"hammock",
			6,
			13,
			{ w: 2 }
		],
		[
			"lockers",
			1,
			13
		],
		[
			"reel",
			1,
			17
		],
		[
			"cargo",
			8,
			17
		],
		[
			"pallet",
			11,
			13,
			{ load: "sacks" }
		],
		[
			"pallet",
			18,
			13,
			{ load: "boxes" }
		],
		[
			"cargo",
			18,
			17
		],
		[
			"cargo",
			21,
			13
		],
		[
			"machine",
			28,
			13,
			{
				w: 2,
				color: "#7a6448"
			}
		],
		[
			"spool",
			21,
			17,
			{ flat: true }
		]
	]
};
var yard = {
	skin: "yard",
	paint(p) {
		tracks(p, [
			[3, 3],
			[6, 5.4],
			[12, 6.4]
		]);
		oil(p, [3, 3.6], [3, 7], [9, 5.4]);
		p.hazard(22.6, 6.6, 2.8, .3);
		p.hazard(22.6, 9.1, 2.8, .3);
		p.box(12.6, 4.6, 4.8, 4.8, "#6c737a", .5);
		p.line([
			[12.6, 4.6],
			[17.4, 4.6],
			[17.4, 9.4],
			[12.6, 9.4],
			[12.6, 4.6]
		], "#c79a1c", .12, .6);
		p.cable(13, 9, 2, 15.6);
		p.cable(17, 6, 24, 8, "#7a2a24");
		p.text("PUMP 3", 15, 11, .9, "#d8d4c8", .45);
		p.grate(18, 14, 2.4, .6);
		for (const [x, y] of [
			[21, 4.4],
			[10, 13.6],
			[19.6, 11.4]
		]) p.puddle(x, y, 1.3);
	},
	more: [
		[
			"pallet",
			5,
			1,
			{ load: "wrap" }
		],
		[
			"reel",
			6,
			1
		],
		[
			"flood",
			14,
			1,
			{ size: 7 }
		],
		[
			"tires",
			1,
			4
		],
		[
			"bags",
			14,
			8
		],
		[
			"pallet",
			13,
			8,
			{ load: "sacks" }
		],
		[
			"jersey",
			5,
			8
		],
		[
			"jersey",
			6,
			8
		],
		[
			"jerrycans",
			1,
			5
		]
	]
};
var drain = {
	skin: "drain",
	paint(p) {
		p.hazard(5, 33, 14, .4);
		for (const x of [5, 6.4]) p.line([[x + 6.2, 34], [x + 6.2, 45]], p.s.dirt, .4, .3);
		p.text("4", 12, 39, 2.6, "#d6a531", .3);
		p.cable(12, 2, 6.4, 9.4);
		p.cable(12, 2, 17, 9, "#7a2a24");
		p.puddle(4, 38, 1.2);
		p.puddle(20, 42, 1.4);
		p.puddle(12, 7, 1);
	},
	more: [
		[
			"tires",
			1,
			22
		],
		[
			"pallet",
			11,
			22,
			{ load: "sacks" }
		],
		[
			"buckets",
			1,
			17
		],
		[
			"reel",
			11,
			17
		],
		[
			"toolbox",
			8,
			12,
			{ flat: true }
		],
		[
			"reel",
			4,
			4
		],
		[
			"lantern",
			7,
			4,
			{ flat: true }
		],
		[
			"lantern",
			11,
			20,
			{ flat: true }
		]
	]
};
var low = {
	skin: "low",
	paint(p) {
		p.line([[1, 26], [15, 26]], "#2a3a40", .5, .5);
		for (const [x, y] of [
			[8, 8],
			[22, 17.4],
			[34, 8.6],
			[36, 24],
			[52, 17.6],
			[8, 21]
		]) p.grate(x, y, 1.8, .6);
		for (const [x, y] of [
			[5, 4],
			[21, 8],
			[40, 5],
			[30, 17],
			[44, 24.4],
			[12, 26.6],
			[52, 7]
		]) {
			p.puddle(x, y, 1.5);
			p.puddle(x + 1.6, y + .6, .9);
		}
		p.text("A", 3, 9, 1.4, "#c9c2ae", .3);
		p.text("B", 20, 4.4, 1.4, "#c9c2ae", .3);
		p.text("C", 34, 4.6, 1.4, "#c9c2ae", .3);
		p.hazard(49, 13.6, 6, .4);
		p.cable(3.6, 16, 15, 16.4);
		p.cable(22, 12, 24, 17, "#c79a1c");
		p.cable(34, 26, 30, 22);
		for (let i = 0; i < 40; i++) p.spot(p.rnd() * p.W, p.rnd() * p.H, .5 + p.rnd(), "#31422e", .25);
	},
	more: [
		[
			"shutter",
			6,
			1,
			{
				w: 2,
				wide: 2,
				text: "GONE HOME"
			}
		],
		[
			"fishboxes",
			1,
			5
		],
		[
			"crates",
			7,
			5
		],
		[
			"buckets",
			5,
			4
		],
		[
			"fishboxes",
			9,
			1
		],
		[
			"fishboxes",
			10,
			1
		],
		[
			"shutter",
			12,
			1,
			{
				w: 2,
				wide: 2,
				text: "CLOSED"
			}
		],
		[
			"pallet",
			14,
			5,
			{ load: "sacks" }
		],
		[
			"reel",
			9,
			5
		],
		[
			"lockers",
			18,
			1
		],
		[
			"lockers",
			21,
			1
		],
		[
			"cargo",
			22,
			5
		],
		[
			"fishboxes",
			16,
			5
		],
		[
			"cargo",
			24,
			5
		],
		[
			"reel",
			24,
			3
		],
		[
			"fishboxes",
			24,
			1
		],
		[
			"lockers",
			28,
			1
		],
		[
			"washing",
			5,
			7,
			{
				w: 3,
				wide: 3
			}
		],
		[
			"bike",
			7,
			10,
			{ flat: true }
		],
		[
			"bags",
			1,
			11
		],
		[
			"pots",
			7,
			11
		],
		[
			"fishboxes",
			9,
			9
		],
		[
			"fishboxes",
			9,
			10
		],
		[
			"stools",
			12,
			8
		],
		[
			"candles",
			13,
			9,
			{ flat: true }
		],
		[
			"cargo",
			22,
			7
		],
		[
			"pallet",
			22,
			10
		],
		[
			"sofa2",
			1,
			14,
			{
				w: 2,
				color: "#4a5a66"
			}
		],
		[
			"heater",
			3,
			13
		],
		[
			"crates",
			7,
			12
		],
		[
			"cargo",
			9,
			12
		],
		[
			"fishboxes",
			13,
			14
		],
		[
			"reel",
			9,
			14
		],
		[
			"trolley",
			22,
			14
		],
		[
			"tires",
			15,
			14
		],
		[
			"pallet",
			22,
			12,
			{ load: "boxes" }
		],
		[
			"cargo",
			24,
			7
		],
		[
			"jerrycans",
			28,
			11
		],
		[
			"bulbs",
			1,
			2,
			{
				flat: true,
				to: [7, 3],
				y: 3.2
			}
		],
		[
			"bulbs",
			16,
			2,
			{
				flat: true,
				to: [22, 3],
				y: 3.2,
				tones: ["#8fe0ff", "#ffd48a"]
			}
		],
		[
			"bulbs",
			9,
			9,
			{
				flat: true,
				to: [18, 8],
				y: 3.2
			}
		],
		[
			"bulbs",
			15,
			11,
			{
				flat: true,
				to: [22, 13],
				y: 3.2,
				tones: ["#ff9f7a", "#ffd48a"]
			}
		],
		[
			"lantern",
			26,
			5,
			{ flat: true }
		],
		[
			"lantern",
			11,
			13,
			{ flat: true }
		]
	]
};
var sub = {
	skin: "sub",
	paint(p) {
		for (const [c, r, k] of [
			[
				6,
				5,
				.7
			],
			[
				15,
				6,
				.8
			],
			[
				26,
				5,
				.8
			],
			[
				5,
				13,
				.9
			],
			[
				15,
				13,
				.8
			],
			[
				26,
				13,
				.8
			]
		]) p.light(c * T$1, r * T$1, 8, "#ffb060", k);
		const pad = (c, r, w, h) => {
			p.box(c * T$1 - 1.2, r * T$1 - 1.2, w * T$1 + .4, h * T$1 + .4, "#8b8f90", .85);
			p.box(c * T$1 - 1.2, r * T$1 + h * T$1 - .95, w * T$1 + .4, .15, "#2a2d30", .5);
		};
		for (const [c, r] of [
			[2, 2],
			[8, 2],
			[9, 4],
			[8, 8],
			[2, 11],
			[5, 11],
			[12, 11],
			[15, 11],
			[18, 11],
			[23, 11],
			[28, 11],
			[24, 7],
			[27, 7]
		]) {
			pad(c, r, 1, 1);
			p.line([[c * T$1 - 1.2, r * T$1 + 1.2], [c * T$1 + 1.2, r * T$1 + 1.2]], "#d6a531", .12, .8);
		}
		pad(12, 2, 2, 1);
		pad(16, 2, 2, 1);
		pad(12, 4, 2, 1);
		pad(16, 4, 2, 1);
		pad(24, 2, 2, 2);
		for (const [x, y, X, Y] of [
			[
				2,
				6.2,
				19,
				6.2
			],
			[
				22,
				6.2,
				39,
				6.2
			],
			[
				4,
				25,
				18,
				25
			],
			[
				22,
				25,
				38,
				25
			],
			[
				42,
				25,
				60,
				25
			],
			[
				30,
				7,
				30,
				16
			],
			[
				48,
				9,
				48,
				13
			]
		]) {
			p.line([[x, y], [X, Y]], "#4d5257", .8, 1);
			p.line([[x, y], [X, Y]], "#7d848a", .62, 1, [.9, .06]);
		}
		for (const [x, y] of [
			[10, 11.2],
			[30, 17.4],
			[46, 17.4],
			[20.2, 24],
			[40.2, 24]
		]) p.hazard(x - 1, y - .2, 2, .4);
		p.text("66 KV", 14, 9.6, 1, "#d6a531", .5);
		p.text("KEEP CLEAR", 50, 9.6, .9, "#d6a531", .5);
		tracks(p, [
			[3, 28],
			[9, 27.4],
			[17, 24.4],
			[30, 24],
			[44, 24],
			[58, 27]
		]);
	},
	more: [
		[
			"flood",
			1,
			1
		],
		[
			"flood",
			19,
			1
		],
		[
			"flood",
			30,
			1
		],
		[
			"flood",
			9,
			15
		],
		[
			"flood",
			30,
			15
		],
		[
			"flood",
			11,
			8
		],
		[
			"machine",
			5,
			1,
			{
				w: 2,
				color: "#6d7a80"
			}
		],
		[
			"machine",
			6,
			7,
			{
				w: 2,
				color: "#6d7a80"
			}
		],
		[
			"booth",
			2,
			15,
			{
				w: 2,
				text: "STATION 9"
			}
		],
		[
			"reel",
			28,
			15
		],
		[
			"reel",
			1,
			4
		],
		[
			"generator",
			22,
			15
		],
		[
			"jerrycans",
			23,
			15
		],
		[
			"jersey",
			11,
			13,
			{ turn: 1.57 }
		],
		[
			"pallet",
			29,
			8,
			{ load: "wrap" }
		],
		[
			"pallet",
			15,
			15,
			{ load: "boxes" }
		],
		[
			"reel",
			13,
			15
		],
		[
			"toolbox",
			13,
			8,
			{ flat: true }
		],
		[
			"machine",
			27,
			1,
			{
				w: 2,
				color: "#7a7d70"
			}
		],
		[
			"spool",
			9,
			9,
			{ flat: true }
		],
		[
			"tires",
			21,
			8
		],
		[
			"pallet",
			8,
			13
		],
		[
			"car",
			5,
			13,
			{
				w: 2,
				color: "#c9c4b4"
			}
		]
	]
};
var flats = {
	skin: "flats",
	paint(p) {
		p.rug(1.4, 3, 6.6, 4.6, "#6a3a3a", "#d8b87a");
		p.rug(15, 23.4, 4, 2.2, "#3f5a5e", "#d8c9a0");
		p.rug(41, 16.6, 5, 3.4, "#5a4a6a", "#d9b46a");
		for (const [x, y] of [
			[14, .6],
			[20, .6],
			[28, .6],
			[3, 13.4],
			[9, 13.4],
			[40, 13.2],
			[46, 13.2]
		]) {
			p.box(x, y, 1.3, .7, "#4a3f34", .95);
			p.line([
				[x + .1, y + .1],
				[x + 1.2, y + .1],
				[x + 1.2, y + .6],
				[x + .1, y + .6],
				[x + .1, y + .1]
			], "#8a7a5a", .04, .8);
		}
		for (let i = 0; i < 6; i++) {
			p.line([
				[24 + i * .9, 24.4],
				[24.9 + i * .9, 24.4],
				[24.9 + i * .9, 25.3],
				[24 + i * .9, 25.3],
				[24 + i * .9, 24.4]
			], "#e8e2d0", .06, .6);
			p.text(String(i + 1), 24.45 + i * .9, 24.87, .55, i % 2 ? "#e8a0a8" : "#a0d0e0", .7);
		}
		p.text("11", 30, 11, 2.2, "#efe6d2", .16);
		p.cable(18, 4.4, 32, 11);
		p.cable(32, 11, 46, 15.4, "#c8762c", .06);
		p.puddle(18, 6.4, .9);
		p.line([
			[16, 26],
			[18, 16],
			[34, 9],
			[40, 8.4]
		], "#efe6d2", 1.3, .05);
	},
	more: [
		[
			"sofa2",
			1,
			5,
			{
				w: 2,
				color: "#7a5a3a"
			}
		],
		[
			"heater",
			1,
			1
		],
		[
			"pots",
			2,
			1
		],
		[
			"pots",
			5,
			1
		],
		[
			"shelf",
			3,
			1
		],
		[
			"bed",
			5,
			5
		],
		[
			"candles",
			2,
			3,
			{ flat: true }
		],
		[
			"bike",
			7,
			1,
			{ flat: true }
		],
		[
			"washing",
			11,
			1,
			{
				w: 3,
				wide: 3
			}
		],
		[
			"pots",
			17,
			1
		],
		[
			"pots",
			7,
			6
		],
		[
			"buckets",
			9,
			3
		],
		[
			"trolley",
			17,
			6
		],
		[
			"bags",
			17,
			5
		],
		[
			"stools",
			12,
			5
		],
		[
			"pots",
			1,
			7
		],
		[
			"sofa2",
			1,
			14,
			{
				w: 2,
				color: "#5a4a5e"
			}
		],
		[
			"stools",
			5,
			12
		],
		[
			"crates",
			17,
			14
		],
		[
			"bike",
			16,
			14,
			{ flat: true }
		],
		[
			"pots",
			11,
			14
		],
		[
			"shelf",
			17,
			8
		],
		[
			"crates",
			19,
			1
		],
		[
			"bags",
			26,
			5
		],
		[
			"washing",
			20,
			5,
			{
				w: 3,
				wide: 3
			}
		],
		[
			"pallet",
			26,
			1,
			{ load: "boxes" }
		],
		[
			"trolley",
			22,
			1
		],
		[
			"pots",
			26,
			7
		],
		[
			"sofa2",
			19,
			14,
			{
				w: 2,
				color: "#6a4a3a"
			}
		],
		[
			"bike",
			19,
			7,
			{ flat: true }
		],
		[
			"generator",
			26,
			14
		],
		[
			"lantern",
			22,
			10,
			{ flat: true }
		],
		[
			"lantern",
			15,
			3,
			{ flat: true }
		],
		[
			"lantern",
			7,
			11,
			{ flat: true }
		],
		[
			"lantern",
			14,
			11,
			{ flat: true }
		],
		[
			"bulbs",
			7,
			4,
			{
				flat: true,
				to: [17, 4],
				y: 3
			}
		],
		[
			"bulbs",
			1,
			9,
			{
				flat: true,
				to: [17, 11],
				y: 3.2,
				tones: [
					"#ff8f7a",
					"#ffd48a",
					"#8fe0c8"
				]
			}
		]
	]
};
var cold = {
	skin: "cold",
	paint(p) {
		for (const [y, t] of [
			[5, "A"],
			[15, "B"],
			[24, "C"],
			[32, "D"]
		]) {
			p.line([[1, y], [57, y]], "#2f9fd0", .12, .55);
			for (const x of [
				8,
				28,
				48
			]) p.text(t, x, y + 1.6, 1.5, "#2f7fa8", .35);
		}
		for (let i = 0; i < 26; i++) p.spot(p.rnd() * p.W, p.rnd() * p.H, .8 + p.rnd() * 1.6, "#ffffff", .25);
		p.hazard(35, 19, 2, .4);
		p.hazard(23, 10.6, 2, .4);
		p.cable(20, 12, 24, 15.6, "#2f7fc0", .07);
		p.cable(42, 2, 48, 6, "#2f7fc0", .07);
		p.cable(48, 6, 52, 12, "#d9a53a", .05);
		p.cable(28, 18, 20, 13, "#1b1c1f", .06);
		for (const [x, y] of [
			[12, 4],
			[36, 5],
			[30, 14],
			[46, 14],
			[10, 24],
			[40, 32],
			[20, 33]
		]) p.light(x, y, 6, "#bfe6ff", .45);
	},
	more: [
		[
			"pallet",
			5,
			1,
			{ load: "wrap" }
		],
		[
			"pallet",
			14,
			1,
			{ load: "boxes" }
		],
		[
			"reel",
			22,
			1,
			{ color: "#2f6fa0" }
		],
		[
			"workdesk",
			7,
			3
		],
		[
			"toolbox",
			10,
			3,
			{ flat: true }
		],
		[
			"cooler",
			26,
			4
		],
		[
			"medcart",
			18,
			4
		],
		[
			"frost",
			20,
			2,
			{ flat: true }
		],
		[
			"pallet",
			1,
			6,
			{ load: "boxes" }
		],
		[
			"medcart",
			5,
			6
		],
		[
			"reel",
			14,
			9,
			{ color: "#2f6fa0" }
		],
		[
			"workdesk",
			24,
			9
		],
		[
			"pallet",
			20,
			9,
			{ load: "wrap" }
		],
		[
			"frost",
			9,
			9,
			{ flat: true }
		],
		[
			"frost",
			26,
			7,
			{ flat: true }
		],
		[
			"workdesk",
			1,
			11
		],
		[
			"medcart",
			12,
			13
		],
		[
			"pallet",
			14,
			11,
			{ load: "boxes" }
		],
		[
			"cooler",
			21,
			11
		],
		[
			"reel",
			28,
			11,
			{ color: "#d9a53a" }
		],
		[
			"filing",
			5,
			15
		],
		[
			"bench2",
			18,
			17,
			{ w: 2 }
		],
		[
			"counter",
			14,
			17,
			{
				w: 3,
				text: "VISITORS",
				color: "#b4c4cc"
			}
		],
		[
			"bench2",
			22,
			17,
			{ w: 3 }
		],
		[
			"stanchion",
			9,
			17,
			{
				w: 2,
				n: 2
			}
		],
		[
			"pots",
			1,
			17
		],
		[
			"frost",
			11,
			15,
			{ flat: true }
		]
	]
};
var dock = {
	skin: "wharf",
	paint(p) {
		for (const [c, r, k] of [
			[
				4,
				3,
				.9
			],
			[
				14,
				3,
				.9
			],
			[
				9,
				7,
				.8
			]
		]) p.light(c * T$1, r * T$1, 8, "#ffb060", k);
		p.hazard(1, .9, 35, .4);
		for (const [i, c] of [
			4,
			9,
			14
		].entries()) {
			p.line([[c * T$1 - 3, 1.4], [c * T$1 - 3, 7]], "#d6a531", .14, .7);
			p.line([[c * T$1 + 3, 1.4], [c * T$1 + 3, 7]], "#d6a531", .14, .7);
			p.text(`BAY ${i + 1}`, c * T$1, 6.4, 1, "#d8d4c8", .45);
		}
		tracks(p, [
			[4, 1.4],
			[5, 4],
			[9, 6],
			[16, 6.4]
		]);
		tracks(p, [
			[14, 1.4],
			[13, 4],
			[8, 6.6]
		]);
		oil(p, [7, 5.4], [12, 3.6]);
		for (const [x, y] of [
			[26, 11],
			[6, 10.6],
			[31, 7]
		]) p.puddle(x, y, 1.4);
		p.grate(17, 9.4, 3, .6);
	},
	more: [
		[
			"forklift",
			3,
			1,
			{ w: 2 }
		],
		[
			"pallet",
			6,
			1,
			{ load: "wrap" }
		],
		[
			"pallet",
			11,
			1,
			{ load: "wrap" }
		],
		[
			"pallet",
			12,
			1,
			{ load: "boxes" }
		],
		[
			"dumpster",
			16,
			1,
			{ w: 2 }
		],
		[
			"reel",
			18,
			8
		],
		[
			"bags",
			1,
			8
		],
		[
			"pallet",
			17,
			8,
			{ load: "sacks" }
		],
		[
			"jersey",
			3,
			8
		],
		[
			"jersey",
			4,
			8
		],
		[
			"tires",
			18,
			5
		],
		[
			"flood",
			9,
			8
		]
	]
};
var rails = (p, y) => {
	for (const s of [-.72, .72]) {
		p.line([[-1, y + s], [p.W, y + s]], "#1a1d21", .34, .9);
		p.line([[-1, y + s], [p.W, y + s]], "#8d949c", .1, .95);
	}
	p.line([[-1, y], [p.W, y]], p.s.dirt, 1, .3);
};
var gate = {
	skin: "port",
	paint(p) {
		for (const [c, r, k] of [
			[
				9,
				4,
				.7
			],
			[
				20,
				8,
				.7
			],
			[
				26,
				3,
				.8
			],
			[
				5,
				10,
				.7
			],
			[
				15,
				11,
				.6
			]
		]) p.light(c * T$1, r * T$1, 8, "#ffb060", k);
		rails(p, 21.2);
		p.line([[1, 13.6], [57, 13.6]], "#d8d4c8", .14, .5, [2, 1.4]);
		p.text("GATE 4", 46, 7.2, 1.5, "#d8d4c8", .4);
		p.line([[52, 7.2], [55, 7.2]], "#d8d4c8", .2, .4);
		p.text("DAY 9", 17, 17.4, 1.7, "#e8e2d0", .5, -.05);
		p.text("8", 15.9, 19.2, .9, "#e8e2d0", .25);
		p.text("WE ALSO HAVE DAY 9", 42, 16.4, .9, "#bfe6ff", .45);
		p.line([[31, 5], [31, 19]], "#e8e2d0", .16, .5, [.5, .4]);
		tracks(p, [
			[27, 5],
			[20, 4.4],
			[8, 4],
			[2, 3.4]
		]);
		oil(p, [21, 11], [10, 8.6]);
		for (const [x, y] of [
			[14, 12],
			[33, 11],
			[46, 18],
			[6, 16]
		]) {
			p.puddle(x, y, 1.5);
			p.puddle(x + 1.7, y + .4, .9);
		}
		p.spot(10, 8, 3, "#0c0a09", .45);
	},
	more: [
		[
			"flood",
			3,
			1
		],
		[
			"flood",
			16,
			1
		],
		[
			"flood",
			27,
			1
		],
		[
			"stools",
			4,
			3
		],
		[
			"stools",
			7,
			4
		],
		[
			"crates",
			2,
			3
		],
		[
			"easel",
			9,
			7,
			{
				text: "STRIKE",
				sub: "DAY 9"
			}
		],
		[
			"easel",
			19,
			7,
			{
				text: "STRIKE",
				sub: "DAY 9, TOO"
			}
		],
		[
			"tires",
			1,
			6
		],
		[
			"portaloo",
			28,
			8
		],
		[
			"dumpster",
			26,
			12,
			{
				w: 2,
				color: "#35507c"
			}
		],
		[
			"reel",
			5,
			12
		],
		[
			"pallet",
			9,
			12,
			{ load: "sacks" }
		],
		[
			"pallet",
			10,
			12,
			{ load: "wrap" }
		],
		[
			"forklift",
			23,
			11,
			{ w: 2 }
		],
		[
			"generator",
			1,
			12
		],
		[
			"jerrycans",
			2,
			11
		],
		[
			"jersey",
			13,
			12
		],
		[
			"jersey",
			14,
			12
		],
		[
			"jersey",
			15,
			12
		],
		[
			"trolley",
			7,
			8
		],
		[
			"pallet",
			25,
			3,
			{ load: "boxes" }
		],
		[
			"pallet",
			12,
			2
		],
		[
			"spool",
			17,
			12,
			{ flat: true }
		],
		[
			"hydrant",
			28,
			5
		],
		[
			"cooler",
			11,
			6
		],
		[
			"bulbs",
			3,
			12,
			{
				flat: true,
				to: [7, 9],
				y: 3
			}
		],
		[
			"lantern",
			8,
			6,
			{ flat: true }
		]
	]
};
var stack = {
	skin: "port",
	paint(p) {
		for (const [c, r, k] of [
			[
				4,
				4,
				.8
			],
			[
				12,
				9,
				.8
			],
			[
				5,
				13.5,
				.7
			],
			[
				23,
				3,
				.9
			],
			[
				27,
				13,
				.9
			],
			[
				20,
				16,
				.7
			]
		]) p.light(c * T$1, r * T$1, 8, "#ffb060", k);
		for (const [r, t] of [
			[2.6, "12"],
			[8.4, "11"],
			[13.4, "10"],
			[16.6, "9"]
		]) {
			p.text(`ROW ${t}`, 15, r * T$1, 1.5, "#d8d4c8", .38);
			p.line([[1, r * T$1 + 1.4], [30, r * T$1 + 1.4]], "#d6a531", .12, .45, [1.4, .8]);
		}
		for (const c of [20, 25]) p.line([
			[c * T$1 - 1.4, 6.6],
			[c * T$1 + 3.4, 6.6],
			[c * T$1 + 3.4, 11.6],
			[c * T$1 - 1.4, 11.6],
			[c * T$1 - 1.4, 6.6]
		], "#d6a531", .14, .6);
		rails(p, 34.2);
		tracks(p, [
			[2, 16.6],
			[8, 16],
			[14, 13.6],
			[8, 11.4],
			[3, 11]
		]);
		tracks(p, [
			[18, 11],
			[22, 11.4],
			[29, 11]
		]);
		oil(p, [6, 11], [19, 8], [26, 14.6]);
		for (const [x, y] of [
			[8, 12],
			[40, 5],
			[54, 22],
			[24, 32],
			[44, 30]
		]) {
			p.puddle(x, y, 1.6);
			p.puddle(x + 1.6, y - .5, 1);
		}
	},
	more: [
		[
			"flood",
			15,
			1
		],
		[
			"flood",
			17,
			1
		],
		[
			"flood",
			30,
			1
		],
		[
			"flood",
			30,
			17
		],
		[
			"flood",
			1,
			17
		],
		[
			"flood",
			15,
			12
		],
		[
			"flood",
			17,
			10
		],
		[
			"pallet",
			17,
			17,
			{ load: "wrap" }
		],
		[
			"pallet",
			18,
			17,
			{ load: "boxes" }
		],
		[
			"reel",
			17,
			15
		],
		[
			"forklift",
			27,
			17,
			{ w: 2 }
		],
		[
			"jersey",
			17,
			8
		],
		[
			"jersey",
			18,
			8
		],
		[
			"dumpster",
			28,
			10,
			{
				w: 2,
				color: "#5a6a4a"
			}
		],
		[
			"tires",
			30,
			14
		],
		[
			"tires",
			23,
			1
		],
		[
			"pallet",
			28,
			1,
			{ load: "sacks" }
		],
		[
			"generator",
			22,
			17
		],
		[
			"jerrycans",
			23,
			17
		],
		[
			"pallet",
			7,
			17,
			{ load: "sacks" }
		],
		[
			"reel",
			5,
			17
		],
		[
			"spool",
			13,
			13,
			{ flat: true }
		],
		[
			"portaloo",
			17,
			13
		]
	]
};
var cust = {
	skin: "customs",
	paint(p) {
		p.rug(17, 9.4, 14, 1.6, "#2f5a44", "#c9b27a");
		p.line([[14.6, 9.2], [33.4, 9.2]], "#c8344c", .16, .7);
		p.text("WAIT HERE", 24, 13.4, .8, "#c8344c", .55);
		p.line([
			[12, 18],
			[12, 13],
			[15, 13]
		], "#d6a531", .14, .5, [.5, .3]);
		p.line([
			[33, 14],
			[38, 16],
			[40, 17.4]
		], "#2f8a5a", .16, .6, [.6, .3]);
		for (const [x, y] of [
			[8, 5],
			[24, 4.6],
			[38, 6],
			[10, 15],
			[26, 17],
			[38, 15]
		]) p.light(x, y, 6.5, "#ffe6bc", .5);
		p.line([
			[12, 18],
			[18, 13],
			[24, 11.4],
			[30, 13],
			[39, 17]
		], "#ffffff", 1.5, .05);
	},
	more: [
		[
			"stanchion",
			12,
			6,
			{
				w: 3,
				n: 3
			}
		],
		[
			"stanchion",
			12,
			8,
			{
				w: 3,
				n: 3
			}
		],
		[
			"luggage",
			16,
			6
		],
		[
			"luggage",
			4,
			6
		],
		[
			"luggage",
			9,
			10
		],
		[
			"scanner",
			3,
			10,
			{ w: 2 }
		],
		[
			"bench2",
			12,
			10,
			{
				w: 3,
				color: "#7a5a3c"
			}
		],
		[
			"filing",
			20,
			4
		],
		[
			"cooler",
			21,
			6
		],
		[
			"pots",
			21,
			10
		],
		[
			"pots",
			1,
			10
		],
		[
			"workdesk",
			5,
			3
		],
		[
			"luggage",
			17,
			10
		],
		[
			"trolley",
			7,
			8
		],
		[
			"easel",
			6,
			5,
			{ text: "NOW\nSERVING\n11" }
		],
		[
			"filing",
			1,
			4
		],
		[
			"pallet",
			20,
			8,
			{ load: "boxes" }
		],
		[
			"floorlamp",
			7,
			2
		],
		[
			"floorlamp",
			16,
			2
		]
	]
};
var d14 = {
	skin: "wharf",
	paint(p) {
		for (const [c, r, k] of [
			[
				5,
				3,
				.8
			],
			[
				15,
				4,
				.7
			],
			[
				25,
				3,
				.9
			],
			[
				4,
				12,
				.9
			],
			[
				14,
				12,
				.8
			],
			[
				24,
				12,
				.8
			]
		]) p.light(c * T$1, r * T$1, 8, "#ffb060", k);
		p.text("14", 29, 10, 4.4, "#d8d4c8", .3);
		for (const [x, y, w] of [
			[
				1,
				14.4,
				16
			],
			[
				19,
				14.4,
				20
			],
			[
				41,
				14.4,
				16
			]
		]) p.hazard(x, y, w, .4);
		rails(p, 26.2);
		for (const [c, r] of [
			[9, 3],
			[20, 3],
			[9, 11],
			[20, 11]
		]) p.hazard(c * T$1 - .4, r * T$1 - 1, .6, 2);
		tracks(p, [
			[3, 7],
			[6, 6],
			[12, 5.6],
			[17, 6]
		]);
		oil(p, [6, 6], [15, 13], [25, 5.6]);
		for (const [x, y] of [
			[10, 5],
			[32, 12],
			[50, 9],
			[12, 27],
			[34, 28],
			[52, 27]
		]) {
			p.puddle(x, y, 1.6);
			p.puddle(x - 1.5, y + .6, .9);
		}
		p.text("NO MORE", 4, 24.6, .7, "#e8e2d0", .6, -.04);
		p.spot(3, 27, 2.4, "#3a2a14", .3);
	},
	more: [
		[
			"flood",
			1,
			1
		],
		[
			"flood",
			8,
			7
		],
		[
			"flood",
			19,
			1
		],
		[
			"flood",
			28,
			1
		],
		[
			"flood",
			1,
			15
		],
		[
			"flood",
			18,
			15
		],
		[
			"flood",
			28,
			15
		],
		[
			"pallet",
			6,
			1,
			{ load: "wrap" }
		],
		[
			"pallet",
			7,
			1,
			{ load: "boxes" }
		],
		[
			"forklift",
			6,
			4,
			{ w: 2 }
		],
		[
			"reel",
			1,
			6
		],
		[
			"pallet",
			1,
			9,
			{ load: "sacks" }
		],
		[
			"tires",
			7,
			9
		],
		[
			"reel",
			8,
			15
		],
		[
			"candles",
			2,
			13,
			{ flat: true }
		],
		[
			"candles",
			1,
			13,
			{ flat: true }
		],
		[
			"pots",
			1,
			12
		],
		[
			"jersey",
			10,
			1
		],
		[
			"jersey",
			11,
			1
		],
		[
			"dumpster",
			16,
			1,
			{
				w: 2,
				color: "#6a3a34"
			}
		],
		[
			"cargo",
			10,
			7
		],
		[
			"cargo",
			18,
			9
		],
		[
			"reel",
			10,
			9
		],
		[
			"spool",
			13,
			13,
			{ flat: true }
		],
		[
			"cargo",
			10,
			15
		],
		[
			"pallet",
			18,
			13,
			{ load: "boxes" }
		],
		[
			"tires",
			27,
			7
		],
		[
			"crates",
			28,
			7
		],
		[
			"pallet",
			21,
			1,
			{ load: "sacks" }
		],
		[
			"reel",
			21,
			7
		],
		[
			"portaloo",
			28,
			9
		],
		[
			"pallet",
			21,
			15,
			{ load: "wrap" }
		],
		[
			"generator",
			25,
			15
		],
		[
			"jerrycans",
			26,
			15
		]
	]
};
var office = {
	skin: "office",
	paint(p) {
		p.rug(3, 4, 14, 8.4, "#2f4a5e", "#c9b27a");
		p.rug(25, 7.2, 16, 7, "#7a2f35", "#c9a45a");
		p.rug(48.2, 12.4, 6, 4.4, "#2f4a5e", "#c9b27a");
		p.line([[21, 10.8], [45, 10.8]], "#ffffff", 1.4, .05);
		p.cable(24, 2.4, 36, 2.6);
		p.cable(36, 2.6, 44, 5);
		for (const [x, y] of [
			[8, 5],
			[14, 14],
			[26, 4],
			[38, 4],
			[28, 15],
			[42, 15],
			[51, 8]
		]) p.light(x, y, 7, "#ffdca8", .75);
		for (let i = 0; i < 12; i++) p.box(22 + p.rnd() * 22, 4 + p.rnd() * 13, .22, .3, "#efe8d6", .8);
	},
	more: [
		[
			"bench2",
			6,
			9,
			{
				w: 2,
				color: "#6a4a3a"
			}
		],
		[
			"cooler",
			9,
			9
		],
		[
			"filing",
			9,
			6
		],
		[
			"pots",
			1,
			9
		],
		[
			"easel",
			7,
			2,
			{ text: "ALL ITEMS\nAPPROVED" }
		],
		[
			"floorlamp",
			1,
			2
		],
		[
			"floorlamp",
			9,
			2
		],
		[
			"workdesk",
			11,
			1
		],
		[
			"workdesk",
			13,
			1
		],
		[
			"workdesk",
			15,
			1,
			{ dead: true }
		],
		[
			"workdesk",
			18,
			1
		],
		[
			"workdesk",
			20,
			1
		],
		[
			"filing",
			22,
			1,
			{ open: true }
		],
		[
			"workdesk",
			11,
			9
		],
		[
			"workdesk",
			14,
			9,
			{ dead: true }
		],
		[
			"workdesk",
			17,
			9
		],
		[
			"filing",
			19,
			9
		],
		[
			"cooler",
			22,
			9
		],
		[
			"pots",
			21,
			9
		],
		[
			"luggage",
			22,
			6
		],
		[
			"pots",
			24,
			9
		],
		[
			"floorlamp",
			27,
			9
		],
		[
			"filing",
			24,
			2
		],
		[
			"floorlamp",
			27,
			2
		]
	]
};
var crane = {
	skin: "crane",
	paint(p) {
		for (const [c, r, k] of [
			[
				5,
				4,
				.8
			],
			[
				15,
				5,
				.8
			],
			[
				25,
				4,
				.8
			],
			[
				5,
				13,
				.9
			],
			[
				15,
				13,
				.7
			],
			[
				25,
				13,
				.8
			]
		]) p.light(c * T$1, r * T$1, 8, "#ffb060", k);
		p.text("No. 11", 10, 25.4, 2, "#e8e2d0", .3);
		for (const [c, r] of [
			[4, 8],
			[15, 8],
			[25, 8]
		]) {
			p.hazard(c * T$1 - 1, r * T$1 - 1.7, 2, .4);
			p.hazard(c * T$1 - 1, r * T$1 + 1.3, 2, .4);
		}
		for (const c of [
			1.2,
			11.2,
			21.2
		]) for (const r of [1, 9]) p.line([
			[c * T$1, r * T$1],
			[c * T$1 + 15.4, r * T$1],
			[c * T$1 + 15.4, r * T$1 + 11.6],
			[c * T$1, r * T$1 + 11.6],
			[c * T$1, r * T$1]
		], "#d9822a", .12, .4);
		p.text("40 T", 50, 8.6, 1.6, "#e8e2d0", .3);
		p.text("HOIST", 30, 8.6, 1.6, "#e8e2d0", .3);
		oil(p, [6, 3], [18, 11], [25, 3], [14, 5]);
		p.cable(12, 3, 18, 14);
		p.cable(46, 4, 54, 4.6, "#c79a1c");
		p.cable(28, 22, 34, 28, "#7a2a24");
		for (const [x, y] of [
			[10, 9],
			[32, 25],
			[50, 24]
		]) p.puddle(x, y, 1.2);
		p.grate(6, 12, 2, .6);
		p.grate(44, 20, 2, .6);
	},
	more: [
		[
			"machine",
			5,
			1,
			{
				w: 2,
				color: "#a5672a"
			}
		],
		[
			"lockers",
			8,
			1
		],
		[
			"reel",
			1,
			7
		],
		[
			"cargo",
			8,
			7
		],
		[
			"toolbox",
			6,
			4,
			{ flat: true }
		],
		[
			"spool",
			7,
			6,
			{ flat: true }
		],
		[
			"lockers",
			11,
			1
		],
		[
			"machine",
			15,
			1,
			{
				w: 2,
				color: "#6d7a80"
			}
		],
		[
			"reel",
			11,
			7
		],
		[
			"cargo",
			18,
			7
		],
		[
			"toolbox",
			16,
			4,
			{ flat: true }
		],
		[
			"machine",
			25,
			1,
			{
				w: 2,
				color: "#a5672a"
			}
		],
		[
			"lockers",
			21,
			1
		],
		[
			"cargo",
			29,
			7
		],
		[
			"pallet",
			21,
			7,
			{ load: "sacks" }
		],
		[
			"jerrycans",
			22,
			7
		],
		[
			"machine",
			6,
			9,
			{
				w: 2,
				color: "#6d7a80"
			}
		],
		[
			"pallet",
			8,
			15,
			{ load: "boxes" }
		],
		[
			"reel",
			1,
			15
		],
		[
			"lockers",
			11,
			9
		],
		[
			"machine",
			17,
			9,
			{
				w: 2,
				color: "#a5672a"
			}
		],
		[
			"cargo",
			18,
			15
		],
		[
			"pallet",
			11,
			15,
			{ load: "wrap" }
		],
		[
			"lockers",
			21,
			9
		],
		[
			"pallet",
			29,
			9,
			{ load: "wrap" }
		],
		[
			"cargo",
			21,
			15
		],
		[
			"reel",
			29,
			15
		],
		[
			"spool",
			27,
			15,
			{ flat: true }
		],
		[
			"toolbox",
			23,
			12,
			{ flat: true }
		]
	]
};
var hold = {
	skin: "hold",
	paint(p) {
		p.rug(3, 4.4, 6, 4, "#7a4a2a", "#d9b46a");
		p.text("HOLD 3", 38, 8, 1.7, "#cfe8f4", .28);
		p.hazard(37, 11.2, 2, .4);
		p.hazard(37, 13.2, 2, .4);
		p.cable(14, 6, 6, 6.4, "#2f7fc0", .07);
		p.cable(14, 6.2, 22, 3, "#1b1c1f", .07);
		p.cable(14, 6.4, 10, 12, "#c79a1c", .05);
		p.cable(18, 12, 18, 19, "#2f7fc0", .07);
		for (let i = 0; i < 22; i++) p.spot(p.rnd() * p.W, p.rnd() * p.H, .7 + p.rnd() * 1.8, "#e8f6ff", .22);
		for (const [x, y] of [
			[34, 5],
			[46, 4],
			[34, 18],
			[46, 17],
			[24, 17]
		]) p.light(x, y, 5.5, "#9fdcff", .5);
		p.light(6, 6, 5, "#ffc078", .8);
		for (const [x, y] of [
			[40, 9],
			[36, 17.6],
			[20, 16.6]
		]) p.puddle(x, y, 1.4);
	},
	more: [
		[
			"hammock",
			9,
			4,
			{ w: 2 }
		],
		[
			"stools",
			5,
			2
		],
		[
			"crates",
			1,
			4
		],
		[
			"lantern",
			2,
			5,
			{ flat: true }
		],
		[
			"lantern",
			6,
			5,
			{ flat: true }
		],
		[
			"pots",
			1,
			2
		],
		[
			"workdesk",
			11,
			2
		],
		[
			"reel",
			13,
			5,
			{ color: "#2f6fa0" }
		],
		[
			"lockers",
			17,
			1
		],
		[
			"cargo",
			23,
			1
		],
		[
			"pallet",
			16,
			5,
			{ load: "wrap" }
		],
		[
			"cargo",
			24,
			5
		],
		[
			"frost",
			21,
			4,
			{ flat: true }
		],
		[
			"frost",
			18,
			2,
			{ flat: true }
		],
		[
			"cargo",
			1,
			7
		],
		[
			"pallet",
			7,
			10,
			{ load: "sacks" }
		],
		[
			"fishboxes",
			16,
			7
		],
		[
			"fishboxes",
			17,
			7
		],
		[
			"cargo",
			24,
			7
		],
		[
			"frost",
			21,
			9,
			{ flat: true }
		],
		[
			"pallet",
			14,
			7,
			{ load: "boxes" }
		],
		[
			"toolbox",
			10,
			8,
			{ flat: true }
		],
		[
			"reel",
			16,
			10
		]
	]
};
var raid = {
	skin: "wharf",
	paint(p) {
		for (const [c, r, k] of [
			[
				7,
				4,
				.9
			],
			[
				18,
				4,
				.9
			],
			[
				13,
				8,
				.8
			],
			[
				24,
				8,
				.7
			]
		]) p.light(c * T$1, r * T$1, 8, "#ffb060", k);
		p.hazard(-1, 20.6, 56, .5);
		rails(p, 9.4);
		p.text("BERTH 22", 28, 15, 2, "#d8d4c8", .32);
		p.line([[1, 12.6], [53, 12.6]], "#d6a531", .14, .5);
		tracks(p, [
			[3, 3],
			[9, 3.6],
			[18, 3.4],
			[25, 4]
		]);
		oil(p, [10, 5], [20, 8]);
		for (const [x, y] of [
			[9, 14],
			[22, 6],
			[40, 16],
			[47, 7]
		]) {
			p.puddle(x, y, 1.7);
			p.puddle(x + 1.8, y + .5, 1);
		}
	},
	more: [
		[
			"flood",
			3,
			1
		],
		[
			"flood",
			16,
			1
		],
		[
			"flood",
			12,
			1
		],
		[
			"pallet",
			1,
			10,
			{ load: "wrap" }
		],
		[
			"pallet",
			2,
			10,
			{ load: "boxes" }
		],
		[
			"pallet",
			24,
			10,
			{ load: "sacks" }
		],
		[
			"ropes",
			7,
			7,
			{ flat: true }
		],
		[
			"ropes",
			19,
			7,
			{ flat: true }
		],
		[
			"forklift",
			4,
			9,
			{ w: 2 }
		],
		[
			"tires",
			1,
			5
		],
		[
			"tires",
			26,
			5
		],
		[
			"reel",
			26,
			8
		],
		[
			"jersey",
			8,
			10
		],
		[
			"jersey",
			9,
			10
		],
		[
			"jersey",
			18,
			10
		],
		[
			"jersey",
			19,
			10
		],
		[
			"cargo",
			22,
			10
		],
		[
			"generator",
			26,
			10
		],
		[
			"spool",
			11,
			7,
			{ flat: true }
		],
		[
			"reel",
			1,
			8
		]
	]
};
var home = {
	skin: "home",
	paint(p) {
		p.rug(3.4, 6.2, 5.4, 4.2, "#8fb4ac", "#fbf3e2");
		p.rug(16, 4.6, 4.4, 5, "#e8a88a", "#fbf3e2");
		p.rug(27, 5.6, 5.4, 6, "#c9a45a", "#fbf3e2");
		for (const x of [
			6,
			18,
			27.5,
			34
		]) {
			p.line([[x - .3, 2], [x + 1.6, 5.4]], "#ffe2a8", 1.1, .3);
			p.light(x + .6, 3.4, 4.4, "#ffc878", .9);
		}
		p.light(6, 9, 6, "#ffcf90", .8);
		p.light(30, 10, 7, "#ffcf90", .7);
		p.light(18, 10, 6, "#ffcf90", .6);
	},
	more: [
		[
			"sunny",
			6,
			1,
			{ flat: true }
		],
		[
			"sunny",
			9,
			1,
			{ flat: true }
		],
		[
			"sunny",
			14,
			1,
			{ flat: true }
		],
		[
			"sunny",
			18,
			1,
			{ flat: true }
		],
		[
			"floorlamp",
			8,
			1
		],
		[
			"shelf",
			10,
			1
		],
		[
			"pots",
			11,
			6
		],
		[
			"sofa2",
			8,
			6,
			{
				w: 2,
				color: "#7fa39a"
			}
		],
		[
			"pots",
			1,
			7
		],
		[
			"shelf",
			13,
			1
		],
		[
			"floorlamp",
			18,
			1
		],
		[
			"bike",
			13,
			7,
			{
				flat: true,
				color: "#ffc83a"
			}
		],
		[
			"toolbox",
			14,
			2,
			{ flat: true }
		],
		[
			"pots",
			18,
			7
		],
		[
			"chair",
			13,
			5
		],
		[
			"workdesk",
			17,
			1
		],
		[
			"pots",
			6,
			6
		]
	]
};
/** The factory: pink guide lines on a pale floor, warm pools of light, everything wiped. */
var guide = (p, pts) => {
	const l = pts.map(([c, r]) => [c * T$1, r * T$1]);
	p.line(l, "#f08aa0", .34, .75);
	p.line(l, "#ffffff", .08, .8, [.5, .5]);
};
var pools = (p, at, color = "#fff0e4", k = .6) => {
	for (const [c, r] of at) p.light(c * T$1, r * T$1, 6.5, color, k);
};
/** A candy floor: every other square in a second color, from one tile to another. */
var candy = (p, c, r, w, h, color, a = .42) => {
	for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if ((x + y) % 2) p.box((c + x) * T$1 - 1, (r + y) * T$1 - 1, T$1, T$1, color, a);
};
/** A painted square on the floor where something belongs, with its name. */
var bay = (p, c, r, w, h, color, t = "") => {
	const x = c * T$1 - 1, y = r * T$1 - 1;
	p.box(x, y, w * T$1, h * T$1, color, .28);
	p.line([
		[x, y],
		[x + w * T$1, y],
		[x + w * T$1, y + h * T$1],
		[x, y + h * T$1],
		[x, y]
	], "#ffffff", .1, .6);
	if (t) p.text(t, x + w * T$1 / 2, y + h * T$1 - .45, .5, "#ffffff", .7);
};
var DRESS = {
	c3night: {
		skin: "home",
		paint(p) {
			p.rug(3.4, 6.2, 5.4, 4.2, "#8fb4ac", "#fbf3e2");
			p.rug(16, 4.6, 4.4, 5, "#e8a88a", "#fbf3e2");
			p.rug(27, 5.6, 5.4, 6, "#c9a45a", "#fbf3e2");
			for (const x of [
				12,
				18,
				28,
				36
			]) p.light(x, 3.4, 6, "#ff9a40", 1);
			p.light(6, 9, 6, "#ff9a40", .5);
			p.light(30, 10, 7, "#ff9a40", .5);
			p.light(17, 10, 6, "#ff9a40", .5);
		},
		more: [
			[
				"shelf",
				10,
				1
			],
			[
				"pots",
				11,
				6
			],
			[
				"sofa2",
				8,
				6,
				{
					w: 2,
					color: "#7fa39a"
				}
			],
			[
				"pots",
				1,
				7
			],
			[
				"shelf",
				13,
				1
			],
			[
				"bike",
				13,
				7,
				{
					flat: true,
					color: "#ffc83a"
				}
			],
			[
				"toolbox",
				13,
				3,
				{ flat: true }
			],
			[
				"pots",
				18,
				7
			],
			[
				"chair",
				13,
				5
			],
			[
				"workdesk",
				17,
				1,
				{ dead: true }
			],
			[
				"pots",
				6,
				6
			],
			[
				"candles",
				3,
				4,
				{
					flat: true,
					y: .8,
					z: .12
				}
			]
		]
	},
	c3sky: {
		skin: "backsky",
		paint(p) {
			for (let c = 2; c < 41; c += 3) p.light(c * T$1, 21, 5, "#ffa850", .85);
			for (const [c, r] of [
				[8, 3],
				[20, 3],
				[31, 3],
				[4, 8.4],
				[12, 8.4],
				[20, 8.4],
				[28, 8.4],
				[37, 8.4]
			]) p.light(c * T$1, r * T$1, 5.5, "#ffb870", .4);
			for (const [c, r] of [
				[3, 9],
				[11, 10],
				[19, 8.4],
				[27, 10],
				[35, 8.6],
				[39, 9.6],
				[7, 2.6],
				[18, 3.6],
				[30, 2.4],
				[33, 3.8]
			]) {
				p.puddle(c * T$1, r * T$1, 1.1);
				p.puddle(c * T$1 + 1.2, r * T$1 + .4, .7);
			}
			for (const [c, t] of [
				[3.5, "40"],
				[11.5, "42"],
				[19.5, "45"],
				[27.5, "48"],
				[36.5, "52"]
			]) {
				p.text(t, c * T$1, 17, 1.3, "#e0b45a", .4);
				p.hazard((c - 2.6) * T$1, 20.6, 5.2 * T$1, .3, .7);
			}
		},
		more: [
			[
				"spares",
				1,
				8
			],
			[
				"toolbox",
				2,
				10,
				{ flat: true }
			],
			[
				"reel",
				6,
				8
			],
			[
				"spares",
				9,
				10
			],
			[
				"jerrycans",
				14,
				8
			],
			[
				"lockers",
				9,
				8
			],
			[
				"spares",
				17,
				10
			],
			[
				"spool",
				21,
				10,
				{ flat: true }
			],
			[
				"reel",
				17,
				8
			],
			[
				"toolbox",
				26,
				8,
				{ flat: true }
			],
			[
				"spares",
				30,
				10
			],
			[
				"lockers",
				25,
				8
			],
			[
				"contract",
				35,
				10
			],
			[
				"spares",
				33,
				8
			],
			[
				"brolly",
				39,
				8,
				{ flat: true }
			],
			[
				"bags",
				40,
				10
			],
			[
				"lantern",
				38,
				8,
				{ flat: true }
			],
			[
				"reel",
				40,
				8
			],
			[
				"crates",
				5,
				2
			],
			[
				"spares",
				11,
				2
			],
			[
				"lantern",
				8,
				4,
				{ flat: true }
			],
			[
				"pallet",
				16,
				2,
				{ load: "wrap" }
			],
			[
				"toolbox",
				21,
				2,
				{ flat: true }
			],
			[
				"spares",
				23,
				4
			],
			[
				"lantern",
				17,
				4,
				{ flat: true }
			],
			[
				"reel",
				28,
				2
			],
			[
				"crates",
				35,
				4
			],
			[
				"lantern",
				33,
				2,
				{ flat: true }
			],
			[
				"jerrycans",
				35,
				2
			]
		]
	},
	c3faces: {
		skin: "works",
		paint(p) {
			candy(p, 1, 15, 19, 4, "#e8b4c0");
			candy(p, 22, 1, 7, 8, "#e8d0a0");
			for (const r of [
				4,
				8,
				12
			]) bay(p, 2, r - 1, 17, 3, "#d88a9c");
			guide(p, [
				[10, 18],
				[10, 13.4],
				[19, 13.4],
				[19, 5],
				[27, 5]
			]);
			for (const [r, n] of [
				[4, "3"],
				[8, "2"],
				[12, "1"]
			]) {
				p.hazard(5, r * T$1 - 1.5, 30, .24, .6, "#f0a8b8", "#ffffff");
				p.hazard(5, r * T$1 + 1.26, 30, .24, .6, "#f0a8b8", "#ffffff");
				p.text(n, 3.2, r * T$1, 2, "#f08aa0", .5);
			}
			p.text("PLEASE SMILE", 20, 28.2, 1.1, "#f08aa0", .45);
			p.box(1, 2.6, 36, .12, "#f08aa0", .6);
			pools(p, [
				[4, 2],
				[12, 2],
				[19, 4],
				[8, 6],
				[15, 6],
				[4, 10],
				[12, 10],
				[19, 9],
				[8, 14],
				[16, 14],
				[25, 4],
				[10, 17]
			], "#ffe8d8", .42);
		},
		more: [
			[
				"trolley",
				4,
				5
			],
			[
				"bags",
				8,
				2
			],
			[
				"medcart",
				14,
				2
			],
			[
				"trolley",
				9,
				5
			],
			[
				"crates",
				13,
				9
			],
			[
				"medcart",
				6,
				9
			],
			[
				"stools",
				19,
				6
			],
			[
				"boxed",
				4,
				14
			],
			[
				"boxed",
				5,
				14
			],
			[
				"bodies",
				16,
				14
			],
			[
				"bodies",
				17,
				14
			],
			[
				"toolbox",
				11,
				2,
				{ flat: true }
			],
			[
				"boxed",
				23,
				3
			],
			[
				"easel",
				17,
				9,
				{ text: "EVERY FACE\nHAS A PLACE" }
			],
			[
				"meeting",
				24,
				3,
				{ w: 2 }
			],
			[
				"lashes",
				12,
				16
			],
			[
				"pots",
				1,
				16
			],
			[
				"pots",
				19,
				16
			],
			[
				"bench2",
				3,
				18,
				{
					w: 2,
					color: "#f0a8b8"
				}
			],
			[
				"bench2",
				15,
				18,
				{
					w: 2,
					color: "#f0a8b8"
				}
			],
			[
				"cooler",
				1,
				18
			],
			[
				"boxed",
				6,
				16
			],
			[
				"boxed",
				14,
				16
			],
			[
				"lockers",
				22,
				1
			],
			[
				"lockers",
				23,
				1
			],
			[
				"vat",
				27,
				1,
				{ color: "#bfe0e8" }
			],
			[
				"vat",
				28,
				2
			],
			[
				"medcart",
				24,
				7
			],
			[
				"trolley",
				22,
				7
			],
			[
				"boxed",
				27,
				7
			],
			[
				"boxed",
				26,
				7
			],
			[
				"pots",
				22,
				3
			],
			[
				"easel",
				25,
				1,
				{ text: "NOBODY\nLEAVES\nALONE" }
			],
			[
				"medcart",
				19,
				1
			],
			[
				"trolley",
				1,
				14
			],
			[
				"bags",
				2,
				14
			],
			[
				"medcart",
				20,
				14
			],
			[
				"trolley",
				13,
				14
			],
			[
				"vat",
				1,
				12,
				{ color: "#f0c4b0" }
			],
			[
				"vat",
				1,
				8,
				{ color: "#e8d0a8" }
			],
			[
				"vat",
				1,
				4,
				{ color: "#bfe0e8" }
			]
		]
	},
	c3levers: {
		skin: "works",
		paint(p) {
			candy(p, 1, 1, 12, 9, "#e8b4c0");
			candy(p, 14, 1, 9, 8, "#a9d0dc");
			candy(p, 24, 1, 5, 8, "#e8d0a0");
			bay(p, 18, 9.6, 5, 1.6, "#d88a9c", "WAITING");
			bay(p, 14, 12.6, 3, 1.4, "#7fb4c4", "SHIPPING");
			guide(p, [
				[8, 9],
				[8, 6],
				[17, 6],
				[17, 11.5],
				[24.5, 11.5],
				[24.5, 3],
				[27, 3]
			]);
			p.rug(5, 8.4, 15, 4, "#f0c0cc", "#ffffff");
			p.text("ASK A FRIEND", 12.6, 15.4, .9, "#f08aa0", .5);
			p.hazard(2, 3.4, 18, .24, .6, "#f0a8b8", "#ffffff");
			for (const [x, y] of [
				[36.6, 8.4],
				[38.4, 9.2],
				[35.6, 9.8]
			]) p.puddle(x, y, 1.2);
			p.text("2", 38, 22.4, 2.4, "#f08aa0", .4);
			pools(p, [
				[3, 3],
				[9, 3],
				[3, 7],
				[10, 7],
				[16, 3],
				[20, 6],
				[17, 11],
				[22, 12],
				[27, 11],
				[26, 4]
			], "#ffe8d8", .42);
		},
		more: [
			[
				"stools",
				2,
				7
			],
			[
				"medcart",
				9,
				3
			],
			[
				"pots",
				11,
				6
			],
			[
				"crates",
				1,
				6
			],
			[
				"trolley",
				18,
				1
			],
			[
				"bodies",
				19,
				8
			],
			[
				"bodies",
				20,
				8
			],
			[
				"cooler",
				14,
				7
			],
			[
				"meeting",
				25,
				13,
				{ w: 2 }
			],
			[
				"vat",
				14,
				11,
				{ color: "#e8d0a8" }
			],
			[
				"crates",
				22,
				13
			],
			[
				"bodies",
				25,
				10
			],
			[
				"easel",
				18,
				13,
				{ text: "GREAT\nCHOICE" }
			],
			[
				"stools",
				26,
				6
			],
			[
				"plinth",
				3,
				5,
				{ flat: true }
			],
			[
				"plinth",
				5,
				5,
				{ flat: true }
			],
			[
				"plinth",
				7,
				5,
				{ flat: true }
			],
			[
				"pots",
				1,
				1
			],
			[
				"vat",
				11,
				1,
				{ color: "#e8d0a8" }
			],
			[
				"medcart",
				1,
				8
			],
			[
				"bench2",
				10,
				9,
				{
					w: 2,
					color: "#f0a8b8"
				}
			],
			[
				"filing",
				1,
				3
			],
			[
				"cooler",
				12,
				4
			],
			[
				"trolley",
				11,
				8
			],
			[
				"drain2",
				18,
				4
			],
			[
				"vat",
				14,
				1
			],
			[
				"vat",
				22,
				1,
				{ color: "#bfe0e8" }
			],
			[
				"boxed",
				21,
				1
			],
			[
				"buckets",
				16,
				4
			],
			[
				"lockers",
				14,
				8
			],
			[
				"pots",
				22,
				8
			],
			[
				"toolbox",
				19,
				5,
				{ flat: true }
			],
			[
				"pallet",
				22,
				4,
				{ load: "boxes" }
			],
			[
				"boxed",
				14,
				13
			],
			[
				"boxed",
				15,
				13
			],
			[
				"bodies",
				19,
				10
			],
			[
				"bodies",
				20,
				10
			],
			[
				"bodies",
				21,
				10
			],
			[
				"vat",
				28,
				10
			],
			[
				"trolley",
				24,
				13
			],
			[
				"pallet",
				28,
				13,
				{ load: "wrap" }
			],
			[
				"medcart",
				17,
				13
			],
			[
				"boxed",
				20,
				13
			],
			[
				"pots",
				14,
				10
			],
			[
				"bench2",
				27,
				8,
				{
					w: 2,
					color: "#f0a8b8"
				}
			],
			[
				"cooler",
				28,
				1
			],
			[
				"lockers",
				24,
				1
			],
			[
				"pots",
				28,
				5
			],
			[
				"filing",
				26,
				1
			]
		]
	},
	c3voices: {
		skin: "voices",
		paint(p) {
			for (const r of [
				2,
				5,
				8,
				11
			]) for (const c of [3, 12]) bay(p, c, r - .5, 6, 2, "#4f6a74");
			guide(p, [
				[2, 13],
				[2, 6.5],
				[19, 6.5],
				[25, 6.5],
				[25, 4]
			]);
			[
				[
					"A",
					6,
					2
				],
				[
					"C",
					14.4,
					2
				],
				[
					"H",
					6,
					5
				],
				[
					"L",
					6,
					8
				],
				[
					"P",
					14.4,
					8
				],
				[
					"S",
					6,
					11
				],
				[
					"W",
					14.4,
					11
				]
			].forEach(([l, c, r]) => p.text(l, c * T$1, r * T$1 + 2.3, 1.2, "#7fa9b4", .55));
			pools(p, [
				[2, 3],
				[10, 3],
				[19, 3],
				[10, 7],
				[19, 9],
				[2, 10],
				[10, 12],
				[18, 12]
			], "#a9d0e4", .5);
			pools(p, [
				[6, 3.4],
				[6, 6.4],
				[6, 9.4],
				[15, 9.4],
				[6, 12.4],
				[15, 12.4]
			], "#ffb870", .32);
			pools(p, [[14, 6.6]], "#ffd0a0", .8);
			pools(p, [[25, 3]], "#ffffff", .9);
		},
		more: [
			[
				"trolley",
				10,
				9
			],
			[
				"bags",
				1,
				1
			],
			[
				"medcart",
				19,
				1
			],
			[
				"filing",
				9,
				1
			],
			[
				"filing",
				10,
				1,
				{ open: true }
			],
			[
				"pots",
				19,
				13
			],
			[
				"trolley",
				11,
				13
			],
			[
				"stools",
				10,
				5
			],
			[
				"crates",
				1,
				8
			],
			[
				"cooler",
				20,
				10
			],
			[
				"workdesk",
				13,
				13
			],
			[
				"pallet",
				6,
				13,
				{ load: "boxes" }
			],
			[
				"crates",
				9,
				11
			],
			[
				"bags",
				11,
				2
			],
			[
				"trolley",
				19,
				10
			],
			[
				"stools",
				1,
				11
			],
			[
				"crates",
				18,
				13
			],
			[
				"medcart",
				9,
				8
			],
			[
				"filing",
				1,
				4
			],
			[
				"filing",
				1,
				5
			],
			[
				"workdesk",
				15,
				13
			],
			[
				"chair",
				23,
				5
			],
			[
				"floorlamp",
				28,
				1
			],
			[
				"lockers",
				22,
				9
			]
		]
	},
	c3load: {
		skin: "works",
		paint(p) {
			candy(p, 1, 1, 26, 11, "#e8b4c0", .24);
			bay(p, 2, 3, 6, 4, "#7fb4c4", "DOCK 1");
			bay(p, 19, 3, 6, 4, "#d88a9c", "DOCK 2");
			bay(p, 3, 8, 7, 3, "#c9a45a", "RETURNS");
			bay(p, 17, 8, 8, 3, "#7fb4c4", "READY");
			p.text("12", 26, 14, .1, "#ffffff", 0);
			guide(p, [
				[13, 11],
				[13, 2],
				[11, 2]
			]);
			for (let i = 0; i < 5; i++) {
				p.line([[5 + i * 9, 5], [5 + i * 9, 19]], "#7fa9b4", .12, .5);
				p.text(String(i + 1), 9 + i * 9, 18.4, 1.6, "#7fa9b4", .45);
			}
			p.hazard(17, 2.6, 12, .4, .8, "#f0a8b8", "#ffffff");
			tracks(p, [
				[11, 1],
				[12, 5],
				[14, 9]
			]);
			p.text("THIS WAY HOME", 22.6, 5.4, 1.1, "#f08aa0", .5);
			pools(p, [
				[4, 4],
				[13, 3],
				[22, 4],
				[4, 9],
				[13, 8],
				[22, 9]
			], "#ffe8d8", .5);
		},
		more: [
			[
				"boxed",
				19,
				6
			],
			[
				"boxed",
				20,
				6
			],
			[
				"boxed",
				22,
				5
			],
			[
				"boxed",
				23,
				5
			],
			[
				"boxed",
				8,
				3
			],
			[
				"boxed",
				9,
				3
			],
			[
				"pallet",
				3,
				3,
				{ load: "boxes" }
			],
			[
				"boxed",
				3,
				10
			],
			[
				"boxed",
				4,
				10
			],
			[
				"bodies",
				6,
				11
			],
			[
				"bodies",
				7,
				11
			],
			[
				"trolley",
				9,
				6
			],
			[
				"trolley",
				16,
				11
			],
			[
				"crates",
				17,
				4
			],
			[
				"crates",
				21,
				9
			],
			[
				"boxed",
				19,
				10
			],
			[
				"boxed",
				20,
				10
			],
			[
				"meeting",
				23,
				9,
				{ w: 2 }
			],
			[
				"bags",
				24,
				3
			],
			[
				"forklift",
				5,
				5,
				{
					w: 2,
					turn: .2
				}
			],
			[
				"pallet",
				9,
				9,
				{ load: "wrap" }
			],
			[
				"pallet",
				10,
				9,
				{ load: "boxes" }
			],
			[
				"pallet",
				20,
				4,
				{ load: "wrap" }
			],
			[
				"pallet",
				21,
				4,
				{ load: "wrap" }
			],
			[
				"trolley",
				18,
				9
			],
			[
				"boxed",
				5,
				9
			],
			[
				"boxed",
				6,
				9
			],
			[
				"bags",
				8,
				11
			],
			[
				"crates",
				18,
				11
			],
			[
				"boxed",
				22,
				7
			],
			[
				"medcart",
				7,
				1
			],
			[
				"easel",
				16,
				1,
				{ text: "1,906\nHAPPY\nHOMES" }
			],
			[
				"shutter",
				9,
				1,
				{
					w: 2,
					wide: 2,
					text: "DOCK 1"
				}
			],
			[
				"litter",
				14,
				4,
				{ flat: true }
			]
		]
	},
	c3house: home,
	yard,
	drain,
	c1market: market,
	c1low: low,
	c1plan: market,
	c1lot: lot,
	c1sub: sub,
	c1hosp: ward,
	c1flats: flats,
	c1cold: cold,
	c1dock: dock,
	c2gate: gate,
	c2stack: stack,
	c2cust: cust,
	c2d14: d14,
	c2office: office,
	c2meet: gate,
	c2crane: crane,
	c2ship: ship,
	c2hold: hold,
	c2raid: raid
};
// src/chapters/index.ts
/** Every part of every chapter, in order. */
var PARTS = [
	...CH1,
	...CH2,
	...CH3
];
/** Pieces that can be tried from level select but are not in the story yet, and can't be saved in. */
var DRAFTS = [];
var partOf = (id) => [...PARTS, ...DRAFTS].find((p) => p.id === id);
for (const p of PARTS) if (DRESS[p.id]?.more) p.map = {
	...p.map,
	more: DRESS[p.id].more
};
// src/Walker.ts
var { sin, max, min, PI } = Math;
/** A person in the world. Give it a position; it works out how to walk there convincingly. */
var Walker = class {
	rig;
	pos = new Vector3();
	heading = PI;
	/** Leans into something heavy, 0 to 1. */
	push = 0;
	sit = false;
	/** Counts footsteps, so the sound knows when to play. */
	steps = 0;
	stride = 0;
	go = 0;
	last = new Vector3();
	lean = 0;
	seed = Math.random() * 9;
	wave = -9;
	constructor(rig) {
		this.rig = rig;
	}
	place(x, y, z, heading = this.heading) {
		this.pos.set(x, y, z);
		this.last.copy(this.pos);
		this.heading = heading;
	}
	face(x, z) {
		this.heading = Math.atan2(x - this.pos.x, z - this.pos.z);
	}
	gesture(t) {
		this.wave = t;
	}
	update(t, dt) {
		const d = Math.hypot(this.pos.x - this.last.x, this.pos.z - this.last.z);
		this.last.copy(this.pos);
		const v = dt > 0 ? d / dt : 0;
		this.go += (min(1, v / 3) - this.go) * min(1, dt * 12);
		const was = Math.floor(this.stride / PI);
		this.stride += d * 3.1;
		if (Math.floor(this.stride / PI) !== was) this.steps++;
		this.lean += (this.push - this.lean) * min(1, dt * 10);
		const { rig, go, lean } = this;
		const r = rig.root;
		r.position.copy(this.pos);
		let turn = (this.heading - r.rotation.y) % (PI * 2);
		if (turn > PI) turn -= PI * 2;
		if (turn < -PI) turn += PI * 2;
		r.rotation.y += turn * min(1, dt * 13);
		const s = sin(this.stride);
		const idle = sin(t * 1.9 + this.seed);
		const w = max(0, 1 - Math.abs(t - this.wave - .45) / .45);
		if (this.sit) {
			rig.shift("hips", 0, -.36, 0);
			rig.rot("torso", .18 + idle * .02);
			rig.rot("head", .05 + idle * .03, sin(t * .5 + this.seed) * .25);
			for (const [n, k] of [["L", -1], ["R", 1]]) {
				rig.rot(`leg${n}`, -1.45, 0, k * .12);
				rig.rot(`foot${n}`, 1.35);
				rig.rot(`arm${n}`, -.75 - w * .9, 0, k * .05);
				rig.rot(`fore${n}`, -.5);
			}
			return;
		}
		rig.shift("hips", 0, Math.abs(s) * go * .035 + idle * .006 - lean * .08, 0);
		rig.rot("hips", 0, s * go * .1, 0);
		rig.rot("torso", go * .1 + lean * .42 + idle * .012, -s * go * .16, 0);
		rig.rot("head", -go * .05 - lean * .3, sin(t * .7 + this.seed) * .16 * (1 - go) * (1 - lean));
		for (const [n, k] of [["L", -1], ["R", 1]]) {
			rig.rot(`leg${n}`, s * k * go * .72 - lean * .15 * k);
			rig.rot(`foot${n}`, max(0, -sin(this.stride - .7) * k) * go * .95 + lean * .2);
			rig.rot(`arm${n}`, -s * k * go * .6 * (1 - lean) - lean * 1.35 - (k > 0 ? w * 1.1 : 0), 0, k * (.09 - lean * .05));
			rig.rot(`fore${n}`, -.18 - go * .5 - lean * .25 - (k > 0 ? w * .7 : 0));
		}
	}
};
// src/chapters/tale.ts
/** Experience for beating one of each. */
var XP = {
	hound: 25,
	drone: 25,
	badge: 35,
	tagger: 35,
	reefer: 25,
	icebreaker: 50,
	lockjaw: 55,
	tallyman: 130,
	octet: 180,
	greeter: 40,
	keeper: 200,
	hugger: 60,
	modbot: 90,
	yesman: 80,
	mirror: 70
};
var Tale = class {
	s;
	def;
	on = /* @__PURE__ */ new Map();
	zones = [];
	prowlers = [];
	groups = [];
	fences = /* @__PURE__ */ new Map();
	/** What you see in the same place once it is open: a sheet of ice over the water. */
	under = /* @__PURE__ */ new Map();
	/** What each breaker flips, also for the test that plays by itself. */
	wiring = /* @__PURE__ */ new Map();
	levers = /* @__PURE__ */ new Map();
	marks = {};
	aim = "";
	tried = "";
	people = /* @__PURE__ */ new Map();
	constructor(s, def) {
		this.s = s;
		this.def = def;
	}
	has(f) {
		return this.s.save.seen.includes(f);
	}
	set(f) {
		this.s.count(f);
	}
	get kits() {
		return this.s.save.kits;
	}
	kit() {
		this.s.kit();
	}
	get grid() {
		return this.s.area.grid;
	}
	/** Batteries are what people pay with. */
	get cells() {
		return Number(this.s.save.seen.find((f) => f.startsWith("cells:"))?.slice(6) ?? 0);
	}
	pay(n) {
		const have = this.cells;
		if (have + n < 0) return false;
		this.s.keep({ seen: [...this.s.save.seen.filter((f) => !f.startsWith("cells:")), `cells:${have + n}`] });
		this.s.flashHint(n > 0 ? `+${n} ${n === 1 ? "battery" : "batteries"}. You have ${have + n}` : `${-n} ${n === -1 ? "battery" : "batteries"} paid. ${have + n} left`);
		return true;
	}
	async open(from = "S", face = Math.PI) {
		const { s, def } = this;
		s.dark.classList.add("on");
		await s.wait(.4);
		s.stage(this);
		const c = this.grid.cell(from);
		const [one, two] = s.duo();
		s.put(one, c.c, c.r, face);
		const by = [
			[1, 0],
			[-1, 0],
			[0, 1],
			[0, -1]
		].map(([a, d]) => ({
			c: c.c + a,
			r: c.r + d
		})).find((p) => this.grid.step(c, p)) ?? c;
		s.put(two, by.c, by.r, face);
		s.area.settle();
		s.area.near(s.me.pos.x, s.me.pos.z, true);
		E.app.snd.play(def.music);
		E.app.snd.intensity = def.lively ?? 0;
		s.weather(def.rain ? .05 : .008);
		s.follow(true);
		s.dark.classList.remove("on");
		await s.wait(.6);
	}
	/** Called by the story while it builds the place. */
	dress() {
		const { s, def } = this;
		const a = s.area;
		const rows = def.map.rows;
		const put = (a, c, r) => {
			const ch = rows[r][c];
			const p = def.props?.[ch];
			if (!p) return;
			const [name, o] = typeof p === "string" ? [p, {}] : p;
			const f = PROPS[name];
			if (!f) throw new Error(`No prop ${name}`);
			a.prop((b, q) => f(b, q, c * 2, r * 2, {
				...o,
				c,
				r,
				first: this.grid.cell(ch).c === c && this.grid.cell(ch).r === r
			}), OVER[name]);
		};
		if (def.map.sections) {
			a.dresser = put;
			a.raiser = house;
		} else rows.forEach((row, r) => [...row].forEach((_, c) => put(a, c, r)));
		for (const [name, c, r, o] of def.map.more ?? []) {
			if (!PROPS[name]) throw new Error(`No prop ${name}`);
			a.prop((b, q) => PROPS[name](b, q, c * 2 + (o?.x ?? 0), r * 2 + (o?.z ?? 0), {
				...o,
				c,
				r,
				first: true
			}), OVER[name]);
		}
		for (const ch of def.map.solid ?? "") if (!def.props?.[ch] && !def.people?.[ch] && !def.map.blocks?.some((b) => b.id === ch) && !(ch === "v" && def.props?.V)) this.grid.empty.add(ch);
		for (const [ch, [who, o]] of Object.entries(def.people ?? {})) this.person(ch, who, o);
	}
	spots = /* @__PURE__ */ new Map();
	/** Somebody or something is on this letter from now on. Whoever stood there takes a step aside. */
	taken(at) {
		if (!this.grid.empty.delete(at)) return;
		for (const w of [this.s.me, this.s.pal]) this.aside(w);
	}
	aside(w) {
		const g = this.grid;
		if (g.fits(w.pos.x, w.pos.z, w.pos.y)) return;
		const c = this.s.cell(w);
		const out = [
			[0, 0],
			[0, 1],
			[1, 0],
			[-1, 0],
			[0, -1],
			[1, 1],
			[-1, 1],
			[1, -1],
			[-1, -1]
		].map(([a, d]) => ({
			c: c.c + a,
			r: c.r + d
		})).find((p) => g.passable(p.c, p.r));
		if (out) this.s.put(w, out.c, out.r, w.heading);
	}
	person(at, who, o = {}) {
		const p = this.grid.at(at);
		p.x += o.x ?? 0;
		p.z += o.z ?? 0;
		const w = new Walker(CAST[who].rig());
		if (o.sit !== void 0) w.sit = true;
		w.place(p.x, o.y ?? o.sit ?? 0, p.z, o.face ?? 0);
		this.people.set(who, w);
		this.stand(who, at);
		this.s.extras.push(w);
		E.app.stage.scene.add(w.rig.root);
		return w;
	}
	/** Biscuit, sitting. */
	dog(at, face = 0) {
		this.stand(`dog ${at}`, at);
		const r = E.tables.robots.hound();
		const p = this.grid.at(at);
		r.root.scale.setScalar(.62);
		r.root.position.set(p.x, -.12, p.z);
		r.root.rotation.set(-.32, face, 0, "YXZ");
		this.s.area.group.add(r.root);
		this.pets.push(r);
	}
	pets = [];
	/** What is left of TALLYMAN. */
	wreck(at) {
		this.taken(at);
		const r = E.tables.robots.tallyman();
		const p = this.grid.at(at);
		r.root.scale.setScalar(.62);
		r.root.position.set(p.x + 1, .3, p.z);
		r.root.rotation.set(0, .6, 1.45);
		this.s.area.group.add(r.root);
		this.pets.push(r);
	}
	stand(who, at) {
		this.spots.set(who, at);
		if (this.def.map.solid?.includes(at) && !this.def.props?.[at]) this.grid.folk.set(at, {
			...this.grid.at(at),
			r: .36
		});
		const { marks } = this.def.map;
		if (marks?.[at]) {
			this.grid.folk.set(at, {
				...this.grid.at(at),
				r: .36
			});
			this.grid.stood.set(at, marks[at][1] * this.grid.w + marks[at][0]);
			for (const w of [this.s.me, this.s.pal]) this.aside(w);
		}
		this.taken(at);
	}
	/** The place somebody stood is free again, unless something is built on it. */
	leave(who) {
		const at = this.spots.get(who);
		if (at) {
			this.grid.folk.delete(at);
			this.grid.stood.delete(at);
		}
		if (at && !this.def.props?.[at] && this.def.map.solid?.includes(at)) this.grid.empty.add(at);
		this.spots.delete(who);
	}
	gone(who) {
		const w = this.people.get(who);
		if (!w) return;
		this.people.delete(who);
		this.leave(who);
		this.s.extras = this.s.extras.filter((e) => e !== w);
		w.rig.dispose();
	}
	/** The first words in a place. Not again when you come back to a saved game. */
	async first(lines, o = {}) {
		const f = `in:${this.def.id}`;
		if (this.has(f)) return;
		await this.say(lines, o);
		this.set(f);
	}
	/** Something that happens when one of you uses a place. */
	spot(at, label, f, o = {}) {
		const id = o.id ?? at;
		const p = this.grid.at(at);
		this.on.set(id, f);
		this.s.spots.push({
			id,
			x: p.x + (o.x ?? 0),
			z: p.z + (o.z ?? 0),
			reach: o.reach ?? 2.6,
			top: o.top,
			label,
			when: o.when,
			run: () => this.s.go(id),
			goal: () => this.aim === id && (o.when?.() ?? true)
		});
	}
	/** Something to read or somebody to talk to. If your friend is far away they don't have to listen. */
	look(at, label, lines, o = {}) {
		const id = o.id ?? at;
		const p = this.grid.at(at);
		this.s.spots.push({
			id,
			...p,
			reach: o.reach ?? 2.6,
			top: o.top,
			label,
			when: o.when,
			run: this.s.words(id, () => typeof lines === "function" ? lines() : lines, o.then),
			goal: () => this.aim === id
		});
	}
	/** Something that happens when one of you walks somewhere. */
	zone(id, hit, f) {
		this.zones.push({
			id,
			hit
		});
		this.on.set(id, async (by) => {
			this.zones = this.zones.filter((z) => z.id !== id);
			await f(by);
		});
	}
	zoneAt(id, letter, f, near = 1) {
		const c = this.grid.cell(letter);
		this.zone(id, (p) => Math.abs(p.c - c.c) <= near && Math.abs(p.r - c.r) <= near, f);
	}
	goal(text, spot = "") {
		this.aim = spot;
		this.s.goal(text);
		this.s.idle = 0;
		this.s.show();
	}
	/** Plays until `done`. Everything the two of you set off happens here, one thing after the other. */
	async until(done) {
		const { s } = this;
		for (;;) {
			if (done()) break;
			if (s.busy || !s.free) s.play();
			const e = await s.event();
			if (e.k === "go") {
				const f = this.on.get(e.s);
				if (!f) continue;
				const by = s.isMe(e) ? s.me : s.pal;
				s.scene();
				s.about = s.spots.find((q) => q.id === e.s) ?? null;
				await f(by);
				s.about = null;
			} else await s.happen(e);
		}
		s.scene();
	}
	async say(lines, o = {}) {
		const { s } = this;
		const was = s.about;
		if (o.at) {
			const p = this.grid.at(o.at);
			const far = (w) => Math.hypot(w.pos.x - p.x, w.pos.z - p.z) > 4.6;
			if (far(s.me) || far(s.pal) || s.human) await this.up(o.at);
			s.about = {
				id: o.at,
				...p,
				reach: 2,
				label: "",
				run: () => {}
			};
		} else if (s.me.pos.distanceTo(s.pal.pos) > 4.5) s.beside(s.duo()[0]);
		await s.talk(lines, o.shot ?? true);
		s.about = was;
	}
	/** Puts the two of them in front of somebody, with a short blink of the lights. */
	async up(at) {
		const { s } = this;
		const c = this.grid.cell(at);
		const free = [
			[0, 1],
			[1, 1],
			[-1, 1],
			[0, 2],
			[1, 2],
			[-1, 2],
			[1, 0],
			[-1, 0],
			[0, -1],
			[1, -1],
			[-1, -1]
		].map(([a, d]) => ({
			c: c.c + a,
			r: c.r + d
		})).filter((p) => this.grid.passable(p.c, p.r));
		if (free.length < 2) return;
		if (s.duo().every((w, i) => Math.hypot(w.pos.x - free[i].c * 2, w.pos.z - free[i].r * 2) < .7)) return;
		s.dark.classList.add("on");
		await s.wait(.3);
		s.duo().forEach((w, i) => {
			s.put(w, free[i].c, free[i].r, 0);
			w.face(c.c * 2, c.r * 2);
		});
		s.follow(true);
		s.dark.classList.remove("on");
		await s.wait(.3);
	}
	/** One of the two is somewhere else right now, on purpose. The test that wants them both in the picture reads this. */
	away = "";
	gone4now(who) {
		this.away = who;
		for (const n of ["mags", "teo"]) this.s.whose(n.toUpperCase()).rig.root.visible = n !== who && who !== "both";
	}
	/** Sits the two of them down on chairs, facing north, or lets them stand up again. */
	async seat(mags, teo) {
		const { s } = this;
		s.dark.classList.add("on");
		await s.wait(.3);
		for (const [who, to] of [["MAGS", mags], ["TEO", teo]]) {
			const w = s.whose(who);
			const p = this.grid.at(to);
			w.sit = true;
			w.place(p.x, .16, p.z - .3, Math.PI);
		}
		s.trail = [];
		s.follow(true);
		s.dark.classList.remove("on");
		await s.wait(.3);
	}
	rise() {
		const { s } = this;
		for (const w of [s.me, s.pal]) {
			if (!w.sit) continue;
			w.sit = false;
			const c = s.cell(w);
			s.put(w, c.c, c.r, w.heading);
		}
	}
	/** A talk seen from a camera you choose: everybody in `on` is in the picture. */
	async shot(lines, on, want = {}) {
		const { s } = this;
		const x = on.reduce((n, w) => n + w.pos.x, 0) / on.length;
		const z = on.reduce((n, w) => n + w.pos.z, 0) / on.length;
		s.frameUp(on.map((w) => ({
			x: w.pos.x,
			y: w.pos.y,
			z: w.pos.z,
			h: 1.3,
			own: true
		})), [
			x,
			want.high ?? .85,
			z
		], 4, want);
		await s.talk(lines, false);
		s.watch = null;
	}
	/** Somebody leaves, behind a short blink of the lights. */
	async off(who) {
		const { s } = this;
		s.dark.classList.add("on");
		await s.wait(.3);
		this.gone(who);
		s.dark.classList.remove("on");
		await s.wait(.25);
	}
	/** Puts Mags on one place and Teo on another, both looking at a third. */
	async apart(mags, teo, at) {
		const { s } = this;
		const p = this.grid.at(at);
		s.dark.classList.add("on");
		await s.wait(.3);
		for (const [who, to] of [["MAGS", mags], ["TEO", teo]]) {
			const w = s.whose(who);
			const c = this.grid.cell(to);
			s.put(w, c.c, c.r, 0);
			w.face(p.x, p.z);
		}
		s.follow(true);
		s.dark.classList.remove("on");
		await s.wait(.3);
	}
	/** Somebody goes and stands somewhere else. */
	move(who, at, face = 0) {
		const w = this.people.get(who);
		const p = this.grid.at(at);
		if (!w) return;
		this.leave(who);
		w.place(p.x, 0, p.z, face);
		this.stand(who, at);
	}
	/** A choice. With a friend you both pick, and it counts when you agree. */
	async choose(id, ask, options) {
		const { s } = this;
		const was = s.save.seen.find((f) => f.startsWith(`${id}=`));
		if (was) return Number(was.slice(id.length + 1));
		const votes = {};
		let mine = -1;
		const note = $("p", "fine", "");
		const keys = options.map((o, i) => btn(i ? "" : "", () => {
			mine = i;
			s.log.send({
				k: "vote",
				id,
				n: i
			});
			draw();
		}, o));
		const draw = () => {
			keys.forEach((b, i) => b.classList.toggle("main", i === mine));
			note.textContent = !s.human ? "" : mine < 0 ? `${s.room.mateName} has to agree with you.` : "Waiting until you both pick the same.";
		};
		const box = s.log.fast ? null : s.panel($("p", "ask", ask), $("div", "picks", ...keys), note);
		draw();
		for (;;) {
			const e = await s.event();
			if (e.k !== "vote" || e.id !== id) continue;
			votes[e.by ?? "me"] = e.n;
			const all = Object.values(votes);
			if (s.human && all.length < 2) {
				if (!s.isMe(e)) note.textContent = `${s.room.mateName} picked: ${options[e.n]}`;
				continue;
			}
			if (all.some((n) => n !== all[0])) {
				note.textContent = `${s.room.mateName} picked: ${options[e.n]}`;
				continue;
			}
			box?.remove();
			s.count(`${id}=${all[0]}`);
			return all[0];
		}
	}
	async fight(id, b) {
		const def = {
			tier: b.level ?? this.def.try.lvl,
			id,
			name: b.name,
			blurb: "",
			foes: b.foes,
			level: b.level ?? this.def.try.lvl,
			bpm: 120,
			music: b.music ?? "brownout",
			place: b.place ?? {
				street: "yard",
				tunnel: "drain"
			}[this.def.theme] ?? this.def.theme
		};
		E.tables.xp[id] ??= b.foes.reduce((n, k) => n + (XP[k] ?? 30), 0);
		if (b.meet) await this.faceOff(b.meet, b.foes.slice(0, 3));
		if (b.view && b.before) await this.shot(b.before, [this.s.me, this.s.pal], b.view);
		await this.s.battle(def, b.who, b.text, b.view ? [] : b.before ?? []);
		this.s.about = null;
		const song = this.def.music;
		E.app.snd.play(song);
		E.app.snd.intensity = this.def.lively ?? 0;
	}
	/** Out in the open: they stand side by side in front of you, and they are in the picture while they talk. */
	async faceOff(at, kinds) {
		const { s } = this;
		const p = this.grid.at(at);
		const c = this.grid.cell(at);
		const spots = [
			[0, 1],
			[1, 1],
			[-1, 1],
			[0, 2],
			[1, 2]
		].map(([a, d]) => ({
			c: c.c + a,
			r: c.r + d
		})).filter((q) => this.grid.passable(q.c, q.r));
		s.dark.classList.add("on");
		await s.wait(.3);
		s.duo().forEach((w, i) => {
			s.put(w, spots[i].c, spots[i].r, Math.PI);
			w.face(p.x, p.z);
		});
		s.beasts = kinds.map((k, i) => {
			const r = E.tables.robots[k]();
			r.root.position.set(p.x + (kinds.length > 1 ? [
				0,
				1.9,
				-1.8
			][i] : .6), 0, p.z + .3);
			r.root.rotation.y = .15 - i * .3;
			r.root.scale.setScalar(.9);
			if (k === "greeter" || k === "hugger") for (const [n, q] of [["L", -1], ["R", 1]]) r.rot(`arm${n}`, -.5, 0, q * 1.05);
			s.area.group.add(r.root);
			return r;
		});
		const fan = s.beasts[kinds.indexOf("yesman")];
		if (fan) this.every((q) => {
			if (!s.beasts.includes(fan)) return;
			const k = Math.abs(Math.sin(q * 7));
			for (const [n, d] of [["L", 1], ["R", -1]]) {
				fan.rot(`arm${n}`, -1, 0, d * -.1);
				fan.rot(`fore${n}`, -.75, 0, d * (.62 - k * .55));
			}
			fan.rot("head", Math.sin(q * 3.5) * .08, 0);
		});
		s.about = {
			id: at,
			x: p.x + .6,
			z: p.z + .7,
			reach: 2,
			label: "",
			run: () => {}
		};
		s.follow(true);
		E.app.snd.glint(s.now + .1, true);
		s.dark.classList.remove("on");
		await s.wait(.5);
	}
	/** An enemy that walks a round. Touch it and the fight starts; beat it and it stays gone. */
	prowl(id, way, kinds, b, after, speed = 1.7, line) {
		if (this.has(id)) return;
		const pts = [...way].map((ch) => this.grid.at(ch));
		const make = (k) => {
			const r = E.tables.robots[k]();
			r.root.scale.setScalar(k === "lockjaw" ? .72 : .78);
			this.s.area.group.add(r.root);
			return r;
		};
		const [rig, ...more] = kinds.slice(0, pts.length > 1 ? 2 : 3).map(make);
		this.prowlers.push({
			line,
			id,
			rig,
			more,
			way: pts,
			leg: 0,
			k: 0,
			speed,
			kinds,
			wait: 0
		});
		this.on.set(id, async (by) => {
			const p = this.prowlers.find((q) => q.id === id);
			if (!p) return;
			await this.finish();
			this.s.gather(by);
			E.app.snd.glint(this.s.now + .1, true);
			await this.s.wait(.5);
			this.drop(p);
			await this.fight(id, {
				...b,
				foes: kinds
			});
			this.set(id);
			this.pay(kinds.length);
			await after?.(by);
		});
	}
	drop(p) {
		this.prowlers = this.prowlers.filter((q) => q !== p);
		for (const r of [p.rig, ...p.more]) r.dispose();
	}
	get hunted() {
		return this.prowlers.length;
	}
	/** Fences are gates in the map. `live` are the ones that are on at the start. */
	/** Water you can walk over once it is frozen, and doors of ice that open once they melt. On paper they are the same thing as a fence. */
	ice(water, doors, live) {
		const g = this.grid;
		for (const ch of water + doors) {
			const shut = [];
			const open = [];
			this.def.map.rows.forEach((row, r) => [...row].forEach((q, c) => {
				if (q !== ch) return;
				const put = (b, rim, l) => {
					const m = b.build(rim, .35);
					m.position.set(c * 2, 0, r * 2);
					m.receiveShadow = true;
					this.s.area.group.add(m);
					l.push(m);
				};
				if (water.includes(ch)) {
					put(new PropBuilder().add(rbox$2(1.98, .05, 1.98, .02), "#0b3f58", [
						.05,
						.35,
						.6,
						0
					], { y: .02 }).add(rbox$2(1.5, .02, .05, .01), "#3f93b8", [
						.1,
						.2,
						.5,
						0
					], {
						x: .1,
						y: .05,
						z: (c + r) % 3 * .4 - .4
					}).add(rbox$2(.9, .02, .04, .01), "#3f93b8", [
						.1,
						.2,
						.5,
						0
					], {
						x: -.3,
						y: .05,
						z: .6
					}), "#5ab8e0", shut);
					put(new PropBuilder().add(rbox$2(1.96, .1, 1.96, .03), "#cfe9f5", [
						.18,
						.05,
						.4,
						.1
					], { y: .03 }).add(rbox$2(1.1, .012, .03, .004), "#8fc4dc", PAINT, {
						y: .085,
						ry: .7 + c
					}).add(rbox$2(.7, .012, .03, .004), "#8fc4dc", PAINT, {
						x: .3,
						y: .085,
						z: -.4,
						ry: 2.2 + r
					}), "#ffffff", open);
				} else {
					const b = new PropBuilder().add(rbox$2(1.96, 2, 1.4, .24), "#a9d8ec", [
						.16,
						.05,
						.5,
						.1
					], { y: .95 });
					for (const [x, h, z] of [
						[
							-.6,
							2.5,
							.2
						],
						[
							.1,
							2.75,
							-.1
						],
						[
							.62,
							2.3,
							.25
						]
					]) b.add(cyl$1(.02, .3, h * .5, 7), "#d8f0fa", [
						.14,
						.05,
						.5,
						0
					], {
						x,
						y: h * .78,
						z
					});
					put(b, "#dff6ff", shut);
					put(new PropBuilder().add(rbox$2(1.5, .02, 1, .01), "#1f4a5c", [
						.05,
						.3,
						.5,
						0
					], { y: .012 }), "#5ab8e0", open);
				}
				if (shut.length === 1) this.s.area.label(ch.toUpperCase(), c * 2, water.includes(ch) ? .75 : 2.6, r * 2 + .9, "#7fe8ff", .5);
			}));
			this.fences.set(ch, shut);
			this.under.set(ch, open);
			if (!live.includes(ch)) g.opened.add(ch);
		}
		this.fenceLook();
	}
	/** Pieces of walkway that slide in and out. A winch moves them: in is a gap, out is a bridge. On paper it is the same as a fence. */
	bridges = [];
	spans(letters, live) {
		const g = this.grid;
		const { rows } = this.def.map;
		for (const ch of letters) {
			const at = [];
			rows.forEach((row, r) => [...row].forEach((q, c) => {
				if (q === ch) at.push([c, r]);
			}));
			const [c0, r0] = at[0];
			const side = at.length > 1 ? at[1][0] !== c0 : g.kind(c0 - 1, r0) !== "void";
			const n = at.length;
			const L = n * 2;
			const b = new PropBuilder();
			const put = (w, h, l, color, across, y, along) => {
				b.add(rbox$2(side ? l : w, h, side ? w : l, .015), color, STEEL, side ? {
					x: along,
					y,
					z: across
				} : {
					x: across,
					y,
					z: along
				});
			};
			put(1.7, .1, L, "#7b858d", 0, -.05, 0);
			for (let i = 0; i < n * 5; i++) put(1.6, .02, .1, "#5b656d", 0, .006, -L / 2 + .2 + i * .4);
			for (const s of [-.84, .84]) {
				put(.06, .05, L, "#e0b45a", s, .95, 0);
				put(.05, .04, L, "#e0b45a", s, .5, 0);
				for (let i = 0; i <= n; i++) put(.06, .96, .06, "#e0b45a", s, .48, -L / 2 + .05 + i * (L - .1) / n);
			}
			const m = b.build("#ffb06a", .25);
			m.castShadow = true;
			const x = (c0 + (side ? (n - 1) / 2 : 0)) * 2;
			const z = (r0 + (side ? 0 : (n - 1) / 2)) * 2;
			this.s.area.group.add(m);
			this.s.area.label(ch.toUpperCase(), x - (side ? L / 2 + .7 : .95), 1.5, z + (side ? 1.2 : L / 2 + .8), "#7fe8ff", .5);
			if (!live.includes(ch)) g.opened.add(ch);
			this.bridges.push({
				ch,
				m,
				x,
				z,
				dx: side ? -L * .92 : 0,
				dz: side ? 0 : L * .92,
				k: g.opened.has(ch) ? 1 : 0
			});
		}
	}
	get wheels() {
		return this.under.size > 0 || this.bridges.length > 0;
	}
	fence(letters, live) {
		const g = this.grid;
		for (const ch of letters) {
			const list = [];
			this.def.map.rows.forEach((row, r) => [...row].forEach((q, c) => {
				if (q !== ch) return;
				const side = ["wall", "void"].includes(g.kind(c - 1, r)) || ["wall", "void"].includes(g.kind(c + 1, r)) || this.def.map.rows[r][c - 1] === ch || this.def.map.rows[r][c + 1] === ch;
				const b = new PropBuilder();
				const posts = new PropBuilder();
				for (const s of [-.95, .95]) posts.add(cyl$1(.09, .11, 1.9, 10), "#2a2d33", STEEL, {
					x: c * 2 + (side ? s : 0),
					y: .95,
					z: r * 2 + (side ? 0 : s)
				}).add(ring$1(.13, .05, 12), "#d8c9a8", PAINT, {
					x: c * 2 + (side ? s : 0),
					y: 1.6,
					z: r * 2 + (side ? 0 : s),
					rx: Math.PI / 2
				});
				this.s.area.group.add(posts.build("#ffb06a", .25));
				for (let i = 0; i < 4; i++) b.add(cyl$1(.024, .024, 1.9, 6, .004), "#2f9dff", glow(2.1), {
					y: .35 + i * .42,
					...side ? { rz: Math.PI / 2 } : { rx: Math.PI / 2 }
				});
				const m = b.build("#7fe8ff", .6);
				m.position.set(c * 2, 0, r * 2);
				this.s.area.group.add(m);
				if (!list.length) this.s.area.label(ch.toUpperCase(), c * 2 + (side ? 0 : .2), 2.2, r * 2 + .1, "#7fe8ff", .5);
				list.push(m);
			}));
			this.fences.set(ch, list);
			if (!live.includes(ch)) g.opened.add(ch);
		}
		this.fenceLook();
	}
	fenceLook() {
		for (const [ch, l] of this.fences) for (const m of l) m.visible = !this.grid.opened.has(ch);
		for (const [ch, l] of this.under) for (const m of l) m.visible = this.grid.opened.has(ch);
	}
	live(ch) {
		return !this.grid.opened.has(ch);
	}
	flip(letters) {
		const g = this.grid;
		for (const ch of letters) g.opened.has(ch) ? g.opened.delete(ch) : g.opened.add(ch);
		for (const w of [this.s.me, this.s.pal]) {
			const c = this.s.cell(w);
			if (g.roomy(c.c, c.r)) continue;
			const out = [
				[0, 1],
				[0, -1],
				[1, 0],
				[-1, 0]
			].map(([a, d]) => ({
				c: c.c + a,
				r: c.r + d
			})).find((p) => g.passable(p.c, p.r));
			if (out) this.s.put(w, out.c, out.r, w.heading);
		}
		this.fenceLook();
		if (this.under.size) {
			E.app.snd.impact(this.s.now, .8);
			E.app.snd.noise(E.app.snd.sfx, E.app.snd.ctx.currentTime, .9, .22, 2400, "bandpass", .7, 500);
		} else E.app.snd.boom();
		E.app.cam.shake(.25);
	}
	/** A breaker box: a lever that flips fences. */
	breaker(at, flips, o = {}) {
		this.wiring.set(at, flips);
		this.taken(at);
		const p = this.grid.at(at);
		const b = new PropBuilder();
		b.add(rbox$2(.9, 1.5, .5, .06), "#5b6a5e", PAINT, {
			x: p.x,
			y: .75,
			z: p.z
		}).add(rbox$2(.6, .7, .06, .03), "#1b2026", STEEL, {
			x: p.x,
			y: .95,
			z: p.z + .26
		});
		if (!this.wheels) this.s.area.group.add(b.build("#ffb06a", .25));
		if (this.wheels) {
			const q = new PropBuilder().add(cyl$1(.16, .16, 1.3, 14), "#5b6a5e", STEEL, { y: .65 }).add(cyl$1(.16, .16, 1.6, 14), "#8a5a32", STEEL, {
				y: .25,
				rz: Math.PI / 2
			}).build("#8fd0ff", .3);
			q.position.set(p.x, 0, p.z);
			this.s.area.group.add(q);
		}
		const m = this.wheels ? new PropBuilder().add(ring$1(.38, .05, 24), "#3f8fd0", PAINT).add(rbox$2(.7, .06, .05, .02), "#3f8fd0", PAINT).add(rbox$2(.06, .7, .05, .02), "#3f8fd0", PAINT).build("#8fd0ff", .4) : new PropBuilder().add(rbox$2(.09, .55, .09, .03), o.color ?? "#d6452e", PAINT, { y: .24 }).add(cyl$1(.07, .07, .3, 10), o.color ?? "#d6452e", PAINT, {
			y: .5,
			rz: Math.PI / 2
		}).build("#ffb06a", .4);
		m.position.set(p.x, .9, p.z + .32);
		this.s.area.group.add(m);
		const lv = {
			m,
			on: true
		};
		this.levers.set(at, lv);
		this.spot(at, this.bridges.length ? "Crank it" : this.under.size ? "Turn it" : "Throw it", async (by) => {
			lv.on = !lv.on;
			this.flip(flips);
			await this.s.wait(.35);
			await o.then?.(by);
		}, { when: o.when });
		this.s.area.label(o.label ?? [...flips].join(" ").toUpperCase(), p.x, 1.85, p.z + .1);
	}
	/** Stand on every plate at once, or put something heavy on them, and the gate opens for good. */
	gate(plates, gate) {
		if (this.has(`gate:${this.def.id}:${gate}`)) {
			this.s.area.addGate(gate);
			this.grid.opened.add(gate);
			this.s.area.settle();
			return;
		}
		this.groups.push({
			plates: [...plates],
			gate
		});
		for (const p of plates) this.s.area.addPlate(p);
		this.s.area.addGate(gate);
		this.s.plateIds = this.groups.flatMap((g) => g.plates);
	}
	/** A door that opens once and stays open. */
	door(id) {
		this.s.area.addGate(id);
	}
	unlock(id) {
		this.grid.opened.add(id);
		E.app.snd.impact(this.s.now, .9, "jack");
	}
	box(id, back = "") {
		this.s.area.addBlock(id, false);
		if (back) {
			const p = this.grid.at(back);
			this.s.spots.push({
				id: `back${id}`,
				...p,
				reach: 1.5,
				label: "Put the box back",
				when: () => {
					const b = this.grid.block(id);
					const h = this.grid.cell(id);
					return b.c !== h.c || b.r !== h.r;
				},
				run: () => this.s.log.send({
					k: "reset",
					b: id
				})
			});
		}
	}
	async panel(id, make, o = {}) {
		const { s } = this;
		if (s.log.fast) for (;;) {
			const e = await s.event();
			if (e.k === "panel" && e.id === id) return e.ok === 1;
		}
		const body = make((ok) => s.log.send({
			k: "panel",
			id,
			ok: ok ? 1 : 0
		}));
		const box = s.panel(body, ...o.quit === false ? [] : [$("div", "row", btn("", () => s.log.send({
			k: "panel",
			id,
			ok: 0
		}), "Leave it for now"))]);
		try {
			for (;;) {
				const e = await s.event();
				if (e.k === "panel" && e.id === id) return e.ok === 1;
			}
		} finally {
			box.remove();
		}
	}
	talks = [];
	queue = [];
	i = 0;
	left = 0;
	strip = null;
	shown = "";
	/** A talk the two of them have while you keep walking. Each phone reads it at its own speed. */
	stroll(id, lines, hit) {
		if (!this.has(`walk:${id}`)) this.talks.push({
			id,
			lines,
			hit
		});
	}
	/** Two people talking to each other. You hear it when you pass, and it stops when you walk off. */
	overhear(id, at, lines, reach = 6.5) {
		const p = this.grid.at(at);
		this.talks.push({
			id,
			lines,
			at: p,
			hit: (c) => Math.hypot(c.c * 2 - p.x, c.r * 2 - p.z) < reach
		});
	}
	/** Before a scene, whatever they were still saying is said, so no line gets lost. */
	async finish() {
		if (this.s.shared) return;
		const rest = this.queue.filter((q) => !q.at).flatMap((q, n) => n ? [...q.lines] : q.lines.slice(this.i));
		this.queue = [];
		this.i = this.left = 0;
		this.hush();
		const { about } = this.s;
		this.s.about = null;
		if (rest.length) await this.s.talk(rest);
		this.s.about = about;
	}
	hush() {
		this.strip?.classList.add("hide");
		this.s.root.classList.remove("talking");
		this.shown = "";
	}
	chatter(dt) {
		const { s } = this;
		if (!s.free || s.busy || s.log.fast) return void (this.shown && this.hush());
		const c = s.cell(s.me);
		for (const q of this.talks.filter((q) => q.hit(c))) {
			this.talks = this.talks.filter((k) => k !== q);
			if (q.at && this.queue.length) {
				this.talks.push(q);
				continue;
			}
			this.queue.push(q);
			if (!q.at) this.set(`walk:${q.id}`);
		}
		const q = this.queue[0];
		if (!q) return void (this.shown && this.hush());
		if (q.at && Math.hypot(q.at.x - s.me.pos.x, q.at.z - s.me.pos.z) > 11) {
			this.queue.shift();
			this.i = 0;
			return;
		}
		const [who, text] = q.lines[this.i];
		const key = `${q.id}${this.i}`;
		if (this.shown !== key) {
			if (!this.strip) {
				this.strip = $("div", "aside");
				this.strip.addEventListener("pointerdown", (e) => {
					e.stopPropagation();
					this.left = 0;
				});
			}
			if (!this.strip.isConnected) s.root.append(this.strip);
			this.shown = key;
			this.left = 1.1 + text.length * .047;
			const face = s.faces.get(who);
			const im = $("img");
			if (face) im.src = face;
			im.alt = "";
			this.strip.style.setProperty("--c", CAST[who]?.tint ?? "#9fb0cc");
			this.strip.className = `aside${face ? "" : " plain"}`;
			this.strip.replaceChildren(...face ? [im] : [], $("div", "", ...who ? [$("b", "", CAST[who]?.name ?? who)] : [], text));
			s.root.classList.add("talking");
			s.whose(who)?.gesture(s.now);
			s.blip(who, text.length);
		}
		this.left -= dt;
		if (this.left <= 0 && ++this.i >= q.lines.length) {
			this.queue.shift();
			this.i = 0;
		}
	}
	ticks = [];
	/** Something that moves by itself for as long as you are here. */
	every(f) {
		this.ticks.push(f);
	}
	frame(t, dt) {
		const { s } = this;
		this.chatter(dt);
		for (const f of this.ticks) f(t, dt);
		if (this.people.size > 8) for (const w of this.people.values()) w.rig.root.visible = Math.hypot(w.pos.x - s.me.pos.x, w.pos.z - s.me.pos.z) < 27;
		const g = this.grid;
		for (const p of this.prowlers) {
			const a = p.way[p.leg % p.way.length];
			const b = p.way[(p.leg + 1) % p.way.length];
			const len = Math.max(.01, Math.hypot(b.x - a.x, b.z - a.z));
			if (p.way.length > 1 && s.free && !s.busy) {
				if (p.wait > 0) p.wait -= dt;
				else {
					p.k += dt * p.speed / len;
					if (p.k >= 1) {
						p.k = 0;
						p.leg++;
						p.wait = .9;
					}
				}
			}
			const q = {
				x: a.x + (b.x - a.x) * p.k,
				z: a.z + (b.z - a.z) * p.k
			};
			const h = Math.atan2(b.x - a.x, b.z - a.z);
			for (const [i, r] of [p.rig, ...p.more].entries()) {
				const back = p.way.length > 1 ? p.k * len - i * 1.5 : -i * 1.5;
				const o = p.way[(p.leg - 1 + p.way.length) % p.way.length];
				const lo = Math.max(.01, Math.hypot(o.x - a.x, o.z - a.z));
				const [fx, fz] = back >= 0 ? [a.x + (b.x - a.x) * back / len, a.z + (b.z - a.z) * back / len] : p.way.length > 1 ? [a.x + (o.x - a.x) * -back / lo, a.z + (o.z - a.z) * -back / lo] : [q.x + i * 1.4, q.z];
				r.root.position.set(fx, Math.abs(Math.sin(t * 7 + i)) * .05, fz);
				let d = (h - r.root.rotation.y) % (Math.PI * 2);
				if (d > Math.PI) d -= Math.PI * 2;
				if (d < -Math.PI) d += Math.PI * 2;
				r.root.rotation.y += d * Math.min(1, dt * 6);
				r.rot("head", Math.sin(t * 2 + i) * .1, Math.sin(t * 1.3 + i * 2) * .35);
				for (const [n, k] of [
					["legFL", 0],
					["legBR", 0],
					["legFR", 1],
					["legBL", 1],
					["legL", 0],
					["legR", 1]
				]) r.rot(n, Math.sin(t * 8 + k * Math.PI) * (p.wait > 0 ? 0 : .4));
			}
			if (s.free && !s.busy && !s.log.fast && (Math.hypot(q.x - s.me.pos.x, q.z - s.me.pos.z) < 1.7 || p.line?.(s.cell(s.me)))) {
				s.scene();
				s.go(p.id);
			}
		}
		if (s.free && !s.busy) {
			const c = s.cell(s.me);
			const z = this.zones.find((q) => q.hit(c));
			if (z) {
				s.scene();
				s.go(z.id);
			}
		}
		for (const q of this.groups) {
			for (const id of q.plates) {
				const c = g.cell(id);
				const on = [s.me, s.pal].some((w) => {
					const p = s.cell(w);
					return p.c === c.c && p.r === c.r;
				}) || g.blocks.some((b) => b.c === c.c && b.r === c.r);
				if (on !== g.down.has(id)) {
					on ? g.down.add(id) : g.down.delete(id);
					E.app.snd.ui(on ? "pick" : "move");
				}
			}
			const all = q.plates.every((id) => g.down.has(id));
			if (!all && this.tried === q.gate) this.tried = "";
			if (all && !g.opened.has(q.gate) && this.tried !== q.gate && s.free) {
				this.tried = q.gate;
				s.log.send({
					k: "gate",
					id: q.gate
				});
			}
		}
		for (const b of this.bridges) {
			b.k += ((g.opened.has(b.ch) ? 1 : 0) - b.k) * Math.min(1, dt * 4.5);
			b.m.position.set(b.x + b.dx * (1 - b.k), -.3 * Math.min(1, (1 - b.k) * 6), b.z + b.dz * (1 - b.k));
		}
		for (const l of this.levers.values()) l.m.rotation.x += ((l.on ? -.7 : .9) - l.m.rotation.x) * Math.min(1, dt * 10);
		if (!this.under.size) {
			for (const l of this.fences.values()) for (const m of l) if (m.visible) m.position.y = Math.sin(t * 40 + m.position.x) * .008;
		}
		this.marks;
	}
	/** Put back what a part changed for everybody, like the light of the whole game. */
	leaving = [];
	close() {
		for (const f of this.leaving.splice(0)) f();
		this.strip?.remove();
		this.s.root.classList.remove("talking");
		for (const p of [...this.prowlers]) this.drop(p);
		for (const r of this.pets) r.dispose();
		this.pets = [];
	}
};
// src/coop.ts
var hash = (s) => {
	let h = 7;
	for (const c of JSON.stringify([
		s.seed,
		s.round,
		s.compute,
		s.merge,
		s.kits,
		s.units.map((u) => [
			u.hp,
			u.acted,
			u.charge,
			u.strain,
			u.hot,
			u.shield,
			Object.entries(u.status).sort()
		])
	])) h = Math.imul(h ^ c.charCodeAt(0), 0x9e3779b1);
	return (h >>> 0).toString(36);
};
var roll = () => Math.random();
/** One fight on two phones. Both run the same rules from the same start. Only choices and results travel, never a press:
*  each phone judges its own player. Every result has a numbered slot that can be filled once, so if one of you drops out
*  the other phone fills the empty slots with a bot. */
var Coop = class {
	room;
	slots;
	id;
	n = 0;
	dead = false;
	f = null;
	onFail;
	constructor(room, id, onFail) {
		this.room = room;
		this.id = id;
		this.slots = new Slots(room.net, id);
		this.onFail = onFail;
	}
	get me() {
		return this.room.net.slot;
	}
	get them() {
		return this.room.net.other;
	}
	bind(f) {
		this.f = f;
		f.co = this;
		f.hud.who = (u) => this.mine(u) ? "" : this.room.mateName;
	}
	close() {
		this.dead = true;
		this.slots.close();
	}
	/** The next free slots. Both phones count the same way. */
	take(k) {
		const n = this.n;
		this.n += k;
		return n;
	}
	/** Two robots each: Mags drives JACK and KETTLE, Teo drives PATCH and DOLLY. */
	owner(u) {
		const mags = this.room.heroA === "mags" ? "a" : "b";
		return u === "jack" || u === "kettle" ? mags : mags === "a" ? "b" : "a";
	}
	mine(u) {
		return this.owner(u) === this.me;
	}
	quietSince = 0;
	gone(seat) {
		if (seat === "bot") return true;
		if (seat === this.me) return false;
		const p = this.room.net.track.last;
		if (!this.room.mateHere || p?.a !== this.id || p.m === "x") return true;
		if (p.m !== "p") {
			this.quietSince = 0;
			return false;
		}
		this.quietSince ||= performance.now();
		return performance.now() - this.quietSince > 15e3;
	}
	fail() {
		if (!this.dead) {
			this.dead = true;
			this.onFail();
		}
		throw E.quit;
	}
	check() {
		if (this.dead || this.f?.quit) throw E.quit;
	}
	/** What goes in a slot that somebody else fills. If they are gone, a bot fills it. */
	async wait(n, seat, auto, limit = 1e400) {
		let spent = 0;
		for (let last = performance.now();;) {
			this.check();
			const e = this.slots.peek(n);
			if (e) return e;
			const now = performance.now();
			if (!E.app.clock.paused) spent += now - last;
			last = now;
			if (auto && !E.app.clock.paused && (this.gone(seat) || spent > limit * 1e3)) {
				const r = await this.slots.put(n, auto());
				this.check();
				return r;
			}
			await new Promise((ok) => {
				const off = this.slots.onChange(() => {
					off();
					clearTimeout(t);
					ok();
				});
				const t = setTimeout(() => {
					off();
					ok();
				}, 250);
			});
		}
	}
	/** My own result. It counts here at once. If a bot already answered for me, this phone steps out of the fight. */
	put(n, v) {
		this.slots.put(n, v).then((r) => {
			if (!r.won && !this.dead && JSON.stringify(r.v) !== JSON.stringify(v)) this.fail();
		}).catch(() => {});
	}
	async squadTurn() {
		const { f } = this;
		const { alive, bot } = E.sim;
		f.snd.intensity = Math.max(1, f.level() - 1);
		for (;;) {
			f.check();
			this.check();
			if (f.s.over) return;
			const free = alive(f.s, "squad").filter((u) => !u.acted);
			if (!free.length) break;
			f.aim();
			const slot = this.take(1);
			const mine = free.filter((u) => this.mine(u.id));
			const other = free.find((u) => !this.mine(u.id));
			const h = hash(f.s);
			const theirs = this.wait(slot, this.them, other ? () => ({
				...bot(f.s, other.id),
				auto: 1
			}) : null, 45);
			theirs.catch(() => {});
			let got;
			if (mine.length) {
				if (!mine.some((u) => u.id === f.sel)) f.sel = mine[0].id;
				f.choosing = true;
				f.look();
				f.show();
				if (f.set.teach && !f.taught.has("pick")) f.hud.hint("Pick an attack. Tap an enemy to switch target.", "pick");
				const r = await Promise.race([new Promise((ok, no) => {
					f.choice = ok;
					f.choiceNo = no;
				}).then((c) => ({ c })), theirs.then((g) => ({ g }))]);
				f.choice = f.choiceNo = null;
				f.choosing = false;
				f.taught.add("pick");
				f.hud.hint(null);
				f.hud.menu(f.s, null);
				got = "c" in r ? await this.slots.put(slot, {
					...r.c,
					h
				}) : r.g;
			} else {
				f.sel = null;
				f.everyone("wide");
				f.show();
				f.hud.menu(f.s, null);
				f.hud.say(`${this.room.mateName} is choosing`);
				got = await theirs;
				f.hud.say(null);
			}
			this.check();
			const { v } = got;
			if (v.h && v.h !== h) {
				console.warn("fight differs", slot, v.h, h);
				if (this.me === "b") this.fail();
			}
			f.sel = v.unit;
			await f.perform({
				unit: v.unit,
				kind: v.kind,
				target: v.target,
				seat: v.auto ? "bot" : got.by
			}, false);
			f.sel = null;
		}
		f.show();
	}
	/** Grades of an attack somebody else makes: one entry per hit, then an end. */
	grade(n, seat, auto) {
		return this.wait(n, seat, auto).then((r) => r.v);
	}
	luck() {
		const e = roll();
		return e < .15 ? "perfect" : e < .85 ? "good" : "miss";
	}
	guess(k) {
		const e = roll();
		const r = e < .15 ? "parry" : e < .75 ? "dodge" : "hit";
		return r === "hit" ? r : k === "wave" ? "jump" : k === "grab" ? "dodge" : r;
	}
	/** Before an enemy strikes: whoever it is coming for starts, and a phone that only watches starts a moment later. */
	async ready(base, targets) {
		const seats = new Set(targets.filter((u) => E.sim.unit(this.f.s, u).hp > 0).map((u) => this.owner(u)));
		const at = (s) => base + (s === "a" ? 0 : 1);
		if (seats.has(this.me)) this.slots.put(at(this.me), 1).catch(() => {});
		if (!seats.has(this.them)) return;
		await this.wait(at(this.them), this.them, () => 1);
		if (!seats.has(this.me)) await this.f.clock.wait(.35);
	}
};
// src/shot.ts
/** Is there something solid between two points? Walls and big props count, but not the tile somebody stands on. */
function clear(g, top, a, b) {
	const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / .12);
	const end = g.of(b[0], b[2]);
	for (let i = 0; i <= n; i++) {
		const k = i / n;
		const p = g.of(a[0] + (b[0] - a[0]) * k, a[2] + (b[2] - a[2]) * k);
		if (p.c === end.c && p.r === end.r) return true;
		if (a[1] + (b[1] - a[1]) * k < top(p.c, p.r) + (i * .12 < .6 ? .45 : .12)) return false;
	}
	return true;
}
/** Finds a place for the camera from which everyone can be seen: first as asked, else from the other side, higher, or closer. */
function frameShot(g, top, who, look, want = {}) {
	const { yaw = .25, tilt = .434, far = 7.5 } = want;
	let best = null;
	let low = 1e400;
	for (const a of [
		yaw,
		-yaw,
		0,
		.5,
		-.5,
		.75,
		-.75,
		1,
		-1
	]) for (const e of [
		tilt,
		.55,
		.68,
		.82,
		.96,
		1.1
	]) for (const d of [
		far,
		far - 1.3,
		far + 1.2
	]) {
		const pos = [
			look[0] + Math.sin(a) * Math.cos(e) * d,
			look[1] + Math.sin(e) * d,
			look[2] + Math.cos(a) * Math.cos(e) * d
		];
		let hidden = 0;
		for (const q of who) for (const h of [q.h, q.h * .55]) if (!clear(g, top, pos, [
			q.x,
			q.y + h,
			q.z
		])) hidden++;
		let cost = hidden * 10 + Math.abs(e - tilt) * 2.2 + Math.abs(a - yaw) * .7 + Math.abs(d - far) * .25;
		for (const [i, p] of who.entries()) for (const q of who.slice(i + 1)) {
			if (!p.own || !q.own) continue;
			const w = (s) => Math.atan2(s.x - pos[0], pos[2] - s.z);
			cost += Math.max(0, .13 - Math.abs(w(p) - w(q))) * 14;
		}
		if (cost < low) {
			low = cost;
			best = {
				pos,
				look,
				hidden
			};
		}
	}
	return best;
}
// src/Saves.ts
var STAGES = [
	"yard",
	"drain",
	"gate",
	"door",
	"won",
	...PARTS.map((p) => p.id)
];
var fresh = (p = {}) => ({
	who: "mags",
	at: "yard",
	kits: 1,
	seen: [],
	done: false,
	started: false,
	...p
});
var ON = "eleventh.slot";
var read = (k) => {
	try {
		return JSON.parse(localStorage.getItem(k) ?? "null");
	} catch {
		return null;
	}
};
var write = (k, v) => {
	try {
		localStorage.setItem(k, JSON.stringify(v));
	} catch {}
};
/** The save slots on this phone. Each holds a place in the story and its own robots. Slot 1 is where games from before there were slots live. */
var Saves = class {
	n = 5;
	get on() {
		const k = Number(read(ON));
		return k >= 1 && k <= this.n ? Math.floor(k) : 1;
	}
	key(kind, n) {
		return `eleventh.${kind}${n > 1 ? `.${n}` : ""}`;
	}
	use(n) {
		write(ON, n);
	}
	load(n = this.on) {
		const s = read(this.key("story", n)) ?? {};
		return fresh({
			who: s.who === "teo" ? "teo" : "mags",
			at: STAGES.includes(s.at) ? s.at : "yard",
			kits: Math.max(1, Math.min(3, Number(s.kits) || 1)),
			seen: Array.isArray(s.seen) ? s.seen.filter((x) => typeof x === "string") : [],
			done: s.done === true,
			started: s.started === true,
			...typeof s.duo === "string" ? { duo: s.duo } : {},
			when: Number(s.when) || 0
		});
	}
	put(s, n = this.on) {
		write(this.key("story", n), {
			...s,
			when: Date.now()
		});
	}
	level(n) {
		return Math.max(1, Math.floor(Number(read(this.key("squad", n))?.lvl) || 1));
	}
	used(n) {
		const s = this.load(n);
		return s.started || s.done || this.level(n) > 1 || Number(read(this.key("squad", n))?.xp) > 0;
	}
	/** The first empty slot, or 0. */
	free() {
		return this.all().find((n) => !this.used(n)) ?? 0;
	}
	all() {
		return Array.from({ length: this.n }, (_, i) => i + 1);
	}
	/** The game to go on with: the slot in use, else the one played last. */
	latest() {
		if (this.load().started) return this.on;
		return this.all().filter((n) => this.load(n).started).sort((a, b) => this.load(b).when - this.load(a).when)[0] ?? 0;
	}
	clear(n) {
		write(this.key("story", n), fresh());
		write(this.key("squad", n), {});
	}
};
// src/Skyline.ts
/** The city over the fence. Its lights go out one block at a time. */
var Skyline = class {
	group = new Group();
	lamps = /* @__PURE__ */ new Map();
	towers = [];
	constructor(x, z) {
		this.group.position.set(x, 0, z);
		const spots = [
			[
				-31,
				6,
				19,
				-8
			],
			[
				-24.5,
				6,
				25,
				-12
			],
			[
				-18,
				5,
				15,
				-4
			],
			[
				-9.5,
				5,
				21,
				-11
			],
			[
				-3.5,
				6,
				28,
				-15
			],
			[
				3,
				5,
				17,
				-9
			],
			[
				21,
				6,
				22,
				-10
			],
			[
				27.5,
				5,
				17,
				-6
			],
			[
				33,
				6,
				26,
				-13
			]
		];
		const shell = new PropBuilder();
		spots.forEach(([px, w, h, pz], i) => {
			const id = `t${i}`;
			this.towers.push(id);
			const m = new MeshBasicMaterial({
				map: texture(towerCanvas(60 + i)),
				fog: false
			});
			const q = new Mesh(new PlaneGeometry(w, h), m);
			q.position.set(px, h / 2 - 1, pz);
			this.group.add(q);
			this.lamp(id, m, 2.1, 1);
			shell.add(rbox$2(w + .3, h + .4, 3, .05), "#0c1019", STEEL, {
				x: px,
				y: h / 2 - .9,
				z: pz - 1.7
			});
		});
		shell.add(rbox$2(13, 9, 4, .1), "#39424f", PAINT, {
			x: -13,
			y: 3.5,
			z: -2.4
		}).add(rbox$2(5, 13, 4, .1), "#434d5b", PAINT, {
			x: -13,
			y: 5.5,
			z: -2.2
		});
		for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) {
			if (c > 2 && c < 6) continue;
			this.window(`hospital`, "#ffe2ad", .85, .95, -18.2 + c * 1.3, 1.4 + r * 1.75, -.34);
		}
		for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) this.window("hospital", "#ffe2ad", .9, .9, -14.3 + c * 1.3, 1.6 + r * 1.75, -.14);
		this.window("hospital", "#ff3a3a", .8, 2.6, -13, 9.4, -.1);
		this.window("hospital", "#ff3a3a", 2.6, .8, -13, 9.4, -.09);
		const hs = sign$1({
			text: "SABLE POINT GENERAL",
			color: "#ff8f8f",
			w: 7,
			h: 1
		}, -13, 7.3, -.05);
		this.group.add(hs);
		this.lamp("hospital", hs.material, 1.5, 1);
		this.glowing("hospital", "#7a4a28", 16, -13, 5, .3);
		shell.add(rbox$2(17, 11, 5, .1), "#151a24", STEEL, {
			x: 12,
			y: 4.5,
			z: -3
		});
		for (let i = 0; i < 8; i++) shell.add(cyl$1(.5, .5, 1, 14), "#2a303b", STEEL, {
			x: 5 + i * 2,
			y: 10.4,
			z: -2
		}).add(ring$1(.5, .07, 14), "#3a4350", STEEL, {
			x: 5 + i * 2,
			y: 10.95,
			z: -2,
			rx: Math.PI / 2
		});
		for (let r = 0; r < 11; r++) for (let c = 0; c < 4; c++) this.window("hall", r % 3 === 1 ? "#8ff0ff" : "#dff6ff", 3.7, .16, 5.7 + c * 4.2, .9 + r * .8, -.44, 0);
		const es = sign$1({
			text: "ELEVEN",
			color: "#49e2ff",
			w: 6,
			h: 1.7
		}, 12, 12.1, -.3);
		this.group.add(es);
		this.lamp("hall", es.material, 2, 0);
		this.glowing("hall", "#1f6f86", 24, 12, 6, .3, 0);
		shell.add(rbox$2(90, 3, 1, .05), "#0a0d14", PAINT, {
			y: -1.4,
			z: .6
		});
		for (let i = 0; i < 9; i++) shell.add(cyl$1(.09, .12, 6, 8), "#1d232e", STEEL, {
			x: -32 + i * 8,
			y: 2.6,
			z: 3
		}).add(rbox$2(1.6, .1, .1, .02), "#1d232e", STEEL, {
			x: -32 + i * 8,
			y: 5.2,
			z: 3
		});
		shell.add(rbox$2(.05, .05, .05, .01), "#fff", glow(1), { y: -3 });
		const m = shell.build("#4a6fae", .35);
		m.material.fog = false;
		this.group.add(m);
	}
	window(id, color, w, h, x, y, z, on = 1) {
		let m = (this.lamps.get(`${id}:${color}`) ?? [])[0]?.m;
		if (!m) {
			m = new MeshBasicMaterial({
				color,
				fog: false
			});
			this.lamps.set(`${id}:${color}`, [{
				m,
				c: new Color(color).multiplyScalar(1.5),
				k: on,
				want: on
			}]);
		}
		const q = new Mesh(new PlaneGeometry(w, h), m);
		q.position.set(x, y, z);
		this.group.add(q);
	}
	glowing(id, color, size, x, y, z, on = 1) {
		const h = halo(size, color, x, y, z);
		this.group.add(h);
		const l = {
			m: h.material,
			c: new Color(color),
			k: on,
			want: on
		};
		this.lamps.set(`${id}:halo${color}`, [l]);
	}
	lamp(id, m, k, on) {
		this.lamps.set(`${id}:map`, [{
			m,
			c: new Color(k, k, k),
			k: on,
			want: on
		}]);
	}
	/** `t3`, `hospital` or `hall`. */
	set(id, on, now = false) {
		for (const [k, list] of this.lamps) if (k.startsWith(`${id}:`)) for (const l of list) {
			l.want = on ? 1 : 0;
			if (now) l.k = l.want;
		}
	}
	update(t, dt) {
		for (const list of this.lamps.values()) for (const l of list) {
			l.k += Math.sign(l.want - l.k) * Math.min(Math.abs(l.want - l.k), dt * 5);
			const busy = l.k !== l.want ? Math.sin(t * 70) > 0 ? 1 : .35 : 1;
			l.m.color.copy(l.c).multiplyScalar(.025 + .975 * l.k * busy);
		}
	}
	dispose() {
		this.group.traverse((o) => {
			if (!(o instanceof Mesh)) return;
			o.geometry.dispose();
			o.material.dispose();
		});
		this.group.removeFromParent();
	}
};
// src/Story.ts
var WHERE = {
	yard: "The pump yard",
	drain: "The storm drain",
	gate: "The sluice room",
	door: "The last door",
	won: "The hand switch",
	...Object.fromEntries([...PARTS, ...DRAFTS].map((p) => [p.id, p.where]))
};
/** What a player has when they get to each part, for level select. */
var TRY = {
	yard: {
		lvl: 1,
		xp: 0,
		kits: 1,
		text: "Walking, talking and the blackout"
	},
	drain: {
		lvl: 1,
		xp: 0,
		kits: 2,
		text: "Two-person gate, then one Repo Hound"
	},
	gate: {
		lvl: 1,
		xp: 55,
		kits: 3,
		text: "Water puzzle, then two Repo Hounds"
	},
	door: {
		lvl: 2,
		xp: 60,
		kits: 3,
		text: "The fight with BOLTZ"
	},
	won: {
		lvl: 3,
		xp: 30,
		kits: 3,
		text: "The hand switch and the ending"
	},
	...Object.fromEntries([...PARTS, ...DRAFTS].map((p) => [p.id, p.try]))
};
var CHAPTERS = [
	"Prologue: Lights Out",
	"Chapter 1: Brownout",
	"Chapter 2: Thaw",
	"Chapter 3: Commons"
];
/** How high props stand, so the camera only climbs over the ones that hide somebody. */
var TOP = {
	"": .6,
	desk: .8,
	table: .8,
	chair: .8,
	bed: .7,
	cone: .4,
	bollard: .7,
	fire: .9,
	plant: 1,
	net: .8,
	lamp: .4,
	crate: 1.4,
	barrel: 1,
	ice: 1.2,
	monitor: 1.1,
	console: 1.4,
	bench: .7,
	hatch: .5,
	exit: .3,
	wreck: 1,
	container: 2.6,
	van: 2.4,
	tree: .9,
	fruit: .9,
	hedge: .9,
	picket: .9,
	post: .4,
	seat: .7,
	tub: .9,
	letterbox: 1.1,
	fountain: 1.9,
	swings: .6,
	way: .4,
	car: 1.5,
	shut: 2.6,
	shelf: 2.2,
	rack: 2.2,
	transformer: 2.4,
	crane: 2.6
};
var chapterOf = (at) => partOf(at)?.chapter ?? 0;
var FIGHTS = {
	first: {
		id: "first",
		name: "Repo Hound",
		blurb: "",
		foes: ["hound"],
		level: 1,
		bpm: 118,
		music: "drip",
		place: "drain"
	},
	pair: {
		id: "pair",
		name: "Two Repo Hounds",
		blurb: "",
		foes: ["hound", "hound"],
		level: 1,
		bpm: 118,
		music: "drip",
		place: "drain"
	},
	boltz: {
		id: "boltz",
		name: "BOLTZ",
		blurb: "",
		foes: ["boltz"],
		level: 1,
		bpm: 112,
		music: "lecture",
		place: "drain"
	}
};
var same = (a, b) => a.c === b.c && a.r === b.r;
/** The prologue: two people, a pump yard and a storm drain. */
var Story = class {
	on = false;
	root = $("div", "tale-ui");
	goalBox = $("div", "goal hide");
	nudge = $("div", "nudge hide");
	stick = $("div", "stick rest hide", $("i"));
	useKey;
	sendKey;
	pauseKey;
	chat = $("div", "chat hide");
	dark = $("div", "dark");
	faces = /* @__PURE__ */ new Map();
	area = null;
	sky = null;
	me;
	pal;
	extras = [];
	boltz = null;
	lever = null;
	marks = [];
	spots = [];
	near = null;
	/** True while a scene runs, so your thumbs do nothing. */
	busy = true;
	free = false;
	watch = null;
	thumb = null;
	keys = /* @__PURE__ */ new Set();
	grab = null;
	slide = [];
	trail = [];
	sent = null;
	stuck = 0;
	latched = false;
	last = 0;
	stepsMe = 0;
	timers = [];
	noes = /* @__PURE__ */ new Set();
	next = null;
	rain = null;
	idle = 0;
	tip = "";
	room;
	/** What happens in the story, in order. Alone it is a list on this phone, with a friend it is shared. */
	log = new LocalLog();
	/** Playing in a room with a friend, present or not. */
	shared = false;
	run = 0;
	/** Counts the shared lines and the fights, the same on both phones. */
	line = 0;
	bout = 0;
	fightId = "";
	out = false;
	solo = false;
	trip = null;
	poke = null;
	constructor(room) {
		this.room = room;
		room.where = () => this.mine();
		room.onAck = () => this.poke?.();
		room.enter = () => this.open("duo");
		room.gone = () => {
			if (this.on) E.app.menu();
		};
		window.addEventListener("pointerdown", (e) => this.down(e));
		window.addEventListener("pointermove", (e) => this.move(e));
		for (const n of ["pointerup", "pointercancel"]) window.addEventListener(n, (e) => {
			if (this.thumb?.id === e.pointerId) this.lift();
		});
		window.addEventListener("keydown", (e) => {
			if (!this.live() || e.repeat) return;
			this.keys.add(e.code);
			if (this.next && [
				"Space",
				"Enter",
				"KeyE"
			].includes(e.code)) {
				e.preventDefault();
				this.next();
			} else if (["KeyE", "Space"].includes(e.code)) {
				e.preventDefault();
				this.use();
			} else if (e.code === "KeyQ") this.send();
		});
		window.addEventListener("keyup", (e) => this.keys.delete(e.code));
		window.addEventListener("blur", () => {
			this.keys.clear();
			this.lift();
		});
	}
	saves = new Saves();
	save = this.saves.load();
	/** Continue and New game. */
	cards(go) {
		const { saves } = this;
		const n = saves.latest();
		const s = saves.load(n || void 0);
		const start = btn(`fight new${n ? "" : " tale"}`, () => {
			if (!this.begin()) go.saves();
		}, $("div", "", $("b", "", "New game"), $("span", "", n ? "In a save slot of its own" : "Prologue: Lights Out. The night it started")));
		const load = btn("fight load", go.saves, $("div", "", $("b", "", "Saved games"), $("span", "", `${saves.all().filter((k) => saves.used(k)).length} of ${saves.n} slots used`)));
		return n ? [btn("fight tale go", () => this.resume(n), $("div", "", $("b", "", "Continue"), $("span", "", `Save ${n}. ${CHAPTERS[chapterOf(s.at)].split(":")[0]}: ${this.title1(s)}`))), $("div", "duo", start, load)] : [start, load];
	}
	title1(s) {
		return `${WHERE[s.at]}, as ${s.who === "mags" ? "Mags" : "Teo"}`;
	}
	pickSlot(n) {
		this.saves.use(n);
		E.lend(0);
		this.save = this.saves.load(n);
	}
	resume(n) {
		this.pickSlot(n);
		if (this.save.duo) {
			delete this.save.duo;
			this.saves.put(this.save);
		}
		this.open("go");
	}
	/** A new game in an empty slot. False when there is none. */
	begin(n = this.saves.free()) {
		if (!n) return false;
		this.saves.clear(n);
		this.pickSlot(n);
		this.open("new");
		return true;
	}
	/** The page with all save slots. */
	slots(draw) {
		const { saves } = this;
		return saves.all().map((n) => {
			if (!saves.used(n)) return btn("fight slot empty", () => void this.begin(n), $("em", "", String(n)), $("div", "", $("b", "", "Empty"), $("span", "", "Start a new game here")));
			const s = saves.load(n);
			const when = s.when ? new Date(s.when).toLocaleString([], {
				month: "short",
				day: "numeric",
				hour: "numeric",
				minute: "2-digit"
			}) : "";
			return $("div", "duo", btn("fight slot", () => {
				if (s.started) return this.resume(n);
				const again = () => {
					this.pickSlot(n);
					this.keep({
						...fresh(),
						done: s.done
					});
					this.open("new");
				};
				if (!s.done) return again();
				const p = this.panel($("h2", "", `Save ${n}: finished`), $("p", "", "You have played everything that is built so far. You can start again with these robots."), $("div", "row", btn("main", () => {
					p.remove();
					again();
				}, "Play it again"), btn("", () => p.remove(), "Close")));
			}, $("em", "", String(n)), $("div", "", $("b", "", s.started ? WHERE[s.at] : s.done ? "Finished so far" : "Not started yet"), $("span", "", `${s.started ? `${s.who === "mags" ? "Mags" : "Teo"}. ` : ""}Robots level ${saves.level(n)}${when ? `. ${when}` : ""}`))), btn("fight del", () => {
				const p = this.panel($("h2", "", `Delete save ${n}?`), $("p", "", "The place in the story and the robots in this slot are gone for good."), $("div", "row", btn("", () => {
					p.remove();
					saves.clear(n);
					if (n === saves.on) this.pickSlot(n);
					draw();
				}, "Delete it"), btn("main", () => p.remove(), "Keep it")));
			}, "Delete"));
		});
	}
	/** Level select: every part of the story that is built, with a borrowed squad. Nothing here touches the save. */
	levels() {
		const all = [...STAGES, ...DRAFTS.map((p) => p.id)];
		return all.flatMap((at, i) => [...i === 0 || chapterOf(all[i - 1]) !== chapterOf(at) ? [$("h3", "chap", `${CHAPTERS[chapterOf(at)]}${STAGES.includes(at) ? "" : " (being built)"}`)] : [], btn("fight level", () => this.open("try", at), $("em", "", String(i + 1)), $("div", "", $("b", "", WHERE[at]), $("span", "", TRY[at].text)), $("small", "", `Squad level ${TRY[at].lvl}`))]);
	}
	/** Who you play in level select. */
	tryAs = "mags";
	trying = false;
	where(at = this.save.at) {
		return WHERE[at] ?? WHERE.yard;
	}
	get fresh() {
		return !this.save.started || this.save.at === "yard";
	}
	/** With a friend, from the beginning: your own game stays in its slot. */
	forget() {
		this.save = fresh({ who: this.save.who });
	}
	help() {
		return (this.shared ? "Your friend keeps playing while you are paused. Hold the green button to talk. A text box moves on when you have both tapped. " : "") + "Left thumb: walk. The round button on the right: look, talk, pull, grab. The blue button sends your partner to hold a plate, or calls them back. The game is saved each time you reach a new room.";
	}
	keep(p = {}) {
		Object.assign(this.save, p);
		if (this.trying || this.noSlot) return;
		this.saves.put(this.save);
	}
	noSlot = false;
	/** In level select: is this game not in a slot yet? */
	get loose() {
		return this.on && this.trying && STAGES.includes(this.save.at);
	}
	/** Level select turns into a real game, in an empty slot. Gives back the slot, or 0 when all are full. */
	keepTry() {
		const n = this.saves.free();
		if (!n || !this.trying) return 0;
		this.saves.use(n);
		this.trying = false;
		E.keepSquad();
		this.keep();
		return n;
	}
	/** What the Unstuck button offers. */
	rescue() {
		const back = [this.human ? "Put me next to my friend" : "Put me back at the start", () => this.putBack()];
		const walk = this.free && !this.busy && !this.fightId && this.area?.group.visible;
		if (this.shared) return {
			text: walk ? "This moves you out of whatever you are stuck in. If that is not enough, go to the main menu, then Two players and Go back in. You come back in where the game is now." : "Go to the main menu, then Two players and Go back in. You come back in where the game is now, and nothing is lost.",
			ways: walk ? [back] : []
		};
		return {
			text: `${walk ? "Go back to where you came in, with everything as it is now. Or" : "You can"} start this part again: ${WHERE[this.save.at]}. Doors, boxes and water are reset.`,
			ways: [...walk ? [back] : [], ["Start this part again", () => this.redo()]]
		};
	}
	putBack() {
		this.letGo();
		this.lift();
		this.slide = [];
		if (this.human) return this.beside(this.pal);
		this.come();
		const g = this.area.grid;
		const home = this.tale ? g.cell("S") : null;
		const [c, r] = home ? [home.c, home.r] : {
			yard: [7, 7],
			drain: [6, 22],
			gate: [6, 13],
			door: [8, 5],
			won: [8, 5]
		}[this.save.at] ?? [1, 1];
		const at = [
			[0, 0],
			[0, 1],
			[0, -1],
			[1, 0],
			[-1, 0]
		].map(([a, d]) => ({
			c: c + a,
			r: r + d
		})).find((p) => g.passable(p.c, p.r)) ?? {
			c,
			r
		};
		this.put(this.me, at.c, at.r, Math.PI);
		this.beside();
		this.follow(true);
	}
	/** Starts the current part again from its checkpoint, whatever state things are in. */
	redo() {
		const all = [...this.noes];
		this.noes.clear();
		this.timers = [];
		this.next = null;
		this.poke = null;
		for (const no of all) no(E.quit);
		E.app.out();
		this.log.close();
		this.log = new LocalLog();
		this.fightId = "";
		this.solo = false;
		this.root.querySelectorAll(".title-card").forEach((q) => q.remove());
		this.chat.classList.add("hide");
		this.dark.classList.add("on");
		E.app.ui.append(this.root);
		setTimeout(() => {
			if (this.on) this.acts().catch((e) => {
				if (e !== E.quit) throw e;
			});
		}, 60);
	}
	open(how, at = "yard") {
		const { app } = E;
		const shared = how === "duo";
		this.shared = shared;
		this.trying = how === "try";
		if (this.trying) {
			this.save = fresh({
				who: this.tryAs,
				at,
				kits: TRY[at].kits,
				started: true
			});
			E.lend(TRY[at].lvl, TRY[at].xp);
		}
		app.begin();
		app.stage.renderer.debug.checkShaderErrors = false;
		this.on = true;
		this.root = $("div", "tale-ui");
		this.root.querySelector(".aside")?.remove();
		this.chat.classList.add("hide");
		this.pauseKey = btn("pause hide", () => app.pause(), "II");
		this.pauseKey.setAttribute("aria-label", "Pause");
		const key = (cls, f) => {
			const b = btn(cls, () => {});
			b.addEventListener("pointerdown", (e) => {
				e.preventDefault();
				e.stopPropagation();
				b.classList.add("down");
				setTimeout(() => b.classList.remove("down"), 120);
				if (this.live()) f();
			});
			return b;
		};
		this.useKey = key("use idle hide", () => this.use());
		this.sendKey = key("send hide", () => this.send());
		this.root.append(this.goalBox, this.nudge, this.stick, this.sendKey, this.useKey, this.pauseKey, this.chat, this.dark, this.savedBox);
		this.checkAt = Date.now();
		this.passed = false;
		this.chat.classList.add("hide");
		app.ui.append(this.root);
		this.makeFaces();
		this.rainOn();
		app.snd.play("drain");
		app.snd.intensity = 0;
		(shared ? this.together() : this.tell()).catch((e) => {
			if (e !== E.quit) throw e;
		});
	}
	/** The menu is taking over. */
	stop() {
		if (!this.on) return;
		this.on = false;
		this.log.close();
		this.coop?.close();
		this.coop = null;
		if (this.shared) this.room.leave();
		this.shared = false;
		if (this.trying) E.lend(0);
		this.trying = this.noSlot = false;
		this.save = this.saves.load();
		const all = [...this.noes];
		this.noes.clear();
		this.timers = [];
		this.next = null;
		this.clear();
		this.rain?.gain.setTargetAtTime(0, E.app.snd.ctx.currentTime, .2);
		for (const no of all) no(E.quit);
	}
	hold(f) {
		return new Promise((ok, no) => {
			this.noes.add(no);
			f((v) => {
				this.noes.delete(no);
				ok(v);
			});
		});
	}
	wait(s) {
		return this.log.fast ? Promise.resolve() : this.hold((ok) => this.timers.push({
			t: this.now + s,
			ok: () => ok()
		}));
	}
	get now() {
		return E.app.clock.now();
	}
	/** Pictures for the talk box, made the first time somebody is needed. */
	makeFaces(who = [
		"MAGS",
		"TEO",
		"INES",
		"SAL",
		"BOLTZ"
	]) {
		for (const w of who) {
			const c = CAST[w];
			if (!c?.rig || this.faces.has(w)) continue;
			const r = closeUp(c.rig);
			this.faces.set(w, portrait(r, c.far ?? 1.2));
			r.dispose();
		}
	}
	tale = null;
	plateIds = ["p", "q"];
	weather(v) {
		this.rain?.gain.setTargetAtTime(v, E.app.snd.ctx?.currentTime ?? 0, .5);
	}
	/** Builds the place a part of a chapter happens in. */
	stage(t) {
		const { def } = t;
		const town = def.theme === "town";
		const open = def.theme === "street" || def.theme === "dock" || town;
		place(town ? "town" : open ? "street" : "tunnel");
		this.clear();
		this.tale = t;
		this.plateIds = [];
		this.latched = this.pumped = false;
		this.makeFaces(Object.values(def.people ?? {}).map(([w]) => w));
		const d = DRESS[def.id];
		const skin = d ? SKINS[d.skin] : null;
		const area = this.area = new Area({ ...def.map }, open, def.theme, Object.fromEntries([...def.map.solid ?? ""].map((c) => {
			const q = def.props?.[c];
			return [c, def.people?.[c] ? 1.6 : TOP[typeof q === "string" ? q : q?.[0] ?? ""] ?? 1.9];
		})), skin);
		if (skin) mood(skin);
		if (def.light) mood(def.light);
		area.painting = d?.paint ?? null;
		this.me = new Walker(this.save.who === "mags" ? mags() : teo());
		this.pal = new Walker(this.save.who === "mags" ? teo() : mags());
		if (town) area.group.add(horizon(area.grid.w, area.grid.h, !!def.light));
		else if (open && !def.bare) {
			this.sky = new Skyline(area.grid.w, -26);
			area.group.add(this.sky.group);
		}
		E.app.stage.scene.add(area.group, this.me.rig.root, this.pal.rig.root);
		t.dress();
		area.finish();
		area.settle();
		this.pointers();
	}
	/** With a friend: finds the game that is going on in the room, or starts one. */
	async together() {
		const { room } = this;
		const net = room.net;
		this.dark.classList.add("on");
		const goOn = !room.active && this.save.started;
		this.noSlot = true;
		if (!room.active) await this.hold((ok) => {
			net.mark(`run_${room.run + 1}`, `${net.slot === "a" ? room.hero : room.hero === "mags" ? "teo" : "mags"}|${this.save.started ? this.save.at : "yard"}|${this.save.kits}`).then(() => {
				const f = () => {
					room.active ? ok() : setTimeout(f, 50);
				};
				f();
			}, () => room.gone());
		});
		const run = room.active;
		this.run = run.n;
		room.heroA = run.a;
		const at = run.at in WHERE ? run.at : "yard";
		const duo = `${net.code.slice(0, 8)}.${run.n}`;
		if (net.slot === "a") {
			const n = goOn ? this.saves.on : this.saves.all().find((k) => this.saves.load(k).duo === duo) ?? this.saves.free();
			if (n) {
				if (!this.saves.used(n)) this.saves.clear(n);
				this.pickSlot(n);
				this.noSlot = false;
			} else room.toast("All save slots are full, so this game is only kept in the shared room.", 7);
		}
		const seen = goOn && net.slot === "a" ? this.save.seen : [];
		this.save = fresh({
			seen,
			done: this.save.done,
			started: true,
			who: net.slot === "a" ? run.a : run.a === "mags" ? "teo" : "mags",
			at,
			kits: run.kits,
			duo
		});
		const has = await this.hold((ok) => {
			Promise.all(STAGES.map(async (k) => (await net.fb.get(net.room(`fight/t${run.n}${k}/start`))).exists() ? k : null)).then((l) => ok(l.filter((k) => !!k)), () => room.gone());
		});
		await this.advance(has.length ? has[has.length - 1] : at, true);
		await this.acts();
	}
	/** On to the next part of the story, with a new list. */
	/** When the story last saved your place, or when you came back to it. */
	checkAt = 0;
	passed = false;
	savedBox = $("div", "saved hide", $("i"), $("div", "", $("b", "", "Checkpoint saved"), $("span")));
	/** A small word in the corner and two soft notes, low and slow so nobody takes them for a parry. */
	checkpoint(where) {
		this.checkAt = Date.now();
		this.passed = true;
		if (this.trying || this.noSlot) return;
		const box = this.savedBox;
		box.querySelector("span").textContent = where;
		box.classList.remove("hide");
		box.getAnimations().forEach((a) => a.cancel());
		box.animate([
			{
				opacity: 0,
				transform: "translateX(24px)"
			},
			{
				opacity: 1,
				transform: "none",
				offset: .09
			},
			{
				opacity: 1,
				transform: "none",
				offset: .86
			},
			{
				opacity: 0,
				transform: "none"
			}
		], {
			duration: 3400,
			easing: "ease-out"
		}).finished.then(() => box.classList.add("hide"), () => {});
		const { snd } = E.app;
		if (snd.ok()) for (const [f, at, v] of [
			[
				392,
				0,
				.12
			],
			[
				523.25,
				.16,
				.13
			],
			[
				784,
				.16,
				.035
			]
		]) snd.tone(snd.sfx, f, snd.ctx.currentTime + at, .75, v, "sine");
	}
	/** The main menu button asks first. */
	leaving(go) {
		const min = Math.floor((Date.now() - this.checkAt) / 6e4);
		const ago = min < 1 ? "less than a minute ago" : min === 1 ? "1 minute ago" : `${min} minutes ago`;
		const text = this.trying ? "Level select doesn't save anything, so you would start this part over." : this.shared ? `Your last checkpoint was ${ago}. The shared game is kept. To come back, open Two players and choose Go back in.` : this.passed ? `Your last checkpoint was ${ago}: ${WHERE[this.save.at]}. You'll start again from there.` : `You haven't passed a checkpoint since you started playing ${ago}. You'll start again from ${WHERE[this.save.at].replace(/^The/, "the")}.`;
		const p = this.panel($("h2", "", "Are you sure?"), $("p", "", text), $("div", "row", btn("main", () => p.remove(), "Keep playing"), btn("", () => {
			p.remove();
			go();
		}, "Main menu")));
	}
	async advance(at, first = false) {
		if (!first) this.checkpoint(WHERE[at]);
		if (!this.shared) return void this.keep({ at });
		if (!first) this.keep({ at });
		this.log.close();
		const log = new RoomLog(this.room.net, `t${this.run}${at}`);
		if (first && this.room.net.slot === "b") for (let i = 0; i < 16 && !await this.hold((ok) => {
			this.room.net.fb.get(this.room.net.room(`fight/${log.id}/start`)).then((s) => ok(s.exists()), () => ok(false));
		}); i++) await this.hold((ok) => {
			setTimeout(() => ok(), 500);
		});
		const s = await this.hold((ok) => {
			log.begin(() => ({
				kits: this.save.kits,
				seen: this.save.seen
			})).then(ok, () => this.room.gone());
		});
		this.log = log;
		this.line = this.bout = 0;
		this.keep({
			at,
			kits: Math.max(1, Math.min(3, Number(s.kits) || 1)),
			seen: Array.isArray(s.seen) ? s.seen.map(String) : []
		});
	}
	async tell() {
		this.log = new LocalLog();
		if (!this.save.started) {
			const who = await this.pick();
			this.keep({
				...fresh(),
				done: this.save.done,
				who,
				started: true
			});
		}
		await this.acts();
	}
	async acts() {
		if (!partOf(this.save.at)) {
			if (this.save.at === "yard") await this.yard();
			await this.drain();
			if (!await this.ending()) return;
		}
		const draft = DRAFTS.find((p) => p.id === this.save.at);
		if (draft) {
			await draft.play(new Tale(this, draft));
			E.app.menu();
			return;
		}
		for (let i = PARTS.findIndex((p) => p.id === this.save.at); i >= 0 && i < PARTS.length; i++) {
			const p = PARTS[i];
			if (i === 0 || PARTS[i - 1].chapter !== p.chapter) {
				this.dark.classList.add("on");
				if (!this.has0(`title${p.chapter}`)) {
					await this.title(CHAPTERS[p.chapter].split(": ")[0], CHAPTERS[p.chapter].split(": ")[1], p.where);
					this.count(`title${p.chapter}`);
				}
			}
			await p.play(new Tale(this, p));
			this.dark.classList.add("on");
			const n = PARTS[i + 1];
			if (n) {
				await this.advance(n.id);
				continue;
			}
			this.keep({
				done: true,
				started: false
			});
			await this.title("", "The Eleventh Model", "This is as far as it is built. The story goes on from here.");
			E.app.menu();
		}
	}
	has0(f) {
		return this.save.seen.includes(f);
	}
	panel(...kids) {
		const p = $("div", "panel", $("div", "box", ...kids));
		E.app.ui.append(p);
		return p;
	}
	ask(head, text, keys) {
		return this.hold((ok) => {
			const p = this.panel($("h2", "", head), $("p", "", text), $("div", "row", ...keys.map((k, i) => btn(i ? "" : "main", () => {
				p.remove();
				ok(i);
			}, k))));
		});
	}
	pick() {
		return this.hold((ok) => {
			const one = (w, name, text) => {
				const im = $("img");
				im.src = this.faces.get(w.toUpperCase());
				im.alt = "";
				return btn("", () => {
					p.remove();
					ok(w);
				}, im, $("div", "", $("b", "", name), $("span", "", text)));
			};
			const p = this.panel($("h2", "", "Who are you tonight?"), $("div", "pickers", one("mags", "Mags Dufresne", "Power line worker. Trained her own replacement."), one("teo", "Teo Baptista", "Fixes circuits at the night market. Talks when nervous.")), $("p", "", "You walk and talk as one of them. The other one follows you."), $("p", "fine", "This is satire and a work of fiction. Real public figures appear as fictional characters in an invented future. Their words and actions here are made up. None of them endorsed or took part in this game."));
		});
	}
	async yard() {
		this.dark.classList.add("on");
		place("street");
		this.build("yard");
		const mid = this.area.grid.at("P");
		const [one, two] = this.duo();
		this.put(one, 7, 7, Math.PI);
		this.put(two, 6, 7, Math.PI);
		this.look([
			mid.x + 7,
			5,
			mid.z + 13
		], [
			mid.x + 1,
			3.4,
			mid.z - 8
		], 42, .35, true);
		await this.title("Prologue", "Lights Out", "Sable Point, California. December 2029. 10:05 p.m.");
		this.dark.classList.remove("on");
		this.look([
			mid.x + 3,
			4.4,
			mid.z + 11
		], [
			mid.x + 1,
			1.4,
			mid.z
		], 38, .5);
		await this.wait(2.4);
		await this.talk(L.open);
		this.goal("Strip the dead pump with your partner");
		this.play();
		if (!this.log.fast) this.hint(matchMedia("(pointer:coarse)").matches ? "Drag your left thumb to walk" : "W A S D to walk, E to use, Q to send your partner");
		await this.roam("pump");
		this.scene();
		const px = mid.x + 1;
		const pz = mid.z + 1;
		await this.fade(() => {
			one.place(px - 1.05, 0, pz + 2.1, Math.PI);
			two.place(px + 1.05, 0, pz + 2.1, Math.PI);
			this.trail = [];
			this.me.push = this.pal.push = .9;
			this.look([
				px + 3.6,
				3,
				pz + 7.2
			], [
				px,
				1.1,
				pz + 1
			], 36, 3, true);
		});
		await this.talk(L.pump);
		this.me.push = this.pal.push = 0;
		E.app.snd.impact(this.now, .8, "jack");
		E.app.cam.shake(.3);
		await this.wait(.7);
		const sky = this.sky;
		const sx = sky.group.position.x;
		const sz = sky.group.position.z;
		this.look([
			sx - 1,
			5.2,
			sz + 34
		], [
			sx - 1,
			7.6,
			sz
		], 40, 1.6);
		this.me.heading = this.pal.heading = Math.PI;
		await this.wait(1.5);
		for (const [i, id] of [
			"t8",
			"t7",
			"t6",
			"t5",
			"t4",
			"t3",
			"t2",
			"t1",
			"t0"
		].entries()) {
			sky.set(id, false);
			E.app.snd.impact(this.now, .45);
			await this.wait(i < 3 ? .62 : .3);
		}
		await this.talk(L.dark1, false);
		this.look([
			sx - 9,
			4.6,
			sz + 21
		], [
			sx - 13,
			6,
			sz
		], 38, 1.6);
		await this.wait(1.4);
		sky.set("hospital", false);
		E.app.snd.boom();
		E.app.cam.shake(.4);
		await this.wait(.9);
		await this.talk(L.dark2, false);
		await this.talk(L.dark3, false);
		this.look([
			sx + 6,
			4.6,
			sz + 25
		], [
			sx + 11,
			6.8,
			sz
		], 38, 1.5);
		await this.wait(1.6);
		sky.set("hall", true);
		E.app.snd.rise(this.now + 1.2, this.now, 90, 260);
		E.app.snd.ui("status");
		await this.wait(1.3);
		await this.talk(L.dark4, false);
		this.me.face(px, pz + 6);
		this.pal.face(px, pz + 6);
		this.look([
			px + 2.4,
			2.9,
			pz + 8.6
		], [
			px,
			1.4,
			pz + 1.6
		], 36, 2);
		await this.wait(1);
		await this.talk(L.dark5, false);
		this.pumped = true;
		this.goal("Open the storm hatch");
		this.play();
		await this.roam("hatch");
		this.scene();
		E.app.snd.impact(this.now, 1, "jack");
		await this.advance("drain");
	}
	pumped = false;
	async drain() {
		this.dark.classList.add("on");
		await this.wait(.45);
		place("tunnel");
		this.build("drain");
		const { save } = this;
		const g = this.area.grid;
		const [one, two] = this.duo();
		if (save.at === "drain") {
			this.put(one, 6, 22, Math.PI);
			this.put(two, 6, 23, Math.PI);
		} else {
			Object.assign(g.block("B"), g.cell("p"));
			this.latched = true;
			g.opened.add("G");
			if (save.at === "gate") {
				this.put(one, 6, 13, Math.PI);
				this.put(two, 6, 14, Math.PI);
			} else {
				g.block("R").c = 8;
				this.put(one, 8, 5, Math.PI);
				this.put(two, 8, 6, Math.PI);
			}
			this.area.settle();
		}
		this.dark.classList.remove("on");
		if (!this.tale) E.app.snd.play("drain");
		E.app.snd.intensity = 0;
		this.follow(true);
		if (save.at === "drain") {
			await this.wait(.8);
			await this.talk(L.drain);
			this.goal("Get through the two-person gate");
			const by = await this.roam("latch", () => g.down.size === 2 && this.cell(this.me).r < 16);
			this.latched = true;
			g.opened.add("G");
			this.come();
			this.scene();
			E.app.snd.impact(this.now, .9, "jack");
			this.gather(by, true);
			await this.talk(L.gateDone);
			this.goal("Go on up the tunnel");
			this.gather(await this.roam("tunnel", () => this.cell(this.me).r <= 15));
			this.scene();
			await this.meet(["hound"], 6, 13);
			await this.talk(L.hound0);
			await this.fight("first", ...AFTER.first);
			await this.talk(L.hound1);
			await this.advance("gate");
		}
		if (save.at === "gate") {
			this.goal("Cross the channel");
			const by = await this.roam("pair", () => {
				const c = this.cell(this.me);
				return c.c === 8 && c.r <= 8;
			});
			this.scene();
			this.come();
			this.gather(by);
			await this.meet(["hound", "hound"], 8, 6);
			await this.talk(L.pair0);
			await this.fight("pair", ...AFTER.pair);
			await this.talk(L.pair1);
			await this.advance("door");
		}
		if (save.at === "door") {
			this.goal("Find the hand switch");
			const by = await this.roam("boltz");
			this.scene();
			this.gather(by);
			await this.fight("boltz", ...AFTER.boltz, L.boltz0);
			this.moveBoltz();
			await this.talk(L.boltz1);
			await this.advance("won");
		}
		this.moveBoltz();
		this.goal("Throw the hand switch together");
		await this.roam("switch");
		this.scene();
		const z = this.area.grid.at("Z");
		await this.fade(() => {
			one.place(z.x - .9, 0, z.z - 1.7, Math.PI);
			two.place(z.x + .9, 0, z.z - 1.7, Math.PI);
			this.trail = [];
			this.me.push = this.pal.push = 1;
			this.look([
				z.x + 2.6,
				3,
				z.z + 4.6
			], [
				z.x,
				1.4,
				z.z - 2
			], 36, 3, true);
		});
		await this.talk(L.switchHint, false);
		this.throwAt = this.now;
		await this.wait(.55);
		E.app.snd.boom();
		E.app.cam.shake(.8);
		E.app.fx.burst(new Vector3(z.x, 1.9, z.z - 2.4), "#9ff0ff", 60, 8, .12, .8);
		E.app.fx.flash(new Vector3(z.x, 1.9, z.z - 2.2), "#9ff0ff", 3);
		await this.wait(1.2);
	}
	throwAt = 1e9;
	/** True when the story goes straight on into Chapter 1. */
	async ending() {
		this.dark.classList.add("on");
		await this.wait(.5);
		place("street");
		this.build("yard");
		const sky = this.sky;
		for (const id of [...sky.towers, "hospital"]) sky.set(id, false, true);
		sky.set("hall", true, true);
		const sx = sky.group.position.x;
		const sz = sky.group.position.z;
		const [one, two] = this.duo();
		this.put(one, 13, 5, Math.PI);
		this.put(two, 12, 5, Math.PI);
		this.look([
			sx - 9,
			4.6,
			sz + 23
		], [
			sx - 12,
			6,
			sz
		], 38, 1.2, true);
		this.dark.classList.remove("on");
		await this.wait(1.2);
		sky.set("hospital", true);
		E.app.snd.ui("heal");
		await this.wait(1.4);
		await this.talk(L.lit.slice(0, 1), false);
		this.look([
			sx + 4,
			4.6,
			sz + 27
		], [
			sx + 10,
			6.8,
			sz
		], 38, 1.6);
		await this.wait(1);
		sky.set("hall", false);
		E.app.snd.boom();
		await this.wait(1);
		await this.talk(L.lit.slice(1), false);
		sky.set("hall", true);
		E.app.snd.ui("status");
		await this.wait(.8);
		await this.talk(L.eleven, false);
		this.dark.classList.add("on");
		await this.title("", "The Eleventh Model", "End of the prologue.");
		const seen = this.save.seen.length;
		if (this.shared) this.room.net.mark(`end_${this.run}`).catch(() => {});
		const next = PARTS[0];
		if (next && !this.trying) await this.advance(next.id);
		else this.keep({
			done: true,
			started: false,
			at: "yard"
		});
		if (!next || this.trying) this.checkpoint("Prologue finished");
		let go = false;
		await this.ask("The hospital has power", `You looked at ${Math.min(seen, 11)} of the 11 things to find along the way.`, next && !this.trying ? ["On to Chapter 1", "Back to the menu"] : ["Back to the menu"]).then((k) => go = k === 0 && !!next && !this.trying);
		if (go) return true;
		E.app.menu();
		return false;
	}
	/** Where I am, for the other phone. */
	mine() {
		const { me } = this;
		const paused = E.app.clock.paused;
		if (this.on && this.fightId) return {
			x: 0,
			z: 0,
			h: 0,
			m: this.out ? "x" : paused ? "p" : "f",
			a: this.fightId,
			t: 0
		};
		if (!this.on || !me || !this.log.id || this.log.fast) return {
			x: 0,
			z: 0,
			h: 0,
			m: "l",
			a: "",
			t: 0
		};
		return {
			x: me.pos.x,
			z: me.pos.z,
			h: me.heading,
			m: paused ? "p" : this.solo ? "r" : this.busy ? "s" : this.grab ? "g" : "f",
			a: this.log.id,
			t: 0
		};
	}
	/** A friend is walking the other person right now. */
	get human() {
		return this.shared && this.room.mateHere;
	}
	/** Mags first, so both phones put people in the same places. */
	duo() {
		return !this.shared || this.save.who === "mags" ? [this.me, this.pal] : [this.pal, this.me];
	}
	isMe(e) {
		return !this.shared || e.by === this.room.net.slot;
	}
	event() {
		return this.hold((ok) => {
			this.log.next().then(ok);
		});
	}
	/** You walk about until one of you sets off the next part. Gives back who did. */
	async roam(s, f) {
		this.trip = f ? {
			s,
			f
		} : null;
		this.play();
		for (;;) {
			const e = await this.event();
			if (e.k === "go" && e.s === s) {
				this.trip = null;
				return this.isMe(e) ? this.me : this.pal;
			}
			await this.happen(e);
		}
	}
	go(s) {
		this.log.send({
			k: "go",
			s
		});
	}
	async happen(e) {
		if (e.k === "read") return this.reads.get(e.id)?.(e);
		if (e.k === "push") return this.pushed(e);
		if (e.k === "water") return this.turnWater();
		if (e.k === "gate" && !this.area.grid.opened.has(e.id)) {
			this.area.grid.opened.add(e.id);
			this.count(`gate:${this.save.at}:${e.id}`);
			this.sent = null;
			E.app.snd.impact(this.now, .9, "jack");
			return;
		}
		if (e.k === "reset") {
			this.letGo();
			this.area.grid.resetBlock(e.b);
			this.nudgeOut();
			E.app.snd.impact(this.now, .6);
			this.flashHint(L.reset[0][1]);
		}
	}
	reads = /* @__PURE__ */ new Map();
	/** Something to read or somebody to talk to. If your friend is close enough to hear it, you both get it. */
	words(id, lines, then) {
		this.reads.set(id, async (e) => {
			const l = lines();
			const spot = this.spots.find((q) => q.id === id) ?? null;
			if (e.w || !this.shared) {
				this.about = spot;
				if (this.shared && !this.isMe(e) && spot) this.me.face(spot.x, spot.z);
				await this.talk(l);
			} else if (this.isMe(e) && !this.log.fast) {
				this.about = spot;
				await this.talk(l, true, true);
			}
			this.about = null;
			then?.();
		});
		return () => this.log.send({
			k: "read",
			id,
			w: this.human && this.me.pos.distanceTo(this.pal.pos) < (this.tale ? 3.3 : 8) ? 1 : 0
		});
	}
	about = null;
	/** Before a scene, the one who is far off comes along. */
	gather(lead, close = false) {
		if (close || this.me.pos.distanceTo(this.pal.pos) > 3.6) this.beside(lead);
	}
	scene() {
		this.busy = true;
		this.free = false;
		this.letGo();
		this.lift();
		this.hint("");
		this.show();
	}
	play() {
		this.busy = false;
		this.free = true;
		this.watch = null;
		this.idle = 0;
		this.show();
	}
	show() {
		const on = this.free && !this.busy;
		for (const e of [this.stick, this.useKey]) e.classList.toggle("hide", !on);
		this.pauseKey.classList.remove("hide");
		this.goalBox.classList.toggle("hide", !on || !this.goalBox.textContent);
		this.sendKey.classList.toggle("hide", !on || !this.canSend());
		this.nudge.classList.toggle("hide", !on || !this.tip);
	}
	goal(s) {
		this.goalBox.textContent = s;
	}
	hint(s) {
		this.tip = s;
		this.nudge.textContent = s;
		this.nudge.classList.toggle("hide", !s || this.busy);
	}
	look(pos, look, fov, speed, snap = false) {
		this.watch = {
			pos,
			look,
			fov,
			speed
		};
		const { cam } = E.app;
		cam.to(pos, look, fov, speed);
		if (snap) this.snap();
	}
	/** Looks at a spot from wherever everyone in `all` can be seen. */
	frameUp(all, look, speed, want = {}) {
		const a = this.area;
		const s = frameShot(a.grid, (c, r) => a.top(c, r), all, look, want);
		this.look(s.pos, s.look, 35, speed);
	}
	snap() {
		const { cam } = E.app;
		cam.pos.copy(cam.shot.pos);
		cam.look.copy(cam.shot.look);
		cam.fov = cam.shot.fov;
		cam.slide.x = cam.slide.y = cam.slide.back = 0;
	}
	async fade(f) {
		this.dark.classList.add("on");
		await this.wait(.5);
		f();
		this.dark.classList.remove("on");
		await this.wait(.4);
	}
	async title(small, big, text) {
		const t = $("div", "title-card", $("p", "", small), $("h2", "", big), $("p", "", text));
		this.root.append(t);
		t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700 });
		if (!this.log.fast) {
			await this.wait(.8);
			await this.tap();
		}
		t.remove();
	}
	tap() {
		return this.hold((ok) => {
			this.next = () => {
				this.next = null;
				ok();
			};
		});
	}
	async talk(lines, shot = true, solo = false) {
		const was = this.free;
		this.busy = true;
		this.solo = solo;
		this.letGo();
		this.lift();
		this.show();
		const at = this.about ?? this.near;
		const near = at && this.distTo(at) < 5.5 ? at : null;
		if (shot && this.area) {
			if (this.tale && !this.human && !solo && near && this.me.pos.distanceTo(this.pal.pos) < 9) {
				const g = this.area.grid;
				const c = this.cell(this.me);
				const p = this.cell(this.pal);
				if (p.r > c.r || same(p, c) || Math.abs(p.c - c.c) + Math.abs(p.r - c.r) > 2) {
					const to = [
						[1, 0],
						[-1, 0],
						[1, -1],
						[-1, -1],
						[0, 1]
					].map(([a, d]) => ({
						c: c.c + a,
						r: c.r + d
					})).filter((q) => g.passable(q.c, q.r) && Math.hypot(q.c * 2 - near.x, q.r * 2 - near.z) > 1.2).sort((a, b) => Math.hypot(a.c * 2 - this.pal.pos.x, a.r * 2 - this.pal.pos.z) - Math.hypot(b.c * 2 - this.pal.pos.x, b.r * 2 - this.pal.pos.z))[0];
					if (to) this.put(this.pal, to.c, to.r, this.pal.heading);
				}
			}
			const a = this.about && this.pal.pos.distanceTo(new Vector3(this.about.x, 0, this.about.z)) < this.distTo(this.about) ? this.pal.pos : this.me.pos;
			const b = a === this.me.pos ? this.pal.pos : this.me.pos;
			const o = near && lines.some(([w]) => w && ![
				"MAGS",
				"TEO",
				"INES",
				"ELEVEN"
			].includes(w)) ? near : a.distanceTo(b) < 5 ? b : a;
			const x = (a.x + o.x) / 2;
			const z = (a.z + o.z) / 2;
			const all = [this.me, ...solo ? [] : [this.pal]].filter((w) => Math.hypot(w.pos.x - x, w.pos.z - z) < 5).map((w) => ({
				x: w.pos.x,
				y: w.pos.y,
				z: w.pos.z,
				h: 1.5,
				own: true
			}));
			if (o === near && near) all.push({
				x: near.x,
				y: 0,
				z: near.z,
				h: 1.1,
				own: true
			});
			for (const r of this.beasts) all.push({
				x: r.root.position.x,
				y: 0,
				z: r.root.position.z,
				h: .8,
				own: true
			});
			this.frameUp(all, [
				x,
				a.y + .85,
				z
			], 4);
			const eye = this.watch.pos;
			const yaw = Math.atan2(eye[0] - x, eye[2] - z);
			for (const [w, q] of [[this.me, a === this.me.pos ? o : a], [this.pal, a === this.pal.pos ? o : a]]) if (!solo || w === this.me) w.heading = Math.atan2(Math.sign(q.x - w.pos.x || 1) * Math.min(1, Math.abs(q.x - w.pos.x)) * .9, .75) + yaw;
		}
		this.makeFaces([...new Set(lines.map(([w]) => w))]);
		for (const [who, text] of lines) {
			const m = solo || !this.shared ? -1 : this.line++;
			if (m >= 0 && await this.known(m)) continue;
			const face = this.faces.get(who);
			const im = $("img");
			if (face) {
				im.src = face;
				im.alt = "";
			}
			this.chat.style.setProperty("--c", CAST[who]?.tint ?? "#9fb0cc");
			this.chat.className = `chat${face ? "" : " plain"}`;
			this.chat.replaceChildren(...face ? [im] : [], $("div", "", ...who ? [$("b", "", CAST[who]?.name ?? who)] : [], text));
			this.whose(who)?.gesture(this.now);
			this.blip(who, text.length);
			await this.wait(.18);
			if (m >= 0) await this.both(m);
			else await this.tap();
			if (solo && this.log.ahead("go")) break;
		}
		this.chat.classList.add("hide");
		this.busy = !was;
		this.solo = false;
		if (was) this.watch = null;
		this.show();
	}
	/** Catching up: was this line already read before this phone came in? */
	async known(m) {
		while (this.log.fast) {
			const e = await this.event();
			if (e.k === "next" && e.m === m) return true;
		}
		return false;
	}
	/** A line you both read. It moves on when you have both tapped. If one is slow, the other can tap again. */
	async both(m) {
		const net = this.room.net;
		const id = `${this.log.id}:${m}`;
		let at = 0;
		let sent = false;
		const send = () => {
			if (!sent) {
				sent = true;
				this.log.send({
					k: "next",
					m
				});
			}
		};
		const label = (t) => {
			this.chat.classList.toggle("waiting", !!t);
			if (t && this.chat.dataset.wait !== t) this.chat.dataset.wait = t;
		};
		this.poke = () => {
			const here = this.human && !"xl".includes(net.track.last.m);
			const yes = here && net.acked === id;
			if (!at) return label(yes ? `${this.room.mateName} is ready` : "");
			if (!here || yes) send();
			else label(performance.now() - at > 5e3 ? "Tap again to go on" : `Waiting for ${this.room.mateName}`);
		};
		this.next = () => {
			if (!at) {
				at = performance.now();
				net.ack(id);
				E.app.snd.ui("move");
			} else if (performance.now() - at > 5e3) send();
			this.poke?.();
		};
		this.poke();
		for (;;) {
			const e = await this.event();
			if (e.k === "next" && e.m === m) break;
		}
		this.next = this.poke = null;
	}
	whose(w) {
		return w === (this.save.who === "mags" ? "MAGS" : "TEO") ? this.me : w === "MAGS" || w === "TEO" ? this.pal : this.tale?.people.get(w) ?? (w === "SAL" ? this.extras[0] ?? null : w === "BOLTZ" ? this.boltz : null);
	}
	blip(who, n) {
		const { snd } = E.app;
		const f = CAST[who]?.pitch;
		if (!f || !snd.ok()) return;
		for (let i = 0; i < Math.min(5, Math.ceil(n / 22)); i++) snd.tone(snd.sfx, f * (1 + i * 7 % 5 * .045), snd.ctx.currentTime + i * .075, .06, who === "ELEVEN" ? .07 : .1, who === "BOLTZ" ? "square" : "triangle", void 0, 1800);
	}
	/** Something with teeth stands in the way for a moment. */
	async meet(kinds, c, r) {
		const rigs = kinds.map((k, i) => {
			const rig = E.tables.robots[k]();
			rig.root.position.set(c * 2 + (kinds.length > 1 ? i ? .3 : -.3 : 0), 0, r * 2 - i * 2.1);
			rig.root.scale.setScalar(.9);
			this.area.group.add(rig.root);
			return rig;
		});
		this.beasts = rigs;
		E.app.snd.glint(this.now + .1, true);
		this.frameUp(rigs.map((q) => ({
			x: q.root.position.x,
			y: 0,
			z: q.root.position.z,
			h: .8,
			own: true
		})), [
			c * 2,
			.8,
			r * 2 - (kinds.length - 1)
		], 5, {
			yaw: .42,
			tilt: .3,
			far: 5.8 + kinds.length * .5
		});
		await this.wait(1.5);
	}
	beasts = [];
	/** A fight from a chapter. */
	async battle(def, who, text, before = []) {
		FIGHTS[def.id] = def;
		if (before.length) await this.talk(before);
		await this.fight(def.id, who, text);
		hideArenas();
		place(this.area.theme === "town" ? "town" : this.area.look.open ? "street" : "tunnel");
		this.scenery();
	}
	async fight(id, who, text, before = []) {
		if (before.length) {
			const b = this.boltz;
			b.sit = false;
			this.look([
				b.pos.x + 2.6,
				2.7,
				b.pos.z + 6.4
			], [
				b.pos.x,
				1.2,
				b.pos.z + .6
			], 36, 4);
			this.pal.face(b.pos.x, b.pos.z);
			this.me.face(b.pos.x, b.pos.z);
			await this.talk(before, false);
		}
		this.dark.classList.add("on");
		await this.wait(.45);
		for (const r of this.beasts) r.dispose();
		this.beasts = [];
		this.area.group.visible = false;
		for (const w of [
			this.me,
			this.pal,
			...this.extras,
			...this.boltz ? [this.boltz] : []
		]) w.rig.root.visible = false;
		this.rain?.gain.setTargetAtTime(.012, E.app.snd.ctx?.currentTime ?? 0, .2);
		if (this.shared) await this.duel(id, this.bout++, who, text);
		else await this.hold((ok) => E.app.fight(FIGHTS[id], {
			kits: this.save.kits,
			plain: this.trying,
			teach: id === "first",
			head: id === "boltz" ? "BOLTZ is satisfied" : `${FIGHTS[id].name}: beaten`,
			after: {
				who,
				text
			},
			done: () => ok()
		}));
		place("tunnel");
		this.area.group.visible = true;
		for (const w of [
			this.me,
			this.pal,
			...this.extras,
			...this.boltz ? [this.boltz] : []
		]) w.rig.root.visible = true;
		E.app.ui.append(this.root);
		this.dark.classList.remove("on");
		if (!this.tale) E.app.snd.play("drain");
		E.app.snd.intensity = 0;
		this.come();
		this.follow(true);
		await this.wait(.7);
	}
	coop = null;
	async duel(id, n, who, text) {
		for (let t = 0;;) {
			while (this.log.fast) {
				const e = await this.event();
				if (e.k === "won" && e.n === n) return;
				if (e.k === "retry" && e.n === n && e.t === t) t++;
			}
			if (await this.round(id, n, t, who, text)) break;
			t++;
		}
	}
	/** One try at a fight, on two phones. True when it is won, false when you go again. */
	async round(id, n, t, who, text) {
		const net = this.room.net;
		const fid = `${this.log.id}f${n}x${t}`;
		this.dark.classList.add("on");
		const late = await this.hold((ok) => {
			net.fb.get(net.room(`fight/${fid}/log/0000`)).then((s) => ok(s.exists()), () => ok(true));
		});
		this.fightId = fid;
		this.out = late;
		let panel = null;
		let over = false;
		const step = () => {
			this.out = true;
			E.app.out();
			let alone = 0;
			const p = $("p", "", "");
			panel = this.panel($("h2", "", "You dropped out for a moment"), p, $("div", "row", btn("", () => E.app.menu(), "Main menu")));
			const look = () => {
				if (!panel?.isConnected || over) return;
				const l = net.track.last;
				const there = this.human && l?.a === fid && l.m !== "x";
				p.textContent = there ? `${this.room.mateName} is finishing this fight. You come back in as soon as it ends.` : "Nobody is in this fight any more. It starts again in a moment.";
				if (there) alone = 0;
				else if (++alone === 16) this.log.send({
					k: "retry",
					n,
					t
				});
				setTimeout(look, 250);
			};
			look();
		};
		const co = this.coop = new Coop(this.room, fid, step);
		try {
			return await this.hold((ok) => {
				let won = false;
				let gone = false;
				const check = () => {
					if (won && (gone || this.out)) ok(true);
				};
				(async () => {
					for (;;) {
						const e = await this.event();
						if (e.k === "won" && e.n === n) {
							won = true;
							check();
							return;
						}
						if (e.k === "retry" && e.n === n && e.t === t) {
							if (!this.out) E.app.out();
							ok(false);
							return;
						}
					}
				})().catch(() => {});
				if (late) return step();
				E.app.fight(FIGHTS[id], {
					kits: this.save.kits,
					teach: id === "first",
					head: id === "boltz" ? "BOLTZ is satisfied" : `${FIGHTS[id].name}: beaten`,
					after: {
						who,
						text
					},
					begin: (f) => {
						co.bind(f);
						const run = f.run.bind(f);
						f.run = async () => {
							f.everyone();
							f.s = await co.slots.begin(() => f.s);
							f.everyone();
							for (let i = 0; i < 100 && this.human && net.track.last.a !== fid; i++) {
								f.hud.say(`Waiting for ${this.room.mateName}`);
								await f.clock.wait(.2);
								f.check();
							}
							f.hud.say(null);
							return run();
						};
					},
					over: (w) => {
						if (w) this.log.send({
							k: "won",
							n
						});
					},
					again: () => this.log.send({
						k: "retry",
						n,
						t
					}),
					done: () => {
						gone = true;
						check();
					}
				});
			});
		} finally {
			over = true;
			panel?.remove();
			co.close();
			this.coop = null;
			this.fightId = "";
			this.out = false;
		}
	}
	clear() {
		this.tale?.close();
		this.tale = null;
		this.plateIds = ["p", "q"];
		this.area?.dispose();
		this.sky?.dispose();
		for (const w of [
			this.me,
			this.pal,
			this.boltz,
			...this.extras
		]) w?.rig.dispose();
		for (const r of this.beasts) r.dispose();
		this.beasts = [];
		this.area = this.sky = this.boltz = this.lever = null;
		this.extras = [];
		this.marks = [];
		this.spots = [];
		this.near = this.grab = this.sent = null;
		this.trail = [];
		this.slide = [];
		this.trip = this.about = null;
		this.reads.clear();
		this.pushing = 0;
		this.me = this.pal = void 0;
		this.goalBox.textContent = "";
		this.watch = null;
		this.busy = true;
		this.free = false;
		this.lift();
	}
	build(kind) {
		this.clear();
		this.latched = this.pumped = false;
		this.throwAt = 1e9;
		const { scene } = E.app.stage;
		const area = this.area = new Area({
			...kind === "yard" ? YARD : DRAIN,
			more: DRESS[kind].more
		}, kind === "yard", kind === "yard" ? "street" : "tunnel", void 0, SKINS[DRESS[kind].skin]);
		mood(SKINS[DRESS[kind].skin]);
		area.painting = DRESS[kind].paint ?? null;
		const other = this.save.who === "mags" ? "teo" : "mags";
		this.me = new Walker(this.save.who === "mags" ? mags() : teo());
		this.pal = new Walker(other === "mags" ? mags() : teo());
		if (kind === "yard") this.dressYard(area);
		else this.dressDrain(area);
		for (const [name, c, r, o] of DRESS[kind].more ?? []) area.prop((b, q) => PROPS[name](b, q, c * 2, r * 2, {
			...o,
			c,
			r,
			first: true
		}));
		area.finish();
		area.settle();
		scene.add(area.group, this.me.rig.root, this.pal.rig.root);
		for (const w of this.extras) scene.add(w.rig.root);
		this.pointers();
	}
	pointers() {
		const { scene } = E.app.stage;
		const area = this.area;
		for (let i = 0; i < 2; i++) {
			const m = new PropBuilder().add(cyl$1(.015, .17, .24, 4, .004), i ? "#49e2ff" : "#ffc75a", glow(2.6), { rx: Math.PI }).add(cyl$1(.17, .015, .1, 4, .004), i ? "#49e2ff" : "#ffc75a", glow(2.6), {
				y: .17,
				rx: Math.PI
			}).build("#ffffff", .2);
			m.visible = false;
			scene.add(m);
			area.group.add(m);
			this.marks.push(m);
		}
	}
	spot(id, label, run, more = {}) {
		const p = this.area.grid.at(id);
		this.spots.push({
			id,
			...p,
			reach: 2.5,
			label,
			run,
			...more
		});
	}
	/** A thing to look at. It counts the first time. */
	read(id, name, label, first, later, more = {}, then) {
		const seen = () => this.save.seen.includes(name);
		this.spot(id, label, this.words(id, () => seen() && later ? later : first, () => {
			if (seen()) return;
			this.count(name);
			then?.();
		}), more);
	}
	kit() {
		this.keep({ kits: Math.min(3, this.save.kits + 1) });
		E.app.snd.ui("heal");
		this.flashHint(`Repair kits for the next fights: ${this.save.kits}`);
	}
	async flashHint(s) {
		this.hint(s);
		try {
			await this.wait(3.2);
		} catch {
			return;
		}
		if (this.tip === s) this.hint("");
	}
	dressYard(a) {
		const g = a.grid;
		const b = a.props;
		this.sky = new Skyline(15, -24);
		a.group.add(this.sky.group);
		const at = (id, f) => {
			const p = g.at(id);
			f(p.x, p.z);
		};
		at("V", (x, z) => {
			const X = x + 1;
			const Z = z + .9;
			b.add(rbox$2(4, 1.9, 2, .25), "#d8dde4", PAINT, {
				x: X,
				y: 1.45,
				z: Z
			}).add(rbox$2(1.2, 1.2, 1.9, .25), "#c4cad3", PAINT, {
				x: X + 2.3,
				y: 1.05,
				z: Z
			}).add(rbox$2(4.02, .28, 2.04, .05), "#e14a7d", PAINT, {
				x: X,
				y: 1.2,
				z: Z
			}).add(rbox$2(.06, .6, 1.5, .03), "#26333f", [
				.1,
				.3,
				0,
				0
			], {
				x: X + 2.72,
				y: 1.35,
				z: Z,
				rz: .2
			});
			for (const [dx, dz] of [
				[-1.3, .95],
				[1.9, .95],
				[-1.3, -.95],
				[1.9, -.95]
			]) b.add(ring$1(.34, .15, 18), "#16171b", RUBBER, {
				x: X + dx,
				y: .42,
				z: Z + dz
			});
			for (const dz of [-.6, .6]) b.add(rbox$2(.05, .16, .26, .03), "#fff3cf", glow(5), {
				x: X + 2.92,
				y: .85,
				z: Z + dz
			});
			b.add(rbox$2(.16, 1.6, .16, .03), "#b5521f", PAINT, {
				x: X - 1.7,
				y: 3,
				z: Z
			}).add(rbox$2(1.7, .14, .16, .03), "#b5521f", PAINT, {
				x: X - 2.3,
				y: 3.75,
				z: Z
			}).add(cable$1([
				[
					X - 3,
					3.7,
					Z
				],
				[
					X - 3,
					2.6,
					Z
				],
				[
					X - 3,
					1.7,
					Z
				]
			], .03), "#111", RUBBER).add(ring$1(.14, .04, 12), "#b5521f", PAINT, {
				x: X - 3,
				y: 1.55,
				z: Z
			});
		});
		at("P", (x, z) => {
			const X = x + 1;
			const Z = z + 1;
			b.add(rbox$2(3.7, .3, 3.5, .06), "#5a5d62", [
				.7,
				0,
				0,
				1
			], {
				x: X,
				y: .15,
				z: Z
			}).add(cyl$1(1.05, 1.15, 1.9, 26), "#3b5a3e", PAINT, {
				x: X,
				y: 1.2,
				z: Z
			}).add(cyl$1(.8, .95, .5, 26), "#8a6a22", PAINT, {
				x: X,
				y: 2.35,
				z: Z
			}).add(cyl$1(.34, .34, .7, 18), "#7d828c", STEEL, {
				x: X,
				y: 2.85,
				z: Z
			}).add(ring$1(.55, .06, 22), "#a83226", PAINT, {
				x: X,
				y: 3.1,
				z: Z,
				rx: Math.PI / 2
			}).add(cyl$1(.42, .42, 1.5, 18), "#5b6a5e", STEEL, {
				x: X - 1.3,
				y: .95,
				z: Z,
				rz: Math.PI / 2
			}).add(cyl$1(.42, .42, 1.5, 18), "#5b6a5e", STEEL, {
				x: X + 1.3,
				y: .95,
				z: Z,
				rz: Math.PI / 2
			}).add(ring$1(.46, .08, 18), "#3a4048", STEEL, {
				x: X - 1.9,
				y: .95,
				z: Z,
				ry: Math.PI / 2
			}).add(ring$1(.46, .08, 18), "#3a4048", STEEL, {
				x: X + 1.9,
				y: .95,
				z: Z,
				ry: Math.PI / 2
			}).add(rbox$2(.7, .5, .1, .03), "#22262c", STEEL, {
				x: X,
				y: 1.35,
				z: Z + 1.12
			}).add(rbox$2(.5, .3, .05, .02), "#3a0f0a", glow(.4), {
				x: X,
				y: 1.38,
				z: Z + 1.18
			}).add(rbox$2(.5, .3, .7, .06), "#a83226", PAINT, {
				x: X + 1.5,
				y: .47,
				z: Z + 1.35,
				ry: .4
			});
		});
		at("N", (x, z) => {
			for (const s of [-1, 1]) b.add(cyl$1(.06, .06, 2.4, 8), "#5b626e", STEEL, {
				x: x + s * .9,
				y: 1.2,
				z
			});
			b.add(rbox$2(2, 1.3, .12, .04), "#3a2c20", PAINT, {
				x,
				y: 1.6,
				z
			});
			for (let i = 0; i < 10; i++) b.add(rbox$2(.3, .38, .02, .005), [
				"#e8e2d0",
				"#d8d2c0",
				"#f0d890"
			][i % 3], [
				.9,
				0,
				.08,
				0
			], {
				x: x - .75 + i % 5 * .37,
				y: 1.36 + Math.floor(i / 5) * .48,
				z: z + .075,
				rz: i * 7 % 5 * .05 - .1
			});
			a.group.add(sign$1({
				text: "LIGHTS OUT 6 TO 9",
				sub: "THANK YOU FOR COMPUTING",
				color: "#ffd45a",
				w: 2.4,
				h: .66,
				box: true
			}, x, 2.7, z + .05, 1));
		});
		at("E", (x, z) => {
			b.add(rbox$2(1.5, 2.3, 1.1, .12), "#1d3b52", PAINT, {
				x,
				y: 1.17,
				z
			}).add(rbox$2(.95, 1.4, .06, .04), "#bfeaff", glow(1.3), {
				x: x - .17,
				y: 1.45,
				z: z + .55
			});
			for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) b.add(cyl$1(.07, .07, .24, 10, .02), [
				"#d6452e",
				"#e8e2d0",
				"#2c7f6a"
			][(r + c) % 3], PAINT, {
				x: x - .5 + c * .22,
				y: 1.02 + r * .42,
				z: z + .62
			});
			b.add(rbox$2(.8, .22, .08, .03), "#0a0d12", RUBBER, {
				x: x - .17,
				y: .42,
				z: z + .55
			}).add(rbox$2(.16, .24, .05, .02), "#49e2ff", glow(2.6), {
				x: x + .52,
				y: 1.5,
				z: z + .56
			});
			a.group.add(halo(4, "#1d5a72", x, 1.5, z + .8));
		});
		at("K", (x, z) => {
			const X = x + 1;
			b.add(rbox$2(3.7, 1.9, 1.9, .12), "#7a4a26", PAINT, {
				x: X - .1,
				y: 1.35,
				z
			}).add(rbox$2(1, 1.3, 1.8, .2), "#8d9199", PAINT, {
				x: X + 2.1 - .4,
				y: .95,
				z
			});
			for (const [dx, dz] of [
				[-1.2, .95],
				[1.4, .95],
				[-1.2, -.95],
				[1.4, -.95]
			]) b.add(ring$1(.3, .13, 16), "#16171b", RUBBER, {
				x: X + dx,
				y: .33,
				z: z + dz
			});
			a.group.add(sign$1({
				text: "ON ITS WAY",
				color: "#ffc75a",
				w: 2.4,
				h: .6
			}, X - .2, 1.6, z + .98, .7));
		});
		at("C", (x, z) => {
			b.add(rbox$2(1.1, 1.9, .8, .06), "#5b6a5e", PAINT, {
				x,
				y: .95,
				z
			}).add(cyl$1(.26, .26, .08, 22), "#e8e2d0", glow(.35), {
				x,
				y: 1.35,
				z: z + .42,
				rx: Math.PI / 2
			}).add(rbox$2(.04, .2, .02, .005), "#a83226", PAINT, {
				x,
				y: 1.4,
				z: z + .48,
				rz: .6
			}).add(cyl$1(.07, .07, 3, 8), "#5b626e", STEEL, {
				x,
				y: 3,
				z
			});
		});
		at("W", (x, z) => {
			b.add(cyl$1(.42, .36, .85, 18), "#6b3a26", STEEL, {
				x: x + 1.25,
				y: .43,
				z: z + .2
			}).add(cyl$1(.34, .34, .06, 16), "#ff7a2e", glow(3.2), {
				x: x + 1.25,
				y: .86,
				z: z + .2
			}).add(rbox$2(1, .36, .8, .06), "#6a4a2c", PAINT, {
				x,
				y: .2,
				z
			});
			a.group.add(halo(4.4, "#8a4214", x + 1.25, 1.1, z + .4));
			const sal$1 = new Walker(sal());
			sal$1.sit = true;
			sal$1.place(x, .1, z + .12, .35);
			this.extras.push(sal$1);
		});
		at("H", (x, z) => {
			b.add(cyl$1(.95, .95, .08, 30, .02), "#30343c", STEEL, {
				x,
				y: .05,
				z
			}).add(ring$1(.95, .07, 30), "#c79a1c", PAINT, {
				x,
				y: .07,
				z,
				rx: Math.PI / 2
			}).add(ring$1(.16, .035, 14), "#aab2bd", CHROME, {
				x,
				y: .16,
				z
			});
			for (let i = 0; i < 4; i++) b.add(rbox$2(1.3, .03, .07, .01), "#1b1e24", STEEL, {
				x,
				y: .1,
				z: z - .45 + i * .3
			});
		});
		const P = g.at("P");
		this.read("N", "board", "Read", L.board);
		this.read("V", "van", "Look", L.van, void 0, {
			x: g.at("V").x + 1,
			z: g.at("V").z + 1,
			reach: 3.7,
			top: 3.2
		});
		this.read("E", "vend", "Look", L.vend, L.vendAgain, {}, () => this.kit());
		this.read("K", "truck", "Look", L.truck, void 0, {
			x: g.at("K").x + 1,
			reach: 3.2
		});
		this.read("W", "sal", "Talk", L.sal, L.salAgain, { top: 2 });
		this.read("C", "meter", "Look", L.meter);
		const later = this.words("H", () => L.hatchLater);
		this.spot("P", "Strip it", () => this.go("pump"), {
			x: P.x + 1,
			z: P.z + 1,
			reach: 3.7,
			top: 3.7,
			when: () => !this.pumped,
			goal: () => !this.pumped
		});
		this.spot("H", "Open", () => this.pumped ? this.go("hatch") : later(), {
			reach: 2.5,
			top: 1,
			goal: () => this.pumped
		});
	}
	dressDrain(a) {
		const g = a.grid;
		const b = a.props;
		a.addBlock("B", false);
		a.addBlock("R", true);
		a.addGate("G");
		a.addPlate("p");
		a.addPlate("q");
		for (const id of ["X", "x"]) {
			const p = g.at(id);
			b.add(rbox$2(.6, 1.2, .4, .05), "#5b6a5e", PAINT, {
				x: p.x,
				y: .6,
				z: p.z
			}).add(cyl$1(.02, .02, .5, 6), "#aab2bd", CHROME, {
				x: p.x + .4,
				y: .95,
				z: p.z
			}).add(ring$1(.1, .03, 12), "#d6452e", PAINT, {
				x: p.x + .4,
				y: .62,
				z: p.z
			});
		}
		const gp = g.at("G");
		a.group.add(sign$1({
			text: "BOTH PLATES",
			sub: "BOTH WORKERS. NOBODY ALONE.",
			color: "#ffc75a",
			w: 2.7,
			h: .8,
			box: true
		}, gp.x + 3, 1.4, gp.z + 1.3, 1));
		this.spots.push({
			id: "sign",
			x: gp.x + 3,
			z: gp.z + 1.1,
			reach: 2.2,
			label: "Read",
			run: this.words("sign", () => L.gateSign, () => this.count("gateSign"))
		});
		const l = g.at("L");
		b.add(rbox$2(.9, 2, .7, .05), "#3b5a6e", PAINT, {
			x: l.x,
			y: 1,
			z: l.z - .4
		}).add(rbox$2(.3, .12, .03, .01), "#e8e2d0", PAINT, {
			x: l.x,
			y: 1.6,
			z: l.z - .03
		}).add(rbox$2(.05, .2, .05, .01), "#aab2bd", CHROME, {
			x: l.x + .32,
			y: 1,
			z: l.z - .02
		});
		this.read("L", "locker", "Open", L.locker);
		const k = g.at("k");
		b.add(rbox$2(1, .7, .7, .06), "#d8dde4", PAINT, {
			x: k.x - .2,
			y: .35,
			z: k.z
		}).add(rbox$2(.1, .36, .03, .01), "#d6452e", glow(.8), {
			x: k.x - .2,
			y: .38,
			z: k.z + .36
		}).add(rbox$2(.36, .1, .03, .01), "#d6452e", glow(.8), {
			x: k.x - .2,
			y: .38,
			z: k.z + .36
		});
		this.spot("k", "Open", this.words("k", () => L.supply, () => {
			if (this.save.seen.includes("supply")) return;
			this.count("supply");
			this.kit();
		}), {
			when: () => !this.save.seen.includes("supply"),
			top: 1.4
		});
		const y = g.at("Y");
		b.add(cyl$1(.3, .42, 1.1, 18), "#5b6a5e", STEEL, {
			x: y.x,
			y: .55,
			z: y.z
		}).add(cyl$1(.06, .06, .6, 8), "#aab2bd", CHROME, {
			x: y.x,
			y: 1.35,
			z: y.z
		});
		const wheel = new PropBuilder().add(ring$1(.6, .07, 28), "#d6452e", PAINT, { rx: Math.PI / 2 }).add(rbox$2(1.15, .07, .09, .02), "#d6452e", PAINT).add(rbox$2(.09, .07, 1.15, .02), "#d6452e", PAINT).build("#ffb06a", .4);
		wheel.position.set(y.x, 1.5, y.z);
		a.group.add(wheel);
		this.wheel = wheel;
		a.group.add(sign$1({
			text: "SLUICE",
			sub: "DOWN: WALK. UP: FLOAT.",
			color: "#49e2ff",
			w: 1.9,
			h: .7,
			box: true
		}, y.x - .2, 2.45, y.z - .68, 1));
		this.spot("Y", "Turn", () => this.once({ k: "water" }), {
			top: 2.2,
			goal: () => this.latched && g.high && g.block("R").c !== 8
		});
		this.spot("X", "Reset", () => this.once({
			k: "reset",
			b: "B"
		}), {
			when: () => !this.latched,
			reach: 1.9,
			top: 1.7
		});
		this.spot("x", "Reset", () => {
			if (!g.high) this.once({
				k: "reset",
				b: "R"
			});
			else this.flashHint("The raft only moves when the water is down.");
		}, {
			when: () => this.latched && this.save.at === "gate",
			reach: 1.9,
			top: 1.7
		});
		const m = g.at("m");
		a.group.add(sign$1({
			text: "PAGE 1",
			color: "#e8e2d0",
			w: .7,
			h: .5,
			box: true
		}, m.x, -.75, m.z - .96, .9));
		this.spot("m", "Read", this.words("m", () => L.memo, () => this.count("memo")), {
			reach: 2.5,
			when: () => !g.high
		});
		const z = g.at("Z");
		b.add(rbox$2(1.7, 2.3, .3, .06), "#33383f", STEEL, {
			x: z.x,
			y: 1.55,
			z: z.z - 2.85
		}).add(rbox$2(1.1, .5, .3, .06), "#5a4330", PAINT, {
			x: z.x,
			y: .25,
			z: z.z
		}).add(cable$1([
			[
				z.x - .6,
				2.7,
				z.z - 2.8
			],
			[
				z.x - 2,
				3,
				z.z - 2.9
			],
			[
				z.x - 4.4,
				2.8,
				z.z - 2.9
			]
		], .07), "#111", RUBBER);
		for (const s of [-1, 1]) b.add(rbox$2(.16, .5, .14, .03), "#c98a3a", CHROME, {
			x: z.x + s * .4,
			y: 2.2,
			z: z.z - 2.62
		}).add(rbox$2(.16, .3, .14, .03), "#c98a3a", CHROME, {
			x: z.x + s * .4,
			y: 1.1,
			z: z.z - 2.62
		});
		a.group.add(sign$1({
			text: "BY HAND ONLY",
			color: "#ffc75a",
			w: 1.7,
			h: .4,
			box: true
		}, z.x, 2.95, z.z - 2.6, 1));
		const lever = new PropBuilder().add(rbox$2(.09, 1.1, .09, .02), "#c98a3a", CHROME, {
			x: -.4,
			y: .5
		}).add(rbox$2(.09, 1.1, .09, .02), "#c98a3a", CHROME, {
			x: .4,
			y: .5
		}).add(cyl$1(.08, .08, 1.3, 14), "#d6452e", PAINT, {
			y: 1.05,
			rz: Math.PI / 2
		}).build("#ffd9a0", .4);
		lever.position.set(z.x, 1.1, z.z - 2.5);
		lever.rotation.x = 1.15;
		a.group.add(lever);
		this.lever = lever;
		this.boltz = new Walker(boltz());
		this.boltz.sit = true;
		this.boltz.place(z.x, .08, z.z, 0);
		this.extras.push();
		E.app.stage.scene.add(this.boltz.rig.root);
		this.spot("Z", "Talk", () => this.go("boltz"), {
			reach: 2.9,
			top: 2.9,
			when: () => this.save.at === "door",
			goal: () => this.save.at === "door"
		});
		this.spots.push({
			id: "switch",
			x: z.x,
			z: z.z - 2,
			reach: 2.2,
			top: 3.1,
			label: "Throw it",
			run: () => this.go("switch"),
			when: () => this.save.at === "won",
			goal: () => this.save.at === "won"
		});
		this.spots.push({
			id: "chat",
			x: z.x - 3.4,
			z: z.z + .6,
			reach: 1.9,
			label: "Talk",
			when: () => this.save.at === "won",
			run: this.words("chat", () => L.boltzMore),
			top: 2.6
		});
		for (const [c, r, s] of [
			[
				2,
				20,
				1
			],
			[
				10,
				17,
				.8
			],
			[
				5,
				12,
				.7
			],
			[
				4,
				4,
				.9
			]
		]) b.add(cyl$1(.34 * s, .34 * s, .95 * s, 18), "#23516b", PAINT, {
			x: c * 2 - .7,
			y: .47 * s,
			z: r * 2 - .6
		});
	}
	wheel = null;
	wheelTurn = 0;
	count(name) {
		if (!this.save.seen.includes(name)) this.keep({ seen: [...this.save.seen, name] });
	}
	moveBoltz() {
		const z = this.area.grid.at("Z");
		this.boltz.sit = false;
		this.boltz.place(z.x - 3.4, 0, z.z + .6, .9);
		this.area.def.solid = this.area.def.solid.replace("Z", "");
	}
	/** For things that would be odd twice in a row: a second press waits until the first has happened. */
	lately = 0;
	once(e) {
		if (this.now - this.lately < .7) return;
		this.lately = this.now;
		this.log.send(e);
	}
	async turnWater() {
		const g = this.area.grid;
		const first = !this.save.seen.includes("sluice");
		if (first) {
			await this.talk(L.valveSign);
			this.count("sluice");
		}
		this.nudgeOut(true);
		this.scene();
		this.watch = null;
		g.high = !g.high;
		this.wheelTurn += g.high ? 5 : -5;
		const { snd } = E.app;
		if (snd.ok()) snd.noise(snd.sfx, snd.ctx.currentTime, 1.7, .3, g.high ? 260 : 900, "bandpass", .8, g.high ? 900 : 200);
		const c = g.at("R");
		this.look([
			c.x + 2,
			9,
			c.z + 9.5
		], [
			c.x + 1,
			-.4,
			c.z
		], 36, 4);
		await this.wait(1.9);
		if (first) await this.talk(L.low, false);
		else if (g.high && g.block("R").c === 8) await this.talk(L.high, false);
		this.play();
	}
	put(w, c, r, heading) {
		w.place(c * 2, this.area.grid.height(c * 2, r * 2), r * 2, heading);
		this.trail = [];
	}
	cell(w) {
		return this.area.grid.of(w.pos.x, w.pos.z);
	}
	live() {
		return this.on && !!this.area?.group.visible && !E.app.clock.paused && !E.app.ui.querySelector(".panel") && this.root.isConnected || this.on && !!this.next && !E.app.clock.paused && !E.app.ui.querySelector(".panel");
	}
	down(e) {
		if (!this.live() || e.target.closest?.("button")) return;
		if (this.next) return void this.next();
		if (this.busy || this.thumb) return;
		const [x, y] = E.app.spot(e);
		if (x > E.app.stage.w * .62) return;
		this.thumb = {
			id: e.pointerId,
			x,
			y,
			dx: 0,
			dy: 0
		};
		this.stick.classList.remove("rest");
		this.stick.style.transform = `translate(${x}px,${y}px)`;
		if (this.tip.startsWith("Drag")) this.hint("");
	}
	move(e) {
		const t = this.thumb;
		if (!t || t.id !== e.pointerId) return;
		const [x, y] = E.app.spot(e);
		let dx = (x - t.x) / 46;
		let dy = (y - t.y) / 46;
		const l = Math.hypot(dx, dy);
		if (l > 1) {
			dx /= l;
			dy /= l;
		}
		t.dx = dx;
		t.dy = dy;
		this.stick.firstChild.style.transform = `translate(${dx * 34}px,${dy * 34}px)`;
	}
	lift() {
		this.thumb = null;
		this.stick.classList.add("rest");
		const s = E.app?.stage;
		if (s) this.stick.style.transform = `translate(92px,${s.h - 82}px)`;
		this.stick.firstChild.style.transform = "";
	}
	input() {
		if (this.busy) return [0, 0];
		let x = this.thumb?.dx ?? 0;
		let y = this.thumb?.dy ?? 0;
		const k = (...c) => c.some((q) => this.keys.has(q)) ? 1 : 0;
		x += k("KeyD", "ArrowRight") - k("KeyA", "ArrowLeft");
		y += k("KeyS", "ArrowDown") - k("KeyW", "ArrowUp");
		const l = Math.hypot(x, y);
		return l < .18 ? [0, 0] : l > 1 ? [x / l, y / l] : [x, y];
	}
	/** The block you could take hold of from here. */
	handy() {
		const g = this.area?.grid;
		if (!g) return null;
		const me = this.cell(this.me);
		for (const b of g.blocks) {
			if (b.raft ? g.high : this.latched) continue;
			if (Math.abs(b.c - me.c) + Math.abs(b.r - me.r) !== 1 || Math.abs(g.height(b.c * 2, b.r * 2) - this.me.pos.y) > .4) continue;
			if (Math.hypot(b.c * 2 - this.me.pos.x, b.r * 2 - this.me.pos.z) < 2.45) return b.id;
		}
		return null;
	}
	use() {
		if (this.busy) return;
		this.idle = 0;
		if (this.grab) return this.letGo();
		const b = this.handy();
		if (b && (!this.near || this.near.reach < 9 && this.distTo(this.near) > 1.4)) {
			const g = this.area.grid;
			const c = this.cell(this.me);
			this.grab = b;
			this.me.push = 1;
			const q = g.block(b);
			this.slideTo(this.me, c, .12);
			this.me.face(q.c * 2, q.r * 2);
			this.me.heading = Math.atan2(q.c - c.c, q.r - c.r);
			E.app.snd.impact(this.now, .3, "jack");
			this.hint("Holding on. Push or pull with the stick");
			return;
		}
		if (this.near) {
			this.me.face(this.near.x, this.near.z);
			E.app.snd.ui("pick");
			Promise.resolve(this.near.run()).catch((e) => {
				if (e !== E.quit) throw e;
			});
		} else E.app.snd.ui("no");
	}
	distTo(s) {
		return Math.hypot(s.x - this.me.pos.x, s.z - this.me.pos.z);
	}
	letGo() {
		if (!this.grab) return;
		this.grab = null;
		this.me.push = 0;
		if (this.tip.startsWith("Holding")) this.hint("");
	}
	slideTo(w, c, dur = .36) {
		const to = new Vector3(c.c * 2, w.pos.y, c.r * 2);
		this.slide = this.slide.filter((s) => s.w !== w);
		this.slide.push({
			t0: this.now,
			from: w.pos.clone(),
			to,
			w
		});
		this.slideDur = dur;
	}
	slideDur = .36;
	haul(ix, iy) {
		if (this.slide.length || this.pushing > this.now || Math.hypot(ix, iy) < .5) return;
		const g = this.area.grid;
		const b = g.block(this.grab);
		const me = this.cell(this.me);
		const along = [b.c - me.c, b.r - me.r];
		const d = Math.abs(ix) > Math.abs(iy) ? [Math.sign(ix), 0] : [0, Math.sign(iy)];
		if (d[0] * along[0] + d[1] * along[1] === 0) return void this.hint("Holding on. It only slides straight ahead or straight back");
		const from = {
			c: b.c,
			r: b.r
		};
		const to = g.shove(this.grab, me, d[0], d[1]);
		if (!to) {
			if (this.now - this.thud > .5) {
				this.thud = this.now;
				E.app.snd.impact(this.now, .25);
			}
			return;
		}
		const e = {
			k: "push",
			b: b.id,
			fc: from.c,
			fr: from.r,
			tc: b.c,
			tr: b.r,
			mc: to.c,
			mr: to.r
		};
		Object.assign(b, from);
		this.pushing = this.now + 2.5;
		this.log.send(e);
	}
	pushing = 0;
	pushed(e) {
		const b = this.area.grid.block(e.b);
		const mine = this.isMe(e);
		if (mine) this.pushing = 0;
		if (b.c !== e.fc || b.r !== e.fr) return;
		const from = {
			c: b.c,
			r: b.r
		};
		Object.assign(b, {
			c: e.tc,
			r: e.tr
		});
		if (mine) {
			const palIn = this.cell(this.pal);
			const was = this.cell(this.me);
			if (!this.human && (same(palIn, from) || same(palIn, b))) this.put(this.pal, was.c, was.r, this.pal.heading);
			if (!this.log.fast) this.slideTo(this.me, {
				c: e.mc,
				r: e.mr
			});
		} else {
			if (this.grab === e.b) this.letGo();
			this.nudgeOut();
		}
		const { snd } = E.app;
		if (snd.ok() && !this.log.fast) snd.noise(snd.sfx, snd.ctx.currentTime, .34, .26, 300, "bandpass", 1.5, 190);
	}
	thud = 0;
	/** Nobody may stand where a block or the water is about to be. */
	nudgeOut(water = false) {
		const g = this.area.grid;
		const bad = (w) => {
			const c = this.cell(w);
			return water && ["deep", "ramp"].includes(g.kind(c.c, c.r)) || !!g.blocks.find((b) => same(b, c) && !(b.raft && g.high));
		};
		if (bad(this.me)) {
			const c = this.cell(this.me);
			for (const [a, d] of [
				[0, 1],
				[1, 0],
				[-1, 0],
				[0, -1]
			]) if (g.passable(c.c + a, c.r + d)) {
				this.put(this.me, c.c + a, c.r + d, 0);
				break;
			}
		}
		if (!this.human && (bad(this.pal) || water && !g.path(this.cell(this.pal), this.cell(this.me)))) this.beside();
	}
	beside(lead = this.me) {
		const g = this.area.grid;
		const c = this.cell(lead);
		const w = lead === this.me ? this.pal : this.me;
		const spot = [
			[0, 1],
			[-1, 0],
			[1, 0],
			[0, -1]
		].map(([a, d]) => ({
			c: c.c + a,
			r: c.r + d
		})).find((p) => g.step(c, p)) ?? c;
		this.put(w, spot.c, spot.r, w.heading);
		this.stuck = 0;
	}
	fetched = false;
	canSend() {
		return !this.human && (!!this.tale || this.save.at === "drain") && !!this.area?.plates.size && !this.latched;
	}
	send() {
		if (this.busy || !this.canSend()) return;
		this.idle = 0;
		const g = this.area.grid;
		if (this.sent) {
			this.come();
			E.app.snd.ui("move");
			return;
		}
		const me = this.me.pos;
		const free = this.plateIds.filter((id) => {
			const c = g.cell(id);
			return !g.blocks.some((b) => same(b, c)) && !same(this.cell(this.me), c);
		}).sort((a, b) => Math.hypot(g.at(a).x - me.x, g.at(a).z - me.z) - Math.hypot(g.at(b).x - me.x, g.at(b).z - me.z));
		for (const id of free) {
			const cells = g.path(this.cell(this.pal), g.cell(id));
			if (cells) {
				this.sent = {
					cells,
					plate: id
				};
				this.pal.gesture(this.now);
				E.app.snd.ui("pick");
				return;
			}
		}
		if (free.length && !this.fetched) {
			this.fetched = true;
			this.beside(this.me);
			this.send();
			this.fetched = false;
			return;
		}
		E.app.snd.ui("no");
		this.flashHint("There is no free plate to stand on.");
	}
	come() {
		this.sent = null;
		this.trail = [];
	}
	walkPal(dt) {
		const g = this.area.grid;
		const { pal, me } = this;
		if (this.human) {
			this.sent = null;
			const net = this.room.net;
			const p = net.track.view(net.now());
			if (!p || p.a !== this.log.id || !"fgr".includes(p.m)) {
				pal.push = 0;
				return;
			}
			const far = Math.hypot(p.x - pal.pos.x, p.z - pal.pos.z);
			const k = far > 5 ? 1 : Math.min(1, dt * 9 / Math.max(far, 1e-6));
			pal.pos.x += (p.x - pal.pos.x) * k;
			pal.pos.z += (p.z - pal.pos.z) * k;
			if (far > 5) pal.pos.y = g.height(pal.pos.x, pal.pos.z);
			pal.heading = p.h;
			pal.push = p.m === "g" ? 1 : 0;
			this.trail = [];
			this.ground(pal, dt);
			return;
		}
		const in_ = this.cell(pal);
		if (g.blockAt(in_.c, in_.r) && !g.passable(in_.c, in_.r)) {
			this.sent = null;
			return this.beside();
		}
		let to = null;
		if (this.sent) {
			const c = this.sent.cells[0];
			if (!c) {
				pal.heading = 0;
				return;
			}
			if (!g.passable(c.c, c.r)) {
				this.sent = null;
				return;
			}
			to = new Vector3(c.c * 2, 0, c.r * 2);
			if (Math.hypot(to.x - pal.pos.x, to.z - pal.pos.z) < .12) {
				this.sent.cells.shift();
				return;
			}
		} else {
			const gap = Math.hypot(me.pos.x - pal.pos.x, me.pos.z - pal.pos.z);
			const tip = this.trail[this.trail.length - 1];
			if (!tip || tip.distanceTo(me.pos) > .3) this.trail.push(me.pos.clone());
			if (gap < 1.75 && Math.abs(me.pos.y - pal.pos.y) < .5) {
				this.trail = [];
				this.stuck = 0;
				if (gap > .6) pal.face(me.pos.x, me.pos.z);
				return;
			}
			if (gap > 6 || this.trail.length === 1 && gap > 2.6) {
				const way = g.path(this.cell(pal), this.cell(me));
				if (way) this.trail = way.slice(1).map((c) => new Vector3(c.c * 2, 0, c.r * 2));
				else this.stuck += dt * 3;
			}
			to = this.trail[0] ?? null;
			if (!to) return;
			if (Math.hypot(to.x - pal.pos.x, to.z - pal.pos.z) < .25) {
				this.trail.shift();
				return;
			}
			this.stuck += dt;
			if (gap > 14 || this.stuck > 5) return this.beside();
		}
		const dx = to.x - pal.pos.x;
		const dz = to.z - pal.pos.z;
		const d = Math.hypot(dx, dz);
		const v = Math.min(d, dt * 4.9);
		pal.pos.x += dx / d * v;
		pal.pos.z += dz / d * v;
		pal.heading = Math.atan2(dx, dz);
		this.ground(pal, dt);
	}
	ground(w, dt) {
		const y = this.area.grid.height(w.pos.x, w.pos.z);
		w.pos.y += (y - w.pos.y) * Math.min(1, dt * 18);
	}
	plates() {
		const g = this.area.grid;
		if (this.tale || !this.area.plates.size || this.latched) return;
		for (const id of ["p", "q"]) {
			const c = g.cell(id);
			const on = [this.me, this.pal].some((w) => same(this.cell(w), c)) || g.blocks.some((b) => same(b, c));
			if (on === g.down.has(id)) continue;
			on ? g.down.add(id) : g.down.delete(id);
			E.app.snd.ui(on ? "pick" : "move");
		}
		const open = g.down.size === 2;
		if (open !== g.opened.has("G")) {
			open ? g.opened.add("G") : g.opened.delete("G");
			E.app.snd.impact(this.now, .8, "jack");
		}
	}
	follow(snap = false) {
		const p = this.me.pos;
		if (this.area?.def.sections) {
			E.app.cam.to([
				p.x,
				p.y + 8.8,
				p.z + 11.6
			], [
				p.x,
				p.y + 1,
				p.z - 2.6
			], 35, 4.5);
			if (snap) this.snap();
			return;
		}
		const d = 12.5;
		E.app.cam.to([
			p.x,
			p.y + d * .8,
			p.z + d * .62
		], [
			p.x,
			p.y + .6,
			p.z - 1.9
		], 35, 4.5);
		if (snap) this.snap();
	}
	frame(t) {
		const dt = Math.min(.05, Math.max(0, t - this.last));
		this.last = t;
		const due = this.timers.filter((q) => q.t <= t);
		if (due.length) {
			this.timers = this.timers.filter((q) => q.t > t);
			for (const q of due) q.ok();
		}
		const a = this.area;
		if (!a || !a.group.visible) return;
		const { me, pal } = this;
		const [ix, iy] = this.input();
		this.slide = this.slide.filter((s) => {
			const k = Math.min(1, (t - s.t0) / this.slideDur);
			s.w.pos.x = s.from.x + (s.to.x - s.from.x) * k;
			s.w.pos.z = s.from.z + (s.to.z - s.from.z) * k;
			return k < 1;
		});
		if (this.grab) this.haul(ix, iy);
		else if ((ix || iy) && !this.slide.length) {
			const g = a.grid;
			const v = 4.5 * dt;
			const { x, y, z } = me.pos;
			if (g.fits(x + ix * v, z, y)) me.pos.x += ix * v;
			if (g.fits(me.pos.x, z + iy * v, y)) me.pos.z += iy * v;
			if (Math.hypot(me.pos.x - x, me.pos.z - z) < v * .25) {
				const c = g.of(x, z);
				if (Math.abs(iy) > Math.abs(ix) && g.step(c, {
					c: c.c,
					r: c.r + Math.sign(iy)
				})) me.pos.x += Math.sign(c.c * 2 - x) * Math.min(v, Math.abs(c.c * 2 - x));
				else if (Math.abs(ix) >= Math.abs(iy) && g.step(c, {
					c: c.c + Math.sign(ix),
					r: c.r
				})) me.pos.z += Math.sign(c.r * 2 - z) * Math.min(v, Math.abs(c.r * 2 - z));
			}
			me.heading = Math.atan2(ix, iy);
			this.idle = 0;
		}
		this.ground(me, dt);
		if (this.free && (!this.busy || this.human || me.pos.distanceTo(pal.pos) > 3) || this.sent) this.walkPal(dt);
		this.plates();
		this.tale?.frame(t, dt);
		a.update(t, dt);
		if (a.sections.length || a.tall.length) this.wide(a, dt);
		this.sky?.update(t, dt);
		for (const w of [
			me,
			pal,
			...this.extras,
			...this.boltz ? [this.boltz] : []
		]) w.update(t, dt);
		for (const [i, r] of this.beasts.entries()) {
			r.rot("head", Math.sin(t * 2 + i) * .1, Math.sin(t * 1.3 + i * 2) * .2);
			r.rot("jaw", .15 + Math.max(0, Math.sin(t * 5 + i)) * .2);
		}
		if (me.steps !== this.stepsMe) {
			this.stepsMe = me.steps;
			this.step();
		}
		if (this.wheel) this.wheel.rotation.y += (this.wheelTurn - this.wheel.rotation.y) * Math.min(1, dt * 2.4);
		if (this.lever) this.lever.rotation.x = 1.15 - 1.15 * Math.min(1, Math.max(0, (t - this.throwAt) / .5)) ** 3;
		this.near = this.free && !this.grab ? this.spots.filter((s) => (s.when?.() ?? true) && this.distTo(s) < s.reach).sort((p, q) => this.distTo(p) - this.distTo(q))[0] ?? null : this.near;
		const b = this.free && !this.grab ? this.handy() : null;
		const label = this.grab ? "Let go" : b && (!this.near || this.distTo(this.near) > 1.4) ? "Grab" : this.near?.label ?? "Use";
		if (this.useKey.textContent !== label) this.useKey.textContent = label;
		this.useKey.classList.toggle("idle", label === "Use");
		const send = `${this.sent ? "Call" : "Send"} ${this.save.who === "mags" ? "Teo" : "Mags"}`;
		if (this.sendKey.textContent !== send) this.sendKey.textContent = send;
		const goal = this.spots.find((s) => s.goal?.());
		this.mark(0, this.free ? goal ?? null : null, t);
		this.mark(1, this.free && !this.busy && this.near !== goal ? this.near : null, t);
		if (!this.watch) this.follow();
		focus(me.pos.x, Math.max(0, me.pos.y), me.pos.z, this.tale ? !this.sky || this.tale.def.theme === "dock" : this.save.at !== "yard" || !this.sky);
		this.idle += this.busy ? 0 : dt;
		if (this.idle > 26 && !this.tip) {
			this.idle = 0;
			const h = this.help2();
			if (h) this.flashHint(h);
		}
		this.poke?.();
		if (this.trip && this.free && !this.busy && this.trip.f()) {
			this.go(this.trip.s);
			this.trip = null;
		}
		if (this.solo && this.log.ahead("go")) this.next?.();
		if (this.shared) this.sendKey.classList.toggle("hide", !this.free || this.busy || !this.canSend());
	}
	/** A big place: builds the sections you walk towards, and makes what hides somebody see-through: Mags, Teo, or whoever they are talking to. Nothing else counts. */
	wide(a, dt) {
		const { me, pal, about } = this;
		a.near(me.pos.x, me.pos.z);
		const p = me.pos;
		const to = [me, pal].flatMap((w) => [[
			w.pos.x,
			.3,
			w.pos.z
		], [
			w.pos.x,
			1.6,
			w.pos.z
		]]);
		if (about) to.push([
			about.x,
			.5,
			about.z
		], [
			about.x,
			1.6,
			about.z
		]);
		a.duck(E.app.stage.camera.position, to, dt);
		if (a.sections.length) for (const w of this.extras) w.rig.root.visible = Math.hypot(w.pos.x - p.x, w.pos.z - p.z) < 34;
	}
	/** The light and weather of the place you are in, after something else borrowed the stage. */
	scenery() {
		const s = this.area?.skin;
		if (s) {
			mood(s);
			this.area.shine();
		}
		if (this.tale?.def.light) mood(this.tale.def.light);
	}
	/** After half a minute without progress, a nudge towards the answer. */
	help2() {
		if (this.tale) return this.tale.def.help?.(this.tale) ?? "";
		if (this.sky) return this.pumped ? "The hatch is the yellow ring by the east fence." : "The pump is the big green thing in the middle.";
		const g = this.area.grid;
		if (!this.latched) return this.save.at !== "drain" ? "" : !g.blocks.some((b) => b.id === "B" && ["p", "q"].some((i) => same(g.cell(i), b))) ? "Grab the orange box and slide it onto a plate." : `The box holds one plate. ${this.save.who === "mags" ? "Teo" : "Mags"} can hold the other.`;
		if (this.save.at !== "gate") return "";
		if (g.block("R").c === 8) return g.high ? "The raft is your bridge now." : "The raft is in line with the tunnel. Bring the water back up.";
		return g.high ? "Turn the red wheel to let the water down." : "Walk down the ramp and push the raft along, until it is below the north tunnel.";
	}
	mark(i, s, t) {
		const m = this.marks[i];
		m.visible = !!s;
		if (!s) return;
		m.position.set(s.x, (s.top ?? 2.5) + (s.id === "m" ? -1.6 : 0) + Math.sin(t * 3) * .08, s.z);
		m.rotation.y = t * 1.6;
	}
	step() {
		const { snd } = E.app;
		if (snd.ok()) snd.noise(snd.sfx, snd.ctx.currentTime, .07, .07, this.me.pos.y < -.5 ? 1500 : 700, "bandpass", .9, 300);
	}
	rainOn() {
		const { snd } = E.app;
		if (!snd.ctx) return;
		if (!this.rain) {
			const s = snd.ctx.createBufferSource();
			s.buffer = snd.hiss;
			s.loop = true;
			const f = snd.ctx.createBiquadFilter();
			f.type = "lowpass";
			f.frequency.value = 1500;
			this.rain = snd.ctx.createGain();
			this.rain.gain.value = 0;
			s.connect(f).connect(this.rain).connect(snd.sfx);
			s.start();
		}
		this.rain.gain.setTargetAtTime(.05, snd.ctx.currentTime, .5);
	}
};
// src/index.ts
var T = E.tables;
T.robots.boltz = boltz;
T.foes.boltz = {
	kind: "boltz",
	name: "BOLTZ",
	hull: 720,
	output: 42,
	guard: 6,
	reach: 2.3
};
T.body.boltz = {
	r: .72,
	h: 2.1,
	w: 1,
	t: 2.8
};
T.lead.boltz = .3;
T.tough.boltz = .9;
T.moves.boltz = [
	{
		id: "one",
		name: "Lesson one",
		turn: 1,
		make: () => [{ g: 4 }],
		power: 1
	},
	{
		id: "two",
		name: "Lesson two",
		turn: 2,
		make: () => [{ g: 3 }, { g: 2 }],
		power: .85
	},
	{
		id: "chalk",
		name: "Flying chalk",
		turn: 3,
		far: true,
		make: () => [{
			g: 3.5,
			k: "shot",
			fly: .8
		}, {
			g: 1.5,
			k: "shot",
			fly: .8
		}],
		power: .75
	},
	{
		id: "quiz",
		name: "Surprise quiz",
		make: () => [
			{ g: 3 },
			{ g: 1 },
			{ g: 2 }
		],
		power: .7
	},
	{
		id: "long",
		name: "Trick question",
		make: () => [{
			g: 5,
			fake: 1.05,
			p: 1.3
		}],
		power: 1
	}
];
Object.assign(T.xp, {
	first: 45,
	pair: 70,
	boltz: 60
});
Object.assign(T.songs, SONGS);
T.songs.drain = {
	bpm: 84,
	chords: [
		[
			45,
			57,
			60,
			64
		],
		[
			41,
			53,
			60,
			67
		],
		[
			38,
			57,
			62,
			65
		],
		[
			40,
			55,
			59,
			64
		]
	]
};
E.place = (n) => {
	if (arena(n)) return showArena(n);
	hideArenas();
	if (n === "drain") drainSet();
	place(n);
};
/** The four robots come down from the van one after another. */
E.drop = (f) => {
	const t = f.t;
	[
		"jack",
		"kettle",
		"patch",
		"dolly"
	].forEach((id, i) => {
		const at = t + .55 + i * .28;
		f.a(id).hop.to(9, t - 1, .01).to(9, at - .36, .01).to(0, at, .36, (k) => k * k);
		f.clock.until(at).then(() => {
			if (f.quit) return;
			f.snd.impact(f.t, .9);
			f.cam.shake(.35);
			f.fx.burst(f.a(id).spot("core").setY(.1), "#9fc4e8", 18, 5, .1, .5);
		}, () => {});
	});
};
E.room = new Room();
E.story = new Story(E.room);
E.app?.refresh();
if (E.app) E.room.link();
