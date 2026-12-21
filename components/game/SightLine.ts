import { Mesh, Group, MeshBasicMaterial, MeshStandardMaterial } from "three";
import { FOLLOW_RADIUS } from "@/lib/game/view";

// Cut a soft-edged window only through foreground scenery. Dithering keeps
// solid depth writes, including on the single merged spaceport mesh.
export function protectSightLine(group: Group) {
  group.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    const m = node.material;
    if (
      !(m instanceof MeshBasicMaterial || m instanceof MeshStandardMaterial) ||
      m.userData.sight ||
      m.transparent
    )
      return;
    m.userData.sight = true;
    m.onBeforeCompile = (shader) => {
      shader.vertexShader =
        "varying vec3 portEye;\n" +
        shader.vertexShader.replace(
          "#include <project_vertex>",
          "#include <project_vertex>\nportEye=mvPosition.xyz;",
        );
      shader.fragmentShader =
        "varying vec3 portEye;\n" +
        shader.fragmentShader.replace(
          "#include <clipping_planes_fragment>",
          `#include <clipping_planes_fragment>
 float depthPort=-portEye.z;
 if(cameraPosition.y + (portEye * mat3(viewMatrix)).y > .24 && depthPort<${FOLLOW_RADIUS - 0.55}){
 float edgePort=length(portEye.xy*vec2(1.28,1.0))/max(depthPort,.01);
 float coverage=smoothstep(.155,.265,edgePort);
 float pattern=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));
 if(pattern>=coverage) discard;
 }`,
        );
    };
    m.needsUpdate = true;
  });
}
