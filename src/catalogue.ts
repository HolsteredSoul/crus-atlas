import supplements from '../assets/supplements.json';
import tissuePalette from './tissue-palette.json';
export type PartType = 'bone'|'cartilage'|'joint'|'muscle'|'tendon'|'ligament'|'fascia'|'nerve'|'vessel'|'bursa'|'retinaculum'|'skin'|'sheath';
export type Compartment = 'anterior'|'lateral'|'superficial_posterior'|'deep_posterior'|'knee'|'ankle'|'foot'|'neurovascular'|'none'|'posterior'|'elbow'|'wrist'|'hand';
export type Representation = 'source_mesh'|'source_partition'|'authored_reconstruction'|'derived_illustration';
export interface Provenance { kind:Representation; source:string; references:string[]; review:string; }
export interface Part {
  id: string; displayName: string; latinName?: string; type: PartType; compartment: Compartment;
  laterality: 'right'; group: string; parentGroup: string;
  provenance?:Provenance; colourTissue?:PartType; defaultHidden?:boolean;
  attachments?: {origin: string; insertion: string}; action: string; description: string; wikiUrl?: string;
  teachingReferences?: {title:string;url:string}[]; coverage?:string;
}
export const compartmentNames: Record<Compartment,string> = {anterior:'Anterior',lateral:'Lateral',superficial_posterior:'Superficial posterior',deep_posterior:'Deep posterior',knee:'Knee',ankle:'Ankle',foot:'Foot',neurovascular:'Neurovascular',none:'Supporting structures',posterior:'Posterior',elbow:'Elbow',wrist:'Wrist',hand:'Hand'};
export const typeNames: Record<PartType,string> = {bone:'Bones',cartilage:'Cartilage',joint:'Joints',muscle:'Muscles',tendon:'Tendons',ligament:'Ligaments',fascia:'Fascia & compartments',nerve:'Nerves',vessel:'Vessels',bursa:'Bursae',retinaculum:'Retinacula',skin:'Skin',sheath:'Tendon sheaths'};
const p = (id:string,displayName:string,type:PartType,compartment:Compartment,origin:string,insertion:string,action:string,description='',latinName?:string):Part => ({id,displayName,type,compartment,laterality:'right',group:compartmentNames[compartment],parentGroup:typeNames[type],attachments:{origin,insertion},action,description:description || action,latinName,wikiUrl:`https://en.wikipedia.org/wiki/${encodeURIComponent(displayName.replaceAll(' ','_'))}`});
export const catalogue: Part[] = [
  p('tibia','Tibia','bone','none','Not applicable — bone','Not applicable — bone','Transfers load from the knee to the talus.','The medial, weight-bearing bone of the crus. The anterior crest and medial malleolus are palpable.','Tibia'),
  p('fibula','Fibula','bone','none','Not applicable — bone','Not applicable — bone','Provides muscle attachments and lateral ankle stability.','The lateral bone of the crus. Its distal end forms the lateral malleolus.','Fibula'),
  p('femur_distal','Distal femur','bone','knee','Femoral shaft; cropped proximally','Not applicable — bone','Forms the femoral side of the knee.','Distal shaft and both condyles; the proximal femur is outside this atlas.'),
  p('patella','Patella','bone','knee','Within quadriceps tendon','Patellar ligament to tibial tuberosity','Increases the mechanical advantage of knee extension.'),
  p('talus','Talus','bone','ankle','Not applicable — bone','Not applicable — bone','Transfers load between the leg and hindfoot.'),
  p('calcaneus','Calcaneus','bone','foot','Not applicable — bone','Achilles attaches posteriorly','Forms the heel and provides the Achilles lever arm.'),
  p('navicular','Navicular','bone','foot','Not applicable — bone','Primary tibialis posterior attachment','Supports the medial longitudinal arch.'),
  p('medial_cuneiform','Medial cuneiform','bone','foot','Not applicable — bone','Tibialis anterior and fibularis longus attachments','Contributes to the medial midfoot.'),
  p('metatarsal_1','First metatarsal','bone','foot','Not applicable — bone','TA and fibularis longus attach to base','Supports the medial forefoot.'),
  p('metatarsal_5','Fifth metatarsal','bone','foot','Not applicable — bone','Fibularis brevis attaches to base','Provides the lateral forefoot landmark.'),
  p('knee_joint','Knee joint','joint','knee','Femoral condyles','Tibial plateau and patella','Permits flexion, extension and coupled rotation.'),
  p('tibfib_proximal','Proximal tibiofibular joint','joint','knee','Lateral tibial condyle','Fibular head','Allows small gliding movements.'),
  p('tibfib_distal','Distal tibiofibular joint','joint','ankle','Distal tibial incisura','Distal fibula','Maintains the ankle mortise as a fibrous syndesmosis.'),
  p('talocrural','Talocrural joint','joint','ankle','Tibia and fibula','Talar trochlea','Permits ankle dorsiflexion and plantarflexion.'),
  p('subtalar','Subtalar joint','joint','foot','Talus','Calcaneus','Contributes to hindfoot inversion and eversion.'),
  p('tibial_cartilage','Tibial articular cartilage','cartilage','knee','Tibial plateau','Not applicable — articular surface','Provides a low-friction load-bearing surface.'),
  p('tibialis_anterior','Tibialis anterior','muscle','anterior','Lateral tibial condyle, proximal lateral tibia and interosseous membrane','Medial cuneiform and base of first metatarsal','Dorsiflexes and inverts the foot.','The prominent muscle immediately lateral to the tibial crest.','Musculus tibialis anterior'),
  p('extensor_hallucis_longus','Extensor hallucis longus','muscle','anterior','Middle anterior fibula and interosseous membrane','Dorsal base of distal phalanx of hallux','Extends the great toe and dorsiflexes the ankle.'),
  p('extensor_digitorum_longus','Extensor digitorum longus','muscle','anterior','Lateral tibial condyle, anterior fibula and interosseous membrane','Extensor expansions of toes 2–5','Extends the lateral four toes and dorsiflexes the ankle.'),
  p('fibularis_tertius','Fibularis tertius','muscle','anterior','Distal anterior fibula','Dorsal base of fifth metatarsal','Dorsiflexes and assists eversion.','An anterior-compartment muscle despite its fibularis name; variably absent.'),
  p('fibularis_longus','Fibularis longus','muscle','lateral','Fibular head and proximal lateral fibula','Plantar medial cuneiform and base of first metatarsal','Everts and weakly plantarflexes the foot; supports the arch.'),
  p('fibularis_brevis','Fibularis brevis','muscle','lateral','Distal lateral fibula','Tuberosity at base of fifth metatarsal','Everts and weakly plantarflexes the foot.'),
  p('gastrocnemius_medial','Gastrocnemius · medial head','muscle','superficial_posterior','Posterior femur superior to medial condyle','Posterior calcaneus through Achilles tendon','Plantarflexes the ankle and flexes the knee.'),
  p('gastrocnemius_lateral','Gastrocnemius · lateral head','muscle','superficial_posterior','Lateral femoral condyle','Posterior calcaneus through Achilles tendon','Plantarflexes the ankle and flexes the knee.'),
  p('soleus','Soleus','muscle','superficial_posterior','Posterior fibular head/proximal shaft, soleal line of tibia and tendinous arch','Posterior calcaneus through Achilles tendon','Plantarflexes the ankle; contributes to postural control.','Lies deep to gastrocnemius, within the superficial posterior compartment.'),
  p('plantaris','Plantaris','muscle','superficial_posterior','Inferior lateral supracondylar line of femur','Posterior calcaneus, with variable tendon course','Weakly assists knee flexion and ankle plantarflexion.','Small, variable muscle and slender tendon; an uncommon cause of tennis-leg symptoms.'),
  p('popliteus','Popliteus','muscle','deep_posterior','Lateral femoral condyle and lateral meniscus connection','Posterior tibia above the soleal line','Unlocks the knee through tibial medial rotation or femoral lateral rotation.'),
  p('tibialis_posterior','Tibialis posterior','muscle','deep_posterior','Posterior tibia, fibula and interosseous membrane','Navicular tuberosity and expansions to adjacent tarsals/metatarsals','Inverts and plantarflexes the foot; supports the medial arch.'),
  p('flexor_digitorum_longus','Flexor digitorum longus','muscle','deep_posterior','Posterior tibia below the soleal line','Plantar bases of distal phalanges of toes 2–5','Flexes the lateral four toes and assists plantarflexion.'),
  p('flexor_hallucis_longus','Flexor hallucis longus','muscle','deep_posterior','Distal posterior fibula and interosseous membrane','Plantar base of distal phalanx of hallux','Flexes the great toe and assists plantarflexion.'),
  p('achilles','Achilles tendon','tendon','superficial_posterior','Gastrocnemius and soleus aponeuroses','Middle posterior surface of calcaneus','Transmits calf force for ankle plantarflexion.','The calcaneal tendon. Midportion and insertional regions are distinct clinical landmarks.','Tendo calcaneus'),
  p('tp_tendon','Tibialis posterior tendon','tendon','deep_posterior','Tibialis posterior muscle','Navicular tuberosity with broad plantar expansions','Transmits inversion and medial arch support behind the medial malleolus.'),
  p('fl_tendon','Fibularis longus tendon','tendon','lateral','Fibularis longus muscle','Plantar medial cuneiform and first metatarsal base','Passes behind the lateral malleolus and crosses the plantar foot.'),
  p('fb_tendon','Fibularis brevis tendon','tendon','lateral','Fibularis brevis muscle','Fifth metatarsal base','Passes anterior to longus behind the lateral malleolus.'),
  p('ta_tendon','Tibialis anterior tendon','tendon','anterior','Tibialis anterior muscle','Medial cuneiform and first metatarsal base','Crosses the anterior ankle to transmit dorsiflexion and inversion.'),
  p('atfl','Anterior talofibular ligament','ligament','ankle','Anterior lateral malleolus','Lateral talar neck','Restrains anterior talar translation and inversion in plantarflexion.','ATFL — commonly the first ligament involved in an inversion ankle sprain.'),
  p('cfl','Calcaneofibular ligament','ligament','ankle','Tip of lateral malleolus','Lateral calcaneus','Resists hindfoot inversion across ankle and subtalar joints.'),
  p('ptfl','Posterior talofibular ligament','ligament','ankle','Malleolar fossa of distal fibula','Posterolateral talus','Restrains posterior talar translation.'),
  p('deltoid','Deltoid ligament complex','ligament','ankle','Medial malleolus','Talus, calcaneus and navicular','Resists eversion and supports medial ankle stability.','Source tibionavicular, tibiocalcaneal and posterior tibiotalar components. The interpreted deep anterior tibiotalar band is separately selectable. Tibiospring remains unresolved; this is an incomplete complex.'),
  p('syndesmosis','Syndesmotic ligaments','ligament','ankle','Distal tibia','Distal fibula','Resist separation and external rotation at the ankle mortise.','Source anterior, posterior and transverse tibiofibular ligaments. The distal interosseous ligament is not represented: its footprint and thickened transition could not be resolved in this source. The shaft interosseous membrane is a separate layer.'),
  p('anterior_compartment','Anterior compartment envelope','fascia','anterior','Crural fascia, tibia, interosseous membrane and anterior septum','Not applicable — fascial envelope','Encloses the dorsiflexors and toe extensors.'),
  p('lateral_compartment','Lateral compartment envelope','fascia','lateral','Crural fascia, fibula and intermuscular septa','Not applicable — fascial envelope','Encloses fibularis longus and brevis.'),
  p('superficial_posterior_compartment','Superficial posterior envelope','fascia','superficial_posterior','Crural fascia and transverse intermuscular septum','Not applicable — fascial envelope','Encloses gastrocnemius, soleus and plantaris.'),
  p('deep_posterior_compartment','Deep posterior envelope','fascia','deep_posterior','Tibia, fibula, interosseous membrane and transverse septum','Not applicable — fascial envelope','Encloses the deep flexors, tibialis posterior and popliteus.'),
  p('common_fibular_nerve','Common fibular nerve','nerve','neurovascular','Sciatic nerve','Superficial and deep fibular nerve branches','Supplies the anterior and lateral compartments through its branches.','Winds around the fibular neck; also called the common peroneal nerve.'),
  p('retrocalcaneal_bursa','Retrocalcaneal bursa','bursa','ankle','Between anterior Achilles and posterosuperior calcaneus','Not applicable — bursa','Reduces friction between Achilles and calcaneus.'),
  p('superior_fibular_retinaculum','Ankle retinaculum · source label disputed','retinaculum','ankle','Attachment identity unresolved in this source','Attachment identity unresolved in this source','Anatomical function is not assigned while the source identity is unresolved.','The source calls this Superior fibular retinaculum, but its connected sheet spans the anterior ankle rather than remaining retromalleolar. Retained under its historical ID for review; it is not accepted as a correctly identified superior fibular retinaculum.'),
];
for (const [id,name] of [['cuboid','Cuboid'],['intermediate_cuneiform','Intermediate cuneiform'],['lateral_cuneiform','Lateral cuneiform'],['metatarsal_2','Second metatarsal'],['metatarsal_3','Third metatarsal'],['metatarsal_4','Fourth metatarsal'],['sesamoids','Hallux sesamoids']]) {
 catalogue.push(p(id,name,'bone','foot','Not applicable — bone','Articulates with adjacent foot bones','Contributes to foot support and motion.','Source-derived right foot geometry from Z-Anatomy.'));
}
for(let toe=1;toe<=5;toe++)for(const segment of ['proximal','middle','distal']){
 if(toe===1&&segment==='middle')continue;
 catalogue.push(p(`toe_${toe}_${segment}`,`${segment[0].toUpperCase()+segment.slice(1)} phalanx · toe ${toe}`,'bone','foot','Not applicable — bone','Toe joints and flexor/extensor attachments','Contributes to toe motion and load transfer.','Source-derived phalanx; toe 1 is the hallux.'));
}
catalogue.push(
 {
  ...p('extensor_digitorum_brevis','Extensor digitorum brevis','muscle','foot',
   'Upper outer surface of the calcaneus (heel bone). This is the main bony attachment.',
   'Joins the extensor expansions of toes 2–4: tendon structures on the upper side of those toes, shared with the long toe extensor.',
   'Helps straighten toes 2–4. Compare it with the separately listed extensor hallucis brevis, which straightens the great toe.',
   'A short toe-extensor muscle on the upper side of the foot. Its main bony origin is on the upper outer heel bone. In this atlas, the short extensor going to the great toe is listed separately as extensor hallucis brevis.'),
  coverage:'Extensor hallucis brevis and the long toe-extensor tendon are separate selections. Fine extensor expansions are not separately selectable, and complete extensor-hood anatomy has not been established in these source surfaces.',
  teachingReferences:[
   {title:'Texas Tech · Foot anatomy: separate EDB and EHB entries',url:'https://anatomy.ttuhscep.edu/musculoskeletal_system/leg_tables.html'},
   {title:'UAMS · Lower-limb muscles and the EDB/EHB naming convention',url:'https://medicine.uams.edu/neuroscience/education/medical-school-courses/human-structure-module/anatomy-tables/muscle-tables/muscles-of-the-lower-limb/'}
  ]
 },
 p('extensor_hallucis_brevis','Extensor hallucis brevis','muscle','foot','Intrinsic foot origin; see source anatomy','Digital tendons and phalanges','Contributes to coordinated toe motion and foot support.','Intrinsic foot muscle shown using the source anatomy mesh.'),
 {
  ...p('abductor_hallucis','Abductor hallucis','muscle','foot',
   'Inner part of the heel bone’s tuberosity, with attachments to the flexor retinaculum and plantar aponeurosis.',
   'Inner side of the base of the great toe’s proximal phalanx, through the medial sesamoid complex. The proximal phalanx is the first of the great toe’s two bones.',
   'Moves the great toe away from the second toe and helps bend it at its base joint. These movements are called abduction and metatarsophalangeal flexion. It also helps support the inner longitudinal arch.',
   'This muscle runs along the inner, or medial, edge of the sole, from the heel toward the great toe. “Hallux” means great toe. Follow this side of the foot to connect the muscle’s name with its location.'),
  coverage:'The flexor retinaculum is named as a typical attachment but has no separate mesh in this atlas. The muscle’s source surfaces do not independently validate precise attachment boundaries.',
  teachingReferences:[
   {title:'UAMS · Abductor hallucis location and action',url:'https://medicine.uams.edu/neuroscience/education/medical-school-courses/human-structure-module/anatomy-tables/muscle-tables/muscles-of-the-lower-limb/'},
   {title:'Loyola LUMEN · Abductor hallucis attachments and function',url:'https://www.meddean.luc.edu/lumen/meded/grossanatomy/dissector/mml/abhf.htm'},
   {title:'NCBI Bookshelf · Foot muscles',url:'https://www.ncbi.nlm.nih.gov/books/NBK539705/'}
  ]
 },
 p('flexor_digitorum_brevis','Flexor digitorum brevis','muscle','foot','Intrinsic foot origin; see source anatomy','Digital tendons and phalanges','Contributes to coordinated toe motion and foot support.','Intrinsic foot muscle shown using the source anatomy mesh.'),
 p('foot_interossei','Dorsal interossei of foot','muscle','foot','Intrinsic foot origin; see source anatomy','Digital tendons and phalanges','Contributes to coordinated toe motion and foot support.','Intrinsic foot muscle shown using the source anatomy mesh.'),
 {
  ...p('foot_lumbricals','Lumbricals of foot · partial source','muscle','foot',
   'Typical anatomy: tendons of flexor digitorum longus in the sole.',
   'Typical anatomy: medial sides of the extensor expansions of toes 2–5, the tendon sheets on top of the toes. Fine attachments of this source course remain unverified.',
   'As an anatomical group, lumbricals bend toes 2–5 at their base (metatarsophalangeal) joints and help straighten the interphalangeal joints within the toes.',
   'This partial source entry shows one narrow course on the inner side of the second metatarsal/toe region. Typical anatomy has four lumbricals linking the long toe-flexor tendons with the toe extensor expansions.'),
  coverage:'The source object “Lumbrical muscles of foot.r” contains one connected component and does not demonstrate the full four-lumbrical arrangement. Individual muscle identity and fine digital attachments remain unverified; one connected component does not identify a particular lumbrical.',
  wikiUrl:'https://www.jstage.jst.go.jp/article/ofaj1936/69/2-3/69_77/_article/-char/en',
  teachingReferences:[
   {title:'Oukouchi et al. · Lumbrical and interosseous insertions in 25 feet',url:'https://www.jstage.jst.go.jp/article/ofaj1936/69/2-3/69_77/_article/-char/en'},
   {title:'UAMS · Lumbrical attachments and toe-joint actions',url:'https://medicine.uams.edu/neuroscience/education/medical-school-courses/human-structure-module/anatomy-tables/muscle-tables/muscles-of-the-lower-limb/'},
   {title:'Chandrupatla et al. · Normal four-lumbrical arrangement in anatomical background',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC10231165/'}
  ]
 }
);
for(const entry of supplements){
 const item=p(entry.id,entry.displayName,entry.type as PartType,entry.compartment as Compartment,entry.origin,entry.insertion,entry.action,entry.description);
 if('colourTissue' in entry)item.colourTissue=entry.colourTissue as PartType;
 if('teachingReferences' in entry)item.teachingReferences=entry.teachingReferences as Part['teachingReferences'];
 if('coverage' in entry)item.coverage=entry.coverage as string;
 if('references' in entry)item.provenance={kind:'source_mesh',source:'Z-Anatomy / BodyParts3D',references:[...(entry.references as string[]),'https://github.com/Z-Anatomy/Models-of-human-anatomy'],review:'Source geometry; technical and reference review only, not independent anatomical validation.'};
 if('provenance' in entry){item.provenance=entry.provenance as Provenance;item.wikiUrl=item.provenance.references[0];}
 catalogue.push(item);
}
export const byId = new Map(catalogue.map(part => [part.id,part]));
export const palette:Record<PartType,string> = tissuePalette;
export const partOpacity=(part:Part)=>part.id.endsWith('_compartment')?.18:part.type==='fascia'?.65:part.type==='sheath'?.55:part.type==='joint'?.38:1;
export const hiddenByDefault=(part:Part)=>part.defaultHidden??(['fascia','joint','sheath'].includes(part.type)||part.id==='tibial_cartilage');
for(const part of catalogue){
 if(part.id==='superior_fibular_retinaculum'){part.defaultHidden=true;part.wikiUrl=undefined;}
 const kind:Representation=part.id.endsWith('_compartment')||part.type==='joint'?'derived_illustration':['ta_tendon','tp_tendon','fl_tendon','fb_tendon','tibialis_anterior','tibialis_posterior','fibularis_longus','fibularis_brevis','tibial_cartilage',...supplements.flatMap(e=>'splitFrom' in e?[e.id,String(e.splitFrom)]:'partitionFrom' in e?[e.id,String(e.partitionFrom)]:[])].includes(part.id)?'source_partition':'source_mesh';
 part.provenance??={kind,source:'Z-Anatomy / BodyParts3D',references:['https://github.com/Z-Anatomy/Models-of-human-anatomy'],review:'Technical review only; independent anatomical validation pending.'};
 if(part.id==='superior_fibular_retinaculum')part.provenance.review='Source identity disputed after location review. Hidden by default; retained for source inspection, not accepted as an identified superior fibular retinaculum.';
}
