import { CylinderGeometry, TorusGeometry, BoxGeometry } from "three";
import { Mesh, MeshStandardMaterial, Object3D } from "three";
export function styleAvatar<T extends Object3D>(model: T) {
  const palette: Record<string, string> = {
    Skin: "#f0c4a8",
    Espresso: "#201b20",
    Petrol: "#122942",
    Tangerine: "#ff7038",
    Denim: "#202938",
    Canvas: "#f4eee5",
    Warm: "#c98979",
  };
  model.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    const tint = (material: MeshStandardMaterial) => {
      const copy = material.clone();
      const key = Object.keys(palette).find((k) =>
        material.name.toLowerCase().startsWith(k.toLowerCase()),
      );
      if (key && copy.color) copy.color.set(palette[key]);
      return copy;
    };
    node.material = Array.isArray(node.material)
      ? node.material.map(tint)
      : tint(node.material);
  });
  // The GLB's head bone tracks every wave and flight animation.
  const head = model.getObjectByName("head");
  if (head && !head.getObjectByName("Flight headset")) {
    const shell = new MeshStandardMaterial({color:"#13243a",metalness:0.48,roughness:0.34});
    const glow = new MeshStandardMaterial({color:"#7cefff",emissive:"#24bdda",emissiveIntensity:1.25});
    const copper = new MeshStandardMaterial({color:"#ff8346",metalness:0.28});
    for (const side of [-1,1]) {
      const cup = new Mesh(new CylinderGeometry(.158,.158,.126,32),shell);
      cup.name="Flight headset";
      cup.position.set(side*.498,.30,.015);
      cup.rotation.z=-side*Math.PI/2;
      const rim=new Mesh(new TorusGeometry(.123,.018,8,32),copper);
      rim.rotation.x=Math.PI/2;
      rim.position.y=.065;
      const light=new Mesh(new CylinderGeometry(.071,.071,.014,24),glow);
      light.position.y=.069;
      cup.add(rim,light);
      head.add(cup);
    }
    const arm = new Mesh(new BoxGeometry(.03,.029,.37),shell);
    arm.position.set(-.49,.205,.202);
    arm.rotation.x=.35;
    const mic = new Mesh(new BoxGeometry(.18,.052,.063),shell);
    mic.position.set(-.414,.14,.375);
    const led = new Mesh(new BoxGeometry(.035,.024,.012),glow);
    led.position.set(-.36,.14,.409);
    head.add(arm,mic,led);
  }
  return model;
}
