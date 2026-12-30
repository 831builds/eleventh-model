// The game already carries three.js, so the prologue borrows its classes instead of loading a second copy.
const T = (window as any).eleventh.three;
export const { Group, Mesh, Vector2, Vector3, Color, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, BoxGeometry, PointLight, DirectionalLight, PerspectiveCamera, FogExp2, Scene } = T;
