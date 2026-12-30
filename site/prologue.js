/* The Eleventh Model: the prologue. */
var { Group, Mesh, Vector2, Vector3, Color, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, PointLight, DirectionalLight, PerspectiveCamera, FogExp2, Scene } = window.eleventh.three;
// src/engine.ts
var E = window.eleventh;
var { rbox, cyl, ball, ring, cable, glow, PAINT, STEEL, CHROME, RUBBER, CERAMIC, PropBuilder, Rig, texture, glowDot, signCanvas, towerCanvas } = E.kit;
var $ = E.dom;
var btn = E.btn;
function ripple() {
	const t = E.app.stage.normal.clone();
	t.needsUpdate = true;
	return t;
}
/** Light, shadow and rain go with the person you are playing. */
function focus(x, y, z, lamp) {
	const s = E.app.stage;
	const q = .0703125;
	const sx = Math.round(x / q) * q;
	const sz = Math.round(z / q) * q;
	s.key.position.set(sx + 6, y + 12, sz + 5);
	s.key.target.position.set(sx, y, sz);
	s.rainSet.position.set(Math.round(x), 0, Math.round(z));
	if (lamp) s.lamp.position.set(x + .4, y + 3, z + .8);
}
/** Which place is on show: the repo yard, the drain dressed for a fight, or the story's own ground. */
function place(name) {
	const s = E.app.stage;
	const out = name === "yard" || name === "street";
	const story = name === "street" || name === "tunnel";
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
	r.setPixelRatio(1);
	r.setSize(176, 176, false);
	r.render(s, c);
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
		b.add(rbox(w, h, d, .08), c, [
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
	for (const y of [2.6, 3.1]) b.add(cyl(.16, .16, 23, 12), "#8a5a32", STEEL, {
		y,
		z: -8.75,
		rz: Math.PI / 2
	});
	b.add(cyl(.34, .34, 23, 16), "#5b6a5e", STEEL, {
		y: 4.4,
		z: -8.6,
		rz: Math.PI / 2
	});
	for (const x of [
		-7,
		.4,
		7.6
	]) b.add(ring(.5, .09), "#b5521f", PAINT, {
		x,
		y: 3.1,
		z: -8.5
	}).add(rbox(.5, .22, .16, .04), "#ffa24a", glow(5), {
		x: x + 2,
		y: 5.2,
		z: -8.9
	});
	for (const s of [-1, 1]) for (const z of [-5, 3]) b.add(rbox(.16, .22, .5, .04), "#ffa24a", glow(5), {
		x: s * 10.95,
		y: 4.4,
		z
	});
	b.add(ring(2.1, .22, 34), "#6a6d72", [
		.7,
		0,
		0,
		1
	], {
		x: -4.5,
		y: 2.1,
		z: -8.9
	}).add(cyl(2.05, 2.05, .1, 34), "#04050a", RUBBER, {
		x: -4.5,
		y: 2.1,
		z: -8.95,
		rx: Math.PI / 2
	});
	for (let i = -2; i <= 2; i++) b.add(cyl(.05, .05, 4, 8), "#7d828c", STEEL, {
		x: -4.5 + i * .75,
		y: 2.1,
		z: -8.75
	});
	const m = b.build("#ff9a4a", .12);
	m.receiveShadow = true;
	stage.drainSet.add(m);
	stage.drainSet.add(sign({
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
function sign(s, x, y, z, k = 1.5) {
	const q = new Mesh(new PlaneGeometry(s.w, s.h), new MeshBasicMaterial({
		map: texture(signCanvas(s)),
		color: new Color(k, k, k),
		fog: false
	}));
	q.position.set(x, y, z);
	return q;
}
function halo(size, color, x, y, z) {
	const h = new Mesh(new PlaneGeometry(size, size), new MeshBasicMaterial({
		map: glowDot(),
		color,
		transparent: true,
		blending: THREE_ADD,
		depthWrite: false,
		fog: false
	}));
	h.position.set(x, y, z);
	return h;
}
var THREE_ADD = 2;
// src/people.ts
var SKIN = [
	.62,
	0,
	0,
	0
];
var CLOTH = [
	.82,
	0,
	0,
	.25
];
var WETCOAT = [
	.3,
	.02,
	0,
	.12
];
/** Everybody human is built here. They face +z and stand on y = 0, a little big in the head so faces read from far away. */
function person(o) {
	const w = o.wide ?? 1;
	const h = o.tall ?? 1;
	const r = new Rig();
	r.joint("hips", null, 0, .84 * h, 0).joint("torso", "hips", 0, .06, 0).joint("head", "torso", 0, .62, .02);
	r.add("hips", rbox(.38 * w, .22, .26, .08), o.pants, CLOTH);
	r.add("torso", rbox(.5 * w, .6, .34, .13), o.coat, WETCOAT, { y: .28 }).add("torso", rbox(.54 * w, .18, .38, .07), o.coat, WETCOAT, { y: 0 }).add("torso", rbox(.515 * w, .055, .355, .02), o.trim, glow(.55), { y: .2 }).add("torso", rbox(.03, .56, .02, .008), "#20242b", RUBBER, {
		y: .28,
		z: .172
	}).add("torso", ring(.15, .055, 16), o.coat, WETCOAT, {
		y: .57,
		rx: Math.PI / 2
	});
	for (const x of [-.15, .15]) r.add("torso", rbox(.13 * w, .11, .03, .012), o.coat, CLOTH, {
		x: x * w,
		y: .06,
		z: .19
	});
	if (o.pack) {
		r.add("torso", rbox(.38, .44, .2, .07), o.pack, CLOTH, {
			y: .3,
			z: -.26
		}).add("torso", cyl(.012, .018, .62, 6), "#aab2bd", CHROME, {
			x: .14,
			y: .75,
			z: -.3
		}).add("torso", ball(.03, 8), "#33ffe0", glow(3), {
			x: .14,
			y: 1.07,
			z: -.3
		}).add("torso", cyl(.07, .07, .1, 12), "#2a3037", STEEL, {
			x: -.1,
			y: .46,
			z: -.37,
			rx: Math.PI / 2
		});
		r.both((s) => {
			r.add("torso", rbox(.06, .5, .03, .01), "#2a2320", CLOTH, {
				x: s * .15,
				y: .32,
				z: .175
			});
		});
	} else r.add("torso", rbox(.5 * w, .09, .36, .03), "#4a3322", CLOTH, { y: -.02 }).add("torso", rbox(.12, .16, .08, .02), "#8a5a2a", CLOTH, {
		x: .26 * w,
		y: -.06,
		z: .06
	});
	if (o.blanket) r.add("torso", cyl(.24, .46, .72, 14), o.blanket, CLOTH, {
		y: .2,
		z: -.02
	});
	r.add("head", cyl(.075, .085, .12, 10), o.skin, SKIN, { y: -.02 }).add("head", ball(.2, 20), o.skin, SKIN, {
		y: .19,
		sy: 1.12,
		sz: .98
	}).add("head", rbox(.055, .07, .07, .025), o.skin, SKIN, {
		y: .165,
		z: .205
	}).add("head", rbox(.085, .016, .02, .006), "#8a4a40", SKIN, {
		y: .085,
		z: .186
	});
	r.both((s) => {
		r.add("head", ball(.027, 10), "#fbfbf6", CERAMIC, {
			x: s * .075,
			y: .215,
			z: .178
		}).add("head", ball(.017, 8), "#1c1512", CERAMIC, {
			x: s * .073,
			y: .213,
			z: .197
		}).add("head", rbox(.07, .018, .025, .007), o.hair, CLOTH, {
			x: s * .077,
			y: .262,
			z: .188,
			rz: s * -.1
		}).add("head", ball(.036, 8), o.skin, SKIN, {
			x: s * .2,
			y: .185,
			z: 0
		});
	});
	if (o.hat !== "hood") r.add("head", ball(.208, 18), o.hair, CLOTH, {
		y: .222,
		z: -.035,
		sy: 1.03
	});
	if (o.beard) r.add("head", ball(.15, 14), o.beard, CLOTH, {
		y: .07,
		z: .085,
		sy: .85
	});
	if (o.hat === "hardhat") r.add("head", ball(.235, 20), o.hatColor, PAINT, {
		y: .27,
		sy: .82
	}).add("head", cyl(.275, .275, .025, 24, .01), o.hatColor, PAINT, {
		y: .27,
		z: .03
	}).add("head", rbox(.05, .05, .36, .02), o.hatColor, PAINT, { y: .45 }).add("head", cyl(.045, .05, .06, 12, .01), "#2a2d33", STEEL, {
		y: .34,
		z: .23,
		rx: Math.PI / 2
	}).add("head", cyl(.036, .036, .02, 12, .004), "#fff3cf", glow(5), {
		y: .34,
		z: .265,
		rx: Math.PI / 2
	});
	if (o.hat === "beanie") r.add("head", ball(.225, 18), o.hatColor, CLOTH, {
		y: .275,
		z: -.02,
		sy: .88
	}).add("head", ring(.2, .038, 20), o.hatColor, CLOTH, {
		y: .262,
		z: -.01,
		rx: Math.PI / 2 - .08
	});
	if (o.hat === "hood") r.add("head", ball(.25, 18), o.coat, WETCOAT, {
		y: .2,
		z: -.07,
		sy: 1.1
	});
	if (o.goggles) r.both((s) => {
		r.add("head", cyl(.055, .055, .05, 14, .01), "#3a2a1c", STEEL, {
			x: s * .07,
			y: .345,
			z: .17,
			rx: Math.PI / 2 - .4
		}).add("head", cyl(.04, .04, .02, 14, .004), "#ffb347", glow(.9), {
			x: s * .07,
			y: .357,
			z: .195,
			rx: Math.PI / 2 - .4
		});
	});
	if (o.headset) r.add("head", ring(.225, .022, 20, Math.PI), "#20242b", RUBBER, { y: .2 }).add("head", cyl(.065, .065, .05, 14), "#20242b", RUBBER, {
		x: .225,
		y: .19,
		rz: Math.PI / 2
	}).add("head", cyl(.065, .065, .05, 14), "#20242b", RUBBER, {
		x: -.225,
		y: .19,
		rz: Math.PI / 2
	}).add("head", cable([
		[
			.22,
			.15,
			.03
		],
		[
			.2,
			.06,
			.15
		],
		[
			.08,
			.05,
			.23
		]
	], .01), "#20242b", RUBBER).add("head", ball(.022, 8), "#33ffe0", glow(1.6), {
		x: .08,
		y: .05,
		z: .235
	});
	r.both((s, n) => {
		r.joint(`arm${n}`, "torso", s * .29 * w, .5, 0).joint(`fore${n}`, `arm${n}`, s * .02, -.27, 0);
		r.add(`arm${n}`, ball(.1, 12), o.coat, WETCOAT).add(`arm${n}`, cyl(.082, .072, .3, 12), o.coat, WETCOAT, {
			x: s * .01,
			y: -.14
		});
		r.add(`fore${n}`, cyl(.076, .068, .26, 12), o.coat, WETCOAT, { y: -.12 }).add(`fore${n}`, cyl(.079, .079, .045, 12, .01), o.trim, glow(.45), { y: -.2 }).add(`fore${n}`, ball(.062, 10), o.skin, SKIN, { y: -.29 });
		r.joint(`leg${n}`, "hips", s * .105 * w, -.06, 0).joint(`foot${n}`, `leg${n}`, 0, -.38 * h, 0);
		r.add(`leg${n}`, cyl(.1, .082, .42 * h, 12), o.pants, CLOTH, { y: -.19 * h });
		r.add(`foot${n}`, cyl(.08, .085, .34 * h, 12), o.boots ?? "#2a221c", RUBBER, { y: -.16 * h }).add(`foot${n}`, rbox(.15, .12, .28, .05), o.boots ?? "#2a221c", RUBBER, {
			y: -.34 * h,
			z: .055
		});
	});
	r.mark("top", "head", 0, .62, 0).mark("face", "head", 0, .17, 0).mark("hand", "foreR", 0, -.3, .05).mark("core", "torso", 0, .3, .2);
	return r.build("#8fb8ff", .45);
}
var LOOKS = {
	mags: {
		coat: "#d9a11c",
		trim: "#eef3ff",
		pants: "#2b3444",
		skin: "#c98d68",
		hair: "#5d5550",
		hat: "hardhat",
		hatColor: "#e8641a",
		wide: 1.08,
		tall: .97
	},
	teo: {
		coat: "#1d6f78",
		trim: "#ffb347",
		pants: "#3a3340",
		skin: "#8a5a3c",
		hair: "#17120f",
		hat: "beanie",
		hatColor: "#c43f55",
		pack: "#5a4632",
		goggles: true,
		wide: .92,
		tall: 1.05
	},
	sal: {
		coat: "#6a5a4a",
		trim: "#8a8f99",
		pants: "#33302c",
		skin: "#d8a888",
		hair: "#d8d6d0",
		beard: "#dcdad4",
		blanket: "#7a3f3a",
		wide: 1.02,
		tall: .95
	},
	ines: {
		coat: "#4a3a6a",
		trim: "#e14a7d",
		pants: "#24242c",
		skin: "#e2b08e",
		hair: "#2a1a16",
		headset: true
	}
};
/** A lecture robot from 1985: a television for a head, a bow tie, and a pointer it is far too fond of. */
function boltz() {
	const BEIGE = "#cdbf9c";
	const BROWN = "#5a4330";
	const r = new Rig();
	r.joint("hips", null, 0, .62, 0).joint("torso", "hips", 0, .1, 0).joint("head", "torso", 0, 1, .04);
	r.add("hips", rbox(.62, .22, .5, .06), "#33363c", STEEL);
	r.add("torso", rbox(.86, .92, .58, .1), BEIGE, PAINT, { y: .46 }).add("torso", rbox(.7, .4, .05, .03), BROWN, PAINT, {
		y: .54,
		z: .29
	});
	r.both((s) => {
		r.add("torso", cyl(.145, .145, .05, 22, .012), "#d8dce2", CHROME, {
			x: s * .17,
			y: .55,
			z: .33,
			rx: Math.PI / 2
		}).add("torso", cyl(.05, .05, .06, 12, .01), "#1c1e22", RUBBER, {
			x: s * .17,
			y: .55,
			z: .345,
			rx: Math.PI / 2
		});
	});
	for (let i = 0; i < 6; i++) r.add("torso", rbox(.07, .05, .03, .01), [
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
	for (let i = 0; i < 5; i++) r.add("torso", rbox(.5, .025, .02, .006), "#3a2c20", RUBBER, {
		y: .06 + i * .03,
		z: .295
	});
	r.both((s) => {
		r.add("torso", cyl(.02, .105, .2, 4, .01), "#b3203a", PAINT, {
			x: s * .11,
			y: .93,
			z: .31,
			rz: s * Math.PI / 2,
			ry: 0
		});
	});
	r.add("torso", ball(.05, 10), "#8a1228", PAINT, {
		y: .93,
		z: .33
	}).add("torso", cyl(.09, .11, .16, 12), "#7d828c", STEEL, { y: .98 });
	r.add("head", rbox(.78, .6, .56, .1), BEIGE, PAINT, { y: .34 }).add("head", rbox(.56, .44, .06, .06), "#101814", CERAMIC, {
		x: -.06,
		y: .35,
		z: .27
	}).add("head", rbox(.5, .38, .03, .05), "#0f4a34", glow(.7), {
		x: -.06,
		y: .35,
		z: .295
	});
	for (const x of [-.17, .05]) r.add("head", rbox(.075, .13, .02, .012), "#9dffc4", glow(3), {
		x,
		y: .39,
		z: .312
	});
	r.add("head", rbox(.18, .025, .02, .008), "#9dffc4", glow(2.4), {
		x: -.06,
		y: .235,
		z: .312
	});
	for (let i = 0; i < 2; i++) r.add("head", cyl(.035, .035, .04, 12, .008), "#33363c", STEEL, {
		x: .31,
		y: .46 - i * .13,
		z: .29,
		rx: Math.PI / 2
	});
	r.both((s) => {
		r.add("head", cyl(.01, .014, .6, 6, .003), "#c7ccd6", CHROME, {
			x: s * .16,
			y: .88,
			z: -.05,
			rz: -s * .5
		}).add("head", ball(.025, 8), "#ff5a4a", glow(1.5), {
			x: s * .305,
			y: 1.14,
			z: -.05
		});
	});
	r.both((s, n) => {
		r.joint(`arm${n}`, "torso", s * .52, .72, 0).joint(`fore${n}`, `arm${n}`, s * .02, -.42, 0);
		r.add(`arm${n}`, ball(.12, 12), "#33363c", STEEL).add(`arm${n}`, cyl(.05, .05, .42, 10), "#9aa0ab", CHROME, { y: -.2 });
		for (let i = 0; i < 4; i++) r.add(`arm${n}`, ring(.065, .018, 12), "#33363c", RUBBER, {
			y: -.1 - i * .075,
			rx: Math.PI / 2
		});
		r.add(`fore${n}`, ball(.08, 10), "#33363c", STEEL).add(`fore${n}`, cyl(.075, .06, .36, 12), BEIGE, PAINT, { y: -.19 }).add(`fore${n}`, rbox(.14, .12, .16, .04), "#33363c", STEEL, { y: -.42 });
		r.mark(`tip${n}`, `fore${n}`, 0, s > 0 ? -.55 : -.45, s > 0 ? 1.05 : .15);
		r.joint(`leg${n}`, "hips", s * .2, -.06, 0).joint(`foot${n}`, `leg${n}`, 0, -.26, 0);
		r.add(`leg${n}`, cyl(.07, .07, .28, 10), "#9aa0ab", CHROME, { y: -.12 }).add(`foot${n}`, cyl(.06, .08, .2, 10), "#33363c", STEEL, { y: -.1 }).add(`foot${n}`, rbox(.24, .12, .42, .05), BROWN, PAINT, {
			y: -.23,
			z: .06
		});
	});
	r.add("foreR", cyl(.012, .018, 1.15, 8, .003), "#e8d9b0", PAINT, {
		y: -.5,
		z: .5,
		rx: Math.PI / 2 - .08
	}).add("foreR", ball(.03, 8), "#ff5a4a", glow(1.4), {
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
var pack = (p) => [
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
		this.fb.set(this.room("at/" + this.slot), pack({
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
			const there = (await this.net.fb.get(p)).val();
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
var BUILD = 1;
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
var Grid = class {
	w;
	h;
	deep = 1.6;
	/** Water up or down. */
	high = true;
	opened = /* @__PURE__ */ new Set();
	down = /* @__PURE__ */ new Set();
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
		if (k === "#") return "wall";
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
		if (k === "void" || k === "wall") return false;
		const ch = this.ch(c, r);
		if (this.def.solid?.includes(ch)) return false;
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
	/** Can someone standing at height `y` be here? */
	fits(x, z, y, rad = .42) {
		for (const dx of [-rad, rad]) for (const dz of [-rad, rad]) {
			const p = this.of(x + dx, z + dz);
			if (!this.passable(p.c, p.r) || Math.abs(this.height(x + dx, z + dz) - y) > .55) return false;
		}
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
/** Turns a map drawn with letters into a place you can walk around in. */
var Area = class {
	def;
	outdoors;
	group = new Group();
	grid;
	props = new PropBuilder();
	blocks = /* @__PURE__ */ new Map();
	gates = /* @__PURE__ */ new Map();
	plates = /* @__PURE__ */ new Map();
	water = null;
	waterY = 0;
	ripple = null;
	constructor(def, outdoors) {
		this.def = def;
		this.outdoors = outdoors;
		this.grid = new Grid(def);
		this.shell();
	}
	/** How high the wall or the big prop on a tile stands, for the camera. */
	top(c, r) {
		const g = this.grid;
		const k = g.kind(c, r);
		const flat = (a, d) => ["wall", "void"].includes(g.kind(a, d));
		if (k === "wall") return this.outdoors ? .7 : !flat(c, r - 1) || !flat(c - 1, r - 1) || !flat(c + 1, r - 1) ? .55 : 3.1;
		if (k === "void") return 0;
		const b = g.blockAt(c, r);
		if (b) return b.raft ? .2 : 1.7;
		return TALL[this.def.solid?.includes(this.def.rows[r][c]) ? this.def.rows[r][c] : ""] ?? 0;
	}
	shell() {
		const g = this.grid;
		const b = this.props;
		const tone = this.outdoors ? [
			"#3a3f47",
			"#343941",
			"#40454d"
		] : [
			"#4a4844",
			"#403f3d",
			"#514e49"
		];
		const wall = this.outdoors ? "#4a525e" : "#57534d";
		for (let r = 0; r < g.h; r++) for (let c = 0; c < g.w; c++) {
			const k = g.kind(c, r);
			const x = c * 2;
			const z = r * 2;
			if (k === "void") continue;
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
				b.add(rbox(2, h + 2, 2, .07), wall, CONCRETE, {
					x,
					y: h / 2 - 1,
					z
				});
				if (!this.outdoors && !open && !["wall", "void"].includes(g.kind(c, r + 1))) {
					b.add(cyl(.11, .11, 2, 10), "#8a5a32", STEEL, {
						x,
						y: 2.35,
						z: z + 1.12,
						rz: Math.PI / 2
					}).add(cyl(.07, .07, 2, 8), "#5b6a5e", STEEL, {
						x,
						y: 2.05,
						z: z + 1.1,
						rz: Math.PI / 2
					}).add(rbox(2, .22, .12, .04), "#6a665e", CONCRETE, {
						x,
						y: .12,
						z: z + 1.03
					});
					if (c % 3 === 0) b.add(rbox(.42, .16, .14, .04), "#ffa24a", glow(5), {
						x,
						y: 2.75,
						z: z + 1.08
					});
				}
				if (this.outdoors) {
					const tall = r < g.h - 1;
					b.add(cyl(.05, .05, tall ? 2.4 : .5, 8), "#5b626e", STEEL, {
						x,
						y: tall ? 1.5 : .9,
						z
					});
					if (r === 0) for (let i = 0; i < 5; i++) b.add(cyl(.012, .012, 2, 5, .003), "#8a93a1", STEEL, {
						x,
						y: .95 + i * .4,
						z,
						rz: Math.PI / 2
					});
				}
				continue;
			}
			if (k === "ramp") {
				b.add(rbox(2, .3, Math.hypot(2, g.deep), .03), "#5a564f", CONCRETE, {
					x,
					y: -g.deep / 2 - .15,
					z,
					rx: -Math.atan2(g.deep, 2)
				});
				continue;
			}
			const y = k === "deep" ? -g.deep : 0;
			b.add(rbox(2, .4, 2, .025), tone[(c * 7 + r * 13) % 3], (c * 5 + r * 3) % 4 === 0 || k === "deep" ? WET : CONCRETE, {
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
					b.add(rbox(a ? .14 : 2, g.deep, d ? .14 : 2, .02), "#46433e", CONCRETE, {
						x: x + a * 1.02,
						y: -g.deep / 2 - .02,
						z: z + d * 1.02
					});
					b.add(rbox(a ? .16 : 2, .03, d ? .16 : 2, .01), "#c79a1c", PAINT, {
						x: x + a * 1.1,
						y: .012,
						z: z + d * 1.1
					});
				}
			}
		}
	}
	addBlock(id, raft) {
		const b = new PropBuilder();
		if (raft) {
			b.add(rbox(1.86, .5, 1.86, .08), "#8a6a3c", PAINT, { y: .25 });
			for (let i = 0; i < 5; i++) b.add(rbox(1.9, .1, .32, .03), "#a27f4a", PAINT, {
				y: .55,
				z: -.74 + i * .37
			});
			for (const x of [-.6, .6]) b.add(cyl(.2, .2, 1.8, 14), "#23516b", PAINT, {
				x,
				y: .2,
				rx: Math.PI / 2
			});
		} else {
			b.add(rbox(1.72, 1.2, 1.72, .1), "#b5521f", PAINT, { y: .62 }).add(rbox(1.78, .16, 1.78, .05), "#2a2d33", STEEL, { y: .12 }).add(rbox(1.78, .16, 1.78, .05), "#2a2d33", STEEL, { y: 1.12 });
			for (const [x, z] of [
				[0, .87],
				[0, -.87],
				[.87, 0],
				[-.87, 0]
			]) b.add(rbox(x ? .06 : .7, .12, z ? .06 : .7, .03), "#ffc75a", glow(.8), {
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
		for (let i = 0; i < 6; i++) b.add(cyl(.06, .06, 2.2, 10), "#8a93a1", STEEL, {
			x: -.8 + i * .32,
			y: 1.1
		});
		for (const y of [
			.35,
			1.2,
			2.1
		]) b.add(rbox(1.9, .14, .18, .04), "#c79a1c", PAINT, { y });
		const m = b.build("#ffb06a", .3);
		m.position.set(p.x, 0, p.z);
		m.castShadow = true;
		this.group.add(m);
		this.gates.set(id, m);
	}
	addPlate(id) {
		const p = this.grid.at(id);
		this.props.add(rbox(1.8, .05, 1.8, .02), "#23262c", STEEL, {
			x: p.x,
			y: .015,
			z: p.z
		});
		const m = new PropBuilder().add(rbox(1.5, .14, 1.5, .05), "#ff8a2b", glow(.9)).build("#ff8a2b", .2);
		m.position.set(p.x, .07, p.z);
		m.receiveShadow = true;
		this.group.add(m);
		this.plates.set(id, m);
	}
	finish() {
		const m = this.props.build(this.outdoors ? "#6fa0ff" : "#ff9a4a", this.outdoors ? .16 : .1);
		m.castShadow = m.receiveShadow = true;
		this.group.add(m);
		const deep = [];
		for (let r = 0; r < this.grid.h; r++) for (let c = 0; c < this.grid.w; c++) if (["deep", "ramp"].includes(this.grid.kind(c, r))) deep.push({
			c,
			r
		});
		if (!deep.length) return;
		const row = deep[0].r;
		const cs = deep.filter((d) => d.r === row).map((d) => d.c);
		const w = (Math.max(...cs) - Math.min(...cs) + 1) * 2;
		this.ripple = ripple();
		this.ripple.repeat.set(w / 7, .5);
		this.water = new Mesh(new PlaneGeometry(w, 4), new MeshStandardMaterial({
			color: "#0f4a52",
			roughness: .08,
			metalness: .35,
			transparent: true,
			opacity: .86,
			normalMap: this.ripple,
			normalScale: new Vector2(1.3, 1.3)
		}));
		this.water.rotation.x = -Math.PI / 2;
		this.water.position.set((Math.max(...cs) + Math.min(...cs)) / 2 * 2, 0, (row + .5) * 2);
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
		this.group.traverse((o) => {
			if (!(o instanceof Mesh)) return;
			o.geometry.dispose();
			for (const m of [o.material].flat()) m.dispose();
		});
		this.group.removeFromParent();
	}
};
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
			u.strain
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
	/** Mags drives JACK, Teo drives PATCH, and KETTLE changes hands every round. */
	owner(u) {
		const mags = this.room.heroA === "mags" ? "a" : "b";
		const teo = mags === "a" ? "b" : "a";
		return u === "jack" ? mags : u === "patch" ? teo : this.f.s.round % 2 ? mags : teo;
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
	"won"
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
			shell.add(rbox(w + .3, h + .4, 3, .05), "#0c1019", STEEL, {
				x: px,
				y: h / 2 - .9,
				z: pz - 1.7
			});
		});
		shell.add(rbox(13, 9, 4, .1), "#39424f", PAINT, {
			x: -13,
			y: 3.5,
			z: -2.4
		}).add(rbox(5, 13, 4, .1), "#434d5b", PAINT, {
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
		const hs = sign({
			text: "SABLE POINT GENERAL",
			color: "#ff8f8f",
			w: 7,
			h: 1
		}, -13, 7.3, -.05);
		this.group.add(hs);
		this.lamp("hospital", hs.material, 1.5, 1);
		this.glowing("hospital", "#7a4a28", 16, -13, 5, .3);
		shell.add(rbox(17, 11, 5, .1), "#151a24", STEEL, {
			x: 12,
			y: 4.5,
			z: -3
		});
		for (let i = 0; i < 8; i++) shell.add(cyl(.5, .5, 1, 14), "#2a303b", STEEL, {
			x: 5 + i * 2,
			y: 10.4,
			z: -2
		}).add(ring(.5, .07, 14), "#3a4350", STEEL, {
			x: 5 + i * 2,
			y: 10.95,
			z: -2,
			rx: Math.PI / 2
		});
		for (let r = 0; r < 11; r++) for (let c = 0; c < 4; c++) this.window("hall", r % 3 === 1 ? "#8ff0ff" : "#dff6ff", 3.7, .16, 5.7 + c * 4.2, .9 + r * .8, -.44, 0);
		const es = sign({
			text: "ELEVEN",
			color: "#49e2ff",
			w: 6,
			h: 1.7
		}, 12, 12.1, -.3);
		this.group.add(es);
		this.lamp("hall", es.material, 2, 0);
		this.glowing("hall", "#1f6f86", 24, 12, 6, .3, 0);
		shell.add(rbox(90, 3, 1, .05), "#0a0d14", PAINT, {
			y: -1.4,
			z: .6
		});
		for (let i = 0; i < 9; i++) shell.add(cyl(.09, .12, 6, 8), "#1d232e", STEEL, {
			x: -32 + i * 8,
			y: 2.6,
			z: 3
		}).add(rbox(1.6, .1, .1, .02), "#1d232e", STEEL, {
			x: -32 + i * 8,
			y: 5.2,
			z: 3
		});
		shell.add(rbox(.05, .05, .05, .01), "#fff", glow(1), { y: -3 });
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
// src/Story.ts
var WHERE = {
	yard: "The pump yard",
	drain: "The storm drain",
	gate: "The sluice room",
	door: "The last door",
	won: "The hand switch"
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
	}
};
var TINT = {
	MAGS: "#ffb03a",
	TEO: "#49e2d0",
	INES: "#ff7fae",
	SAL: "#d8d6d0",
	BOLTZ: "#9dffc4",
	ELEVEN: "#dff6ff",
	"": "#9fb0cc"
};
var PITCH = {
	MAGS: 220,
	TEO: 330,
	INES: 392,
	SAL: 165,
	BOLTZ: 523,
	ELEVEN: 440,
	"": 0
};
var FIGHTS = {
	first: {
		id: "first",
		name: "Repo Hound",
		blurb: "",
		foes: ["hound"],
		level: 1,
		bpm: 120,
		music: "clock",
		place: "drain"
	},
	pair: {
		id: "pair",
		name: "Two Repo Hounds",
		blurb: "",
		foes: ["hound", "hound"],
		level: 1,
		bpm: 120,
		music: "clock",
		place: "drain"
	},
	boltz: {
		id: "boltz",
		name: "BOLTZ",
		blurb: "",
		foes: ["boltz"],
		level: 1,
		bpm: 120,
		music: "clock",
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
		}, $("div", "", $("b", "", "New game"), $("span", "", n ? "In a save slot of its own" : s.done ? "You finished the prologue. Chapter 1 is not built yet" : "Prologue: Brownout. The night the lights went out")));
		const load = btn("fight load", go.saves, $("div", "", $("b", "", "Saved games"), $("span", "", `${saves.all().filter((k) => saves.used(k)).length} of ${saves.n} slots used`)));
		return n ? [btn("fight tale go", () => this.resume(n), $("div", "", $("b", "", "Continue"), $("span", "", `Save ${n}. Prologue: ${this.title1(s)}`))), $("div", "duo", start, load)] : [start, load];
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
				const p = this.panel($("h2", "", `Save ${n}: prologue finished`), $("p", "", "The story goes on from here once Chapter 1 is built. You can also play the prologue again with these robots."), $("div", "row", btn("main", () => {
					p.remove();
					again();
				}, "Play it again"), btn("", () => p.remove(), "Close")));
			}, $("em", "", String(n)), $("div", "", $("b", "", s.started ? WHERE[s.at] : s.done ? "Prologue finished" : "Not started yet"), $("span", "", `${s.started ? `${s.who === "mags" ? "Mags" : "Teo"}. ` : ""}Robots level ${saves.level(n)}${when ? `. ${when}` : ""}`))), btn("fight del", () => {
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
		return STAGES.map((at, i) => btn("fight level", () => this.open("try", at), $("em", "", String(i + 1)), $("div", "", $("b", "", WHERE[at]), $("span", "", TRY[at].text)), $("small", "", `Squad level ${TRY[at].lvl}`)));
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
		return this.on && this.trying;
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
		const [c, r] = {
			yard: [7, 7],
			drain: [6, 22],
			gate: [6, 13],
			door: [8, 5],
			won: [8, 5]
		}[this.save.at];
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
		this.on = true;
		this.root = $("div", "tale-ui");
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
		this.root.append(this.goalBox, this.nudge, this.stick, this.sendKey, this.useKey, this.pauseKey, this.chat, this.dark);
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
	makeFaces() {
		if (this.faces.size) return;
		const shot = (who, r, d) => {
			this.faces.set(who, portrait(r, d));
			r.dispose();
		};
		shot("MAGS", person(LOOKS.mags), 1.75);
		shot("TEO", person(LOOKS.teo), 1.75);
		shot("INES", person(LOOKS.ines), 1.75);
		shot("SAL", person(LOOKS.sal), 1.75);
		shot("BOLTZ", boltz(), 3.1);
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
		this.save = fresh({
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
	async advance(at, first = false) {
		if (!this.shared) return void this.keep({ at });
		if (!first) this.keep({ at });
		this.log.close();
		const log = new RoomLog(this.room.net, `t${this.run}${at}`);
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
		if (this.save.at === "yard") await this.yard();
		await this.drain();
		await this.ending();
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
		await this.title("Prologue", "Brownout", "Sable Point, California. December 2029. 10:05 p.m.");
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
		E.app.snd.play("drain");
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
		this.keep({
			done: true,
			started: false,
			at: "yard"
		});
		await this.ask("The hospital has power", `You looked at ${Math.min(seen, 11)} of the 11 things to find along the way.`, ["Back to the menu"]);
		E.app.menu();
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
			w: this.human && this.me.pos.distanceTo(this.pal.pos) < 8 ? 1 : 0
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
		const near = this.about ?? this.near;
		if (shot && this.area) {
			const a = this.about && this.pal.pos.distanceTo(new Vector3(this.about.x, 0, this.about.z)) < this.distTo(this.about) ? this.pal.pos : this.me.pos;
			const b = a === this.me.pos ? this.pal.pos : this.me.pos;
			const o = near && lines.some(([w]) => w === "SAL" || w === "BOLTZ") ? near : a.distanceTo(b) < 5 ? b : a;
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
		for (const [who, text] of lines) {
			const m = solo || !this.shared ? -1 : this.line++;
			if (m >= 0 && await this.known(m)) continue;
			const face = this.faces.get(who);
			const im = $("img");
			if (face) {
				im.src = face;
				im.alt = "";
			}
			this.chat.style.setProperty("--c", TINT[who]);
			this.chat.className = `chat${face ? "" : " plain"}`;
			this.chat.replaceChildren(...face ? [im] : [], $("div", "", ...who ? [$("b", "", who)] : [], text));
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
		return w === (this.save.who === "mags" ? "MAGS" : "TEO") ? this.me : w === "MAGS" || w === "TEO" ? this.pal : w === "SAL" ? this.extras[0] ?? null : w === "BOLTZ" ? this.boltz : null;
	}
	blip(who, n) {
		const { snd } = E.app;
		const f = PITCH[who];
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
			...this.boltz ? [this.boltz] : []
		]) w.rig.root.visible = true;
		E.app.ui.append(this.root);
		this.dark.classList.remove("on");
		E.app.snd.play("drain");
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
							for (let i = 0; i < 40 && this.human && net.track.last.a !== fid; i++) {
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
		const area = this.area = new Area({ ...kind === "yard" ? YARD : DRAIN }, kind === "yard");
		const other = this.save.who === "mags" ? "teo" : "mags";
		this.me = new Walker(person(LOOKS[this.save.who]));
		this.pal = new Walker(person(LOOKS[other]));
		if (kind === "yard") this.dressYard(area);
		else this.dressDrain(area);
		area.finish();
		area.settle();
		scene.add(area.group, this.me.rig.root, this.pal.rig.root);
		for (const w of this.extras) scene.add(w.rig.root);
		for (let i = 0; i < 2; i++) {
			const m = new PropBuilder().add(cyl(.015, .17, .24, 4, .004), i ? "#49e2ff" : "#ffc75a", glow(2.6), { rx: Math.PI }).add(cyl(.17, .015, .1, 4, .004), i ? "#49e2ff" : "#ffc75a", glow(2.6), {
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
			b.add(rbox(4, 1.9, 2, .25), "#d8dde4", PAINT, {
				x: X,
				y: 1.45,
				z: Z
			}).add(rbox(1.2, 1.2, 1.9, .25), "#c4cad3", PAINT, {
				x: X + 2.3,
				y: 1.05,
				z: Z
			}).add(rbox(4.02, .28, 2.04, .05), "#e14a7d", PAINT, {
				x: X,
				y: 1.2,
				z: Z
			}).add(rbox(.06, .6, 1.5, .03), "#26333f", [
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
			]) b.add(ring(.34, .15, 18), "#16171b", RUBBER, {
				x: X + dx,
				y: .42,
				z: Z + dz
			});
			for (const dz of [-.6, .6]) b.add(rbox(.05, .16, .26, .03), "#fff3cf", glow(5), {
				x: X + 2.92,
				y: .85,
				z: Z + dz
			});
			b.add(rbox(.16, 1.6, .16, .03), "#b5521f", PAINT, {
				x: X - 1.7,
				y: 3,
				z: Z
			}).add(rbox(1.7, .14, .16, .03), "#b5521f", PAINT, {
				x: X - 2.3,
				y: 3.75,
				z: Z
			}).add(cable([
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
			], .03), "#111", RUBBER).add(ring(.14, .04, 12), "#b5521f", PAINT, {
				x: X - 3,
				y: 1.55,
				z: Z
			});
		});
		at("P", (x, z) => {
			const X = x + 1;
			const Z = z + 1;
			b.add(rbox(3.7, .3, 3.5, .06), "#5a5d62", [
				.7,
				0,
				0,
				1
			], {
				x: X,
				y: .15,
				z: Z
			}).add(cyl(1.05, 1.15, 1.9, 26), "#3b5a3e", PAINT, {
				x: X,
				y: 1.2,
				z: Z
			}).add(cyl(.8, .95, .5, 26), "#8a6a22", PAINT, {
				x: X,
				y: 2.35,
				z: Z
			}).add(cyl(.34, .34, .7, 18), "#7d828c", STEEL, {
				x: X,
				y: 2.85,
				z: Z
			}).add(ring(.55, .06, 22), "#a83226", PAINT, {
				x: X,
				y: 3.1,
				z: Z,
				rx: Math.PI / 2
			}).add(cyl(.42, .42, 1.5, 18), "#5b6a5e", STEEL, {
				x: X - 1.3,
				y: .95,
				z: Z,
				rz: Math.PI / 2
			}).add(cyl(.42, .42, 1.5, 18), "#5b6a5e", STEEL, {
				x: X + 1.3,
				y: .95,
				z: Z,
				rz: Math.PI / 2
			}).add(ring(.46, .08, 18), "#3a4048", STEEL, {
				x: X - 1.9,
				y: .95,
				z: Z,
				ry: Math.PI / 2
			}).add(ring(.46, .08, 18), "#3a4048", STEEL, {
				x: X + 1.9,
				y: .95,
				z: Z,
				ry: Math.PI / 2
			}).add(rbox(.7, .5, .1, .03), "#22262c", STEEL, {
				x: X,
				y: 1.35,
				z: Z + 1.12
			}).add(rbox(.5, .3, .05, .02), "#3a0f0a", glow(.4), {
				x: X,
				y: 1.38,
				z: Z + 1.18
			}).add(rbox(.5, .3, .7, .06), "#a83226", PAINT, {
				x: X + 1.5,
				y: .47,
				z: Z + 1.35,
				ry: .4
			});
		});
		at("N", (x, z) => {
			for (const s of [-1, 1]) b.add(cyl(.06, .06, 2.4, 8), "#5b626e", STEEL, {
				x: x + s * .9,
				y: 1.2,
				z
			});
			b.add(rbox(2, 1.3, .12, .04), "#3a2c20", PAINT, {
				x,
				y: 1.6,
				z
			});
			for (let i = 0; i < 10; i++) b.add(rbox(.3, .38, .02, .005), [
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
			a.group.add(sign({
				text: "LIGHTS OUT 6 TO 9",
				sub: "THANK YOU FOR COMPUTING",
				color: "#ffd45a",
				w: 2.4,
				h: .66,
				box: true
			}, x, 2.7, z + .05, 1));
		});
		at("E", (x, z) => {
			b.add(rbox(1.5, 2.3, 1.1, .12), "#1d3b52", PAINT, {
				x,
				y: 1.17,
				z
			}).add(rbox(.95, 1.4, .06, .04), "#bfeaff", glow(1.3), {
				x: x - .17,
				y: 1.45,
				z: z + .55
			});
			for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) b.add(cyl(.07, .07, .24, 10, .02), [
				"#d6452e",
				"#e8e2d0",
				"#2c7f6a"
			][(r + c) % 3], PAINT, {
				x: x - .5 + c * .22,
				y: 1.02 + r * .42,
				z: z + .62
			});
			b.add(rbox(.8, .22, .08, .03), "#0a0d12", RUBBER, {
				x: x - .17,
				y: .42,
				z: z + .55
			}).add(rbox(.16, .24, .05, .02), "#49e2ff", glow(2.6), {
				x: x + .52,
				y: 1.5,
				z: z + .56
			});
			a.group.add(halo(4, "#1d5a72", x, 1.5, z + .8));
		});
		at("K", (x, z) => {
			const X = x + 1;
			b.add(rbox(3.7, 1.9, 1.9, .12), "#7a4a26", PAINT, {
				x: X - .1,
				y: 1.35,
				z
			}).add(rbox(1, 1.3, 1.8, .2), "#8d9199", PAINT, {
				x: X + 2.1 - .4,
				y: .95,
				z
			});
			for (const [dx, dz] of [
				[-1.2, .95],
				[1.4, .95],
				[-1.2, -.95],
				[1.4, -.95]
			]) b.add(ring(.3, .13, 16), "#16171b", RUBBER, {
				x: X + dx,
				y: .33,
				z: z + dz
			});
			a.group.add(sign({
				text: "ON ITS WAY",
				color: "#ffc75a",
				w: 2.4,
				h: .6
			}, X - .2, 1.6, z + .98, .7));
		});
		at("C", (x, z) => {
			b.add(rbox(1.1, 1.9, .8, .06), "#5b6a5e", PAINT, {
				x,
				y: .95,
				z
			}).add(cyl(.26, .26, .08, 22), "#e8e2d0", glow(.35), {
				x,
				y: 1.35,
				z: z + .42,
				rx: Math.PI / 2
			}).add(rbox(.04, .2, .02, .005), "#a83226", PAINT, {
				x,
				y: 1.4,
				z: z + .48,
				rz: .6
			}).add(cyl(.07, .07, 3, 8), "#5b626e", STEEL, {
				x,
				y: 3,
				z
			});
		});
		at("W", (x, z) => {
			b.add(cyl(.42, .36, .85, 18), "#6b3a26", STEEL, {
				x: x + 1.25,
				y: .43,
				z: z + .2
			}).add(cyl(.34, .34, .06, 16), "#ff7a2e", glow(3.2), {
				x: x + 1.25,
				y: .86,
				z: z + .2
			}).add(rbox(1, .36, .8, .06), "#6a4a2c", PAINT, {
				x,
				y: .2,
				z
			});
			a.group.add(halo(4.4, "#8a4214", x + 1.25, 1.1, z + .4));
			const sal = new Walker(person(LOOKS.sal));
			sal.sit = true;
			sal.place(x, .1, z + .12, .35);
			this.extras.push(sal);
		});
		at("H", (x, z) => {
			b.add(cyl(.95, .95, .08, 30, .02), "#30343c", STEEL, {
				x,
				y: .05,
				z
			}).add(ring(.95, .07, 30), "#c79a1c", PAINT, {
				x,
				y: .07,
				z,
				rx: Math.PI / 2
			}).add(ring(.16, .035, 14), "#aab2bd", CHROME, {
				x,
				y: .16,
				z
			});
			for (let i = 0; i < 4; i++) b.add(rbox(1.3, .03, .07, .01), "#1b1e24", STEEL, {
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
			b.add(rbox(.6, 1.2, .4, .05), "#5b6a5e", PAINT, {
				x: p.x,
				y: .6,
				z: p.z
			}).add(cyl(.02, .02, .5, 6), "#aab2bd", CHROME, {
				x: p.x + .4,
				y: .95,
				z: p.z
			}).add(ring(.1, .03, 12), "#d6452e", PAINT, {
				x: p.x + .4,
				y: .62,
				z: p.z
			});
		}
		const gp = g.at("G");
		a.group.add(sign({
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
		b.add(rbox(.9, 2, .7, .05), "#3b5a6e", PAINT, {
			x: l.x,
			y: 1,
			z: l.z - .4
		}).add(rbox(.3, .12, .03, .01), "#e8e2d0", PAINT, {
			x: l.x,
			y: 1.6,
			z: l.z - .03
		}).add(rbox(.05, .2, .05, .01), "#aab2bd", CHROME, {
			x: l.x + .32,
			y: 1,
			z: l.z - .02
		});
		this.read("L", "locker", "Open", L.locker);
		const k = g.at("k");
		b.add(rbox(1, .7, .7, .06), "#d8dde4", PAINT, {
			x: k.x - .2,
			y: .35,
			z: k.z
		}).add(rbox(.1, .36, .03, .01), "#d6452e", glow(.8), {
			x: k.x - .2,
			y: .38,
			z: k.z + .36
		}).add(rbox(.36, .1, .03, .01), "#d6452e", glow(.8), {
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
		b.add(cyl(.3, .42, 1.1, 18), "#5b6a5e", STEEL, {
			x: y.x,
			y: .55,
			z: y.z
		}).add(cyl(.06, .06, .6, 8), "#aab2bd", CHROME, {
			x: y.x,
			y: 1.35,
			z: y.z
		});
		const wheel = new PropBuilder().add(ring(.6, .07, 28), "#d6452e", PAINT, { rx: Math.PI / 2 }).add(rbox(1.15, .07, .09, .02), "#d6452e", PAINT).add(rbox(.09, .07, 1.15, .02), "#d6452e", PAINT).build("#ffb06a", .4);
		wheel.position.set(y.x, 1.5, y.z);
		a.group.add(wheel);
		this.wheel = wheel;
		a.group.add(sign({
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
		a.group.add(sign({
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
		b.add(rbox(1.7, 2.3, .3, .06), "#33383f", STEEL, {
			x: z.x,
			y: 1.55,
			z: z.z - 2.85
		}).add(rbox(1.1, .5, .3, .06), "#5a4330", PAINT, {
			x: z.x,
			y: .25,
			z: z.z
		}).add(cable([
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
		for (const s of [-1, 1]) b.add(rbox(.16, .5, .14, .03), "#c98a3a", CHROME, {
			x: z.x + s * .4,
			y: 2.2,
			z: z.z - 2.62
		}).add(rbox(.16, .3, .14, .03), "#c98a3a", CHROME, {
			x: z.x + s * .4,
			y: 1.1,
			z: z.z - 2.62
		});
		a.group.add(sign({
			text: "BY HAND ONLY",
			color: "#ffc75a",
			w: 1.7,
			h: .4,
			box: true
		}, z.x, 2.95, z.z - 2.6, 1));
		const lever = new PropBuilder().add(rbox(.09, 1.1, .09, .02), "#c98a3a", CHROME, {
			x: -.4,
			y: .5
		}).add(rbox(.09, 1.1, .09, .02), "#c98a3a", CHROME, {
			x: .4,
			y: .5
		}).add(cyl(.08, .08, 1.3, 14), "#d6452e", PAINT, {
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
		]) b.add(cyl(.34 * s, .34 * s, .95 * s, 18), "#23516b", PAINT, {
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
	canSend() {
		return !this.human && this.save.at === "drain" && !!this.area?.plates.size && !this.latched;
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
		const free = ["p", "q"].filter((id) => {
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
		if (!this.area.plates.size || this.latched) return;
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
		a.update(t, dt);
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
		focus(me.pos.x, Math.max(0, me.pos.y), me.pos.z, this.save.at !== "yard" || !this.sky);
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
	/** After half a minute without progress, a nudge towards the answer. */
	help2() {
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
	hull: 330,
	output: 34,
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
	if (n === "drain") drainSet();
	place(n);
};
/** The three robots come down from the van one after another. */
E.drop = (f) => {
	const t = f.t;
	[
		"jack",
		"kettle",
		"patch"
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
