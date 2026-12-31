/** Existing public monochrome assets tinted via multiply, preserving the black
 * backdrop. The older icon catalog lacks named images for a few newer recipes. */
const materialFiles: Readonly<Record<string,string>> = {
  TitanAlloy:"Synth_Alloy.svg", DenseAlloy:"Synth_ConductiveAlloy.svg", Housing:"Synth_ReinforcedHousing.svg",
  Circuitry:"Synth_Circuitry.svg", Focuser:"Synth_Focuser.svg", Booster:"Synth_Booster.svg",
  HardenedProcessor:"Synth_HardenedProcessor.svg", Stabilizer:"Synth_Stabilizer.svg", VoidResistor:"Synth_VoidResistor.svg",
  DenseContainer:"Synth_DenseContainer.svg", Regulator:"Synth_Regulator.svg", NanoFluid:"Synth_NanoFluid.svg",
  Relay:"Synth_Relay.svg", Serum:"Synth_Serum.svg", CombinationMaterial:"Synth_CombinationMaterial.svg",
  ControlSurface:"Synth_ControlSurface.svg", LiminalTincture:"Synth_LiminalTincture.svg", MachGear:"Synth_MachGear.svg",
  GrowthPlating:"Synth_GrowthPlating.svg", Sensor:"Synth_Sensor.svg", CryogenicModulator:"Synth_CryogenicModulator.svg",
  VeilRefractor:"Synth_VeilRefractor.svg", GravityPlate:"Synth_GravityPlate.svg", SuperMaterial:"Synth_SuperMaterial.svg",
};
export const tierColour = (tier:number) => tier===18?"#783ea2":tier===19?"#bcbce5":tier===20?"#578e5c":"#94a3b8";
export const tierTextColour = (tier:number) => tier===18?"#c49ae3":tier===19?"#c8c9ed":tier===20?"#89c293":"#94a3b8";
const tierOf=(id:string)=>Number(id.match(/T(\d+)$/)?.[1]??0);
export function materialName(id:string) { return id.replace(/T\d+$/,"").replace(/([a-z0-9])([A-Z])/g,"$1 $2"); }
export function MaterialIcon({id,size=24}: {id:string;size?:number}) {
  const family=id.replace(/T\d+$/,""), file=materialFiles[family], colour=tierColour(tierOf(id));
  return <span aria-hidden="true" className="inline-grid shrink-0 place-items-center overflow-hidden rounded-sm"
    style={{width:size,height:size,backgroundColor:file?colour:"#0a101a",isolation:"isolate"}}>
    {file?<img src={`${import.meta.env.BASE_URL}images/usi-icons/svg/${file}`} alt="" className="h-full w-full object-contain mix-blend-multiply"/>:
      <span className="font-mono text-[9px] font-semibold" style={{color:colour}} title="Material image not in current icon library">{(family.match(/[A-Z]/g)??[family.slice(0,2)]).slice(0,3).join("")}</span>}
  </span>;
}
export function MaterialLabel({id,name,tierLabel=false,size=24}: {id:string;name?:string;tierLabel?:boolean;size?:number}) {
  return <span className="inline-flex items-center gap-2"><MaterialIcon id={id} size={size}/>
    <span>{name??materialName(id)} {tierLabel&&<span className="text-xs font-medium" style={{color:tierTextColour(tierOf(id))}}>T{tierOf(id)}</span>}</span>
  </span>;
}
export function ModuleIcon({file,active,locked=false}: {file:string;active:boolean;locked?:boolean}) {
  return <span aria-hidden="true" className="inline-grid size-8 shrink-0 overflow-hidden rounded-sm border-2"
    style={{backgroundColor:active?"#3bd6e8":"#fff",borderColor:locked?"#475569":active?"#43b52e":"#e03138",isolation:"isolate"}}>
    <img src={`${import.meta.env.BASE_URL}images/usi-icons/svg/${file}`} alt="" className="size-full object-contain mix-blend-multiply"/>
  </span>;
}
