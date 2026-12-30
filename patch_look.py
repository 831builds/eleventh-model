# Run by patch.py: surfaces can take their picture from where they are in the world, and everything can be lit by lamps that are painted.
sub('var r7 = null;', '''// lamps painted into one picture that every surface looks up. The story fills it in; in a fight it is off.
var LITE = { uLit: { value: null }, uLitBox: { value: [0, 0, 1, 1] }, uLitOn: { value: 0 } };
var r7 = null;''')
sub('uRim: { value: new q(e).multiplyScalar(t) } },', 'uRim: { value: new q(e).multiplyScalar(t) }, uWorldUv: { value: 0 } },')
sub('      (Object.assign(e.uniforms, n),', '      (Object.assign(e.uniforms, n, LITE),')
sub('attribute vec4 aPbr;\nvarying vec4 vPbr;`,', 'attribute vec4 aPbr;\nvarying vec4 vPbr;\nvarying vec3 vW;\nuniform float uWorldUv;`,')
sub('vPbr = aPbr;`,\n          )),', '''vPbr = aPbr;
if (uWorldUv > 0.0) { vec3 an = abs(normal); vec2 wq = (an.y > 0.6 ? position.xz : an.x > an.z ? position.zy : position.xy) * uWorldUv; vMapUv = wq; vRoughnessMapUv = wq; vNormalMapUv = wq; }`,
          )
          .replace(`#include <project_vertex>`, `#include <project_vertex>
vW = (modelMatrix * vec4(transformed, 1.0)).xyz;`)),''')
sub('uniform float uGlow;\nuniform vec3 uRim;`,\n          )', '''uniform float uGlow;
uniform vec3 uRim;
varying vec3 vW;
uniform float uWorldUv, uLitOn;
uniform sampler2D uLit;
uniform vec4 uLitBox;`,
          )
          .replace(`#include <normal_fragment_maps>`, `vec3 mapN = texture2D(normalMap, vNormalMapUv).xyz * 2.0 - 1.0; mapN.xy *= normalScale * (uWorldUv > 0.0 ? vPbr.w : 1.0); normal = normalize(tbn * mapN);`)''')
sub('        totalEmissiveRadiance += vColor.rgb * vPbr.z * uGlow + uFlash;`,', '''        totalEmissiveRadiance += vColor.rgb * vPbr.z * uGlow + uFlash;
        if (uLitOn > 0.0) { vec2 lq = (vW.xz - uLitBox.xy) / uLitBox.zw; totalEmissiveRadiance += diffuseColor.rgb * texture2D(uLit, vec2(lq.x, 1.0 - lq.y)).rgb * min(uLitOn, 2.6) * mix(0.75, 0.35, clamp(vW.y / 4.0, 0.0, 1.0)); }`,''')
sub('    { material: r, uniforms: n }\n', '    (r.userData.u = n),\n    { material: r, uniforms: n }\n')
