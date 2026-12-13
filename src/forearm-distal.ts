import type { Condition } from './conditions';

const trauma = {title:'ACR · Imaging after hand and wrist injury',url:'https://www.radiologyinfo.org/en/info/acs-acute-hand-and-wrist-trauma'};
const fractures = {title:'ACR · Suspected fractures after inconclusive X-rays',url:'https://acsearch.acr.org/list/TopicNarrativePdf?topicId=77#page=6'};
const scaphoid = {title:'AAOS · Scaphoid fractures',url:'https://orthoinfo.aaos.org/en/diseases--conditions/scaphoid-fracture-of-the-wrist/'};
const thumbUS = {title:'Ultrasound of the thumb and its tendons',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC5036340/'};
const fingerUS = {title:'Ultrasound of finger tendons and pulleys',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC11558498/'};
const radialPain = {title:'Flexor carpi radialis and other causes of thumb-side wrist pain',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC11331238/'};

export const distalCards: Omit<Condition,'markers'>[] = [
 {
  id:'de_quervain',title:'De Quervain tenosynovitis',shortName:'De Quervain',area:'wrist_hand',region:'Thumb side of wrist',
  kind:'fluid',view:'Lateral',parts:['abductor_pollicis_longus','extensor_pollicis_brevis','radius'],
  mechanism:'Two thumb tendons share a narrow passage at the wrist. Thickening around them can restrict their glide and make grasping or lifting painful.',
  landmarkLabel:'First dorsal compartment',
  landmark:'Follow abductor pollicis longus and extensor pollicis brevis past the radial styloid, the pointed end of the radius on the thumb side.',
  illustration:'The two markers suggest possible fluid around the tendons. The model omits the tendon sheath and any partitions within this passage.',
  ultrasound:'Can show thickening of the band over the tendons and fluid around them. Fluid alone cannot establish the cause of pain.',
  mri:'May show tendon thickening and surrounding swelling. Examination often provides enough information without imaging.',
  lookAlikes:'Thumb-base arthritis and flexor carpi radialis pain can also affect the thumb side of the wrist.',
  sources:[
   {title:'AAOS · De Quervain tenosynovitis',url:'https://orthoinfo.aaos.org/en/diseases--conditions/de-quervains-tendinosis/'},
   thumbUS,{title:'Systematic review · Imaging findings and limitations',url:'https://pubmed.ncbi.nlm.nih.gov/30888457/'},
   {title:'MRI findings in De Quervain tenosynovitis',url:'https://pubmed.ncbi.nlm.nih.gov/8717121/'},radialPain
  ]
 },
 {
  id:'carpal_tunnel',title:'Carpal tunnel syndrome',shortName:'Carpal tunnel',area:'wrist_hand',region:'Palm side of wrist',
  kind:'landmark',view:'Anterior',parts:['flexor_retinaculum','flexor_digitorum_superficialis','flexor_digitorum_profundus','flexor_pollicis_longus'],
  mechanism:'Pressure on the median nerve at the wrist can cause tingling in the thumb, index and middle fingers and the thumb-side half of the ring finger.',
  landmarkLabel:'Roof of the carpal tunnel',
  landmark:'The transverse part of the flexor retinaculum bridges the wrist bones. The median nerve and nine finger and thumb flexor tendons normally pass beneath it.',
  illustration:'The marker identifies the roof region only. The band does not meet all of its usual bony attachments in this model. The median nerve is absent, so its compression cannot be seen.',
  ultrasound:'Can show changes in the median nerve’s shape and size. Assessment also depends on symptoms and examination.',
  mri:'MRI has no routine role in diagnosing carpal tunnel syndrome. It can help investigate another cause, such as a mass.',
  lookAlikes:'Median nerve compression higher in the forearm and irritation of a nerve root in the neck can cause similar symptoms.',
  sources:[
   {title:'AAOS · Carpal tunnel syndrome',url:'https://orthoinfo.aaos.org/en/diseases--conditions/carpal-tunnel-syndrome/'},
   {title:'AAOS · 2024 evidence guideline on imaging',url:'https://www.aaos.org/globalassets/quality-and-practice-resources/carpal-tunnel/carpal-tunnel-2024/cts-cpg.pdf#page=6'},
   {title:'American Family Physician · Other causes of hand symptoms',url:'https://www.aafp.org/afp/2024/0700/carpal-tunnel-syndrome.pdf#page=4'}
  ]
 },
 {
  id:'distal_radius_fracture',title:'Distal radius fracture',shortName:'Distal radius fracture',area:'wrist_hand',region:'Wrist end of radius',
  kind:'fracture',view:'Posterior',parts:['radius','ulna','scaphoid','lunate'],
  mechanism:'A fall onto an outstretched hand can break the broad end of the radius. Some breaks extend into the wrist joint.',
  landmarkLabel:'Distal radius',
  landmark:'Trace the radius toward the hand until it widens above the scaphoid and lunate. The ulna is alongside it on the little-finger side.',
  illustration:'The marker locates an example injury region. The bone remains intact, with no simulated displacement or joint damage.',
  ultrasound:'X-rays are usually the first images. Ultrasound can examine associated tendon injuries but cannot reliably exclude a fracture.',
  mri:'Can reveal a fracture that is hard to see on initial X-rays and show associated soft-tissue injury.',
  lookAlikes:'A scaphoid fracture or wrist sprain may cause similar pain after a fall. Injuries can occur together.',
  sources:[
   {title:'AAOS · Distal radius fractures',url:'https://orthoinfo.aaos.org/en/diseases--conditions/distal-radius-fractures-broken-wrist/'},
   scaphoid,trauma,fractures
  ]
 },
 {
  id:'scaphoid_fracture',title:'Scaphoid waist fracture',shortName:'Scaphoid fracture',area:'wrist_hand',region:'Thumb side of wrist',
  kind:'fracture',view:'Posterior',parts:['scaphoid','radius','trapezium'],
  mechanism:'Landing on the palm can fracture the scaphoid. Its narrow middle, called the waist, is a common site.',
  landmarkLabel:'Scaphoid and anatomical snuffbox',
  landmark:'The scaphoid lies beneath the hollow between thumb tendons on the back of the wrist, just beyond the radius.',
  illustration:'The marker indicates the waist region. It cannot show fracture depth, blood supply or healing.',
  ultrasound:'A normal scan cannot reliably exclude a scaphoid fracture. Even initial X-rays can miss one.',
  mri:'Can reveal a hidden fracture after inconclusive X-rays. CT can help show whether the fragments have shifted.',
  lookAlikes:'A wrist sprain or distal radius fracture can cause similar pain. Tenderness in the hollow alone cannot distinguish them.',
  sources:[scaphoid,fractures,trauma]
 },
 {
  id:'thumb_cmc',title:'Thumb-base osteoarthritis',shortName:'Thumb CMC arthritis',area:'wrist_hand',region:'Base of thumb',
  kind:'landmark',view:'Lateral',parts:['metacarpal_1','trapezium'],
  transparentParts:['metacarpal_1'],
  mechanism:'Cartilage loss at the first carpometacarpal (CMC) joint can make pinching, gripping or turning a key painful.',
  landmarkLabel:'First carpometacarpal joint',
  landmark:'Follow the first metacarpal from the thumb knuckle toward the wrist. Its base meets the trapezium at a mobile saddle joint.',
  illustration:'The marker shows the joint location. No cartilage loss, bone spurs or arthritis grade are represented.',
  ultrasound:'Can show bony spurs or swelling of the joint lining. X-rays commonly show the structural changes of arthritis.',
  mri:'May show changes in the joint lining and bone marrow. Imaging findings alone cannot tell how painful the joint is.',
  lookAlikes:'De Quervain tenosynovitis and arthritis between the scaphoid, trapezium and trapezoid can also cause pain nearby.',
  sources:[
   {title:'AAOS · Arthritis of the thumb',url:'https://orthoinfo.aaos.org/en/diseases--conditions/arthritis-of-the-thumb/'},
   thumbUS,{title:'Thumb-base pain and imaging findings',url:'https://pubmed.ncbi.nlm.nih.gov/29709499/'},radialPain
  ]
 },
 {
  id:'epl_rupture',title:'Extensor pollicis longus rupture',shortName:'EPL rupture',area:'wrist_hand',region:'Back of wrist',
  kind:'rupture',view:'Posterior',parts:['extensor_pollicis_longus','radius','finger_1_distal'],
  mechanism:'The long thumb extensor tendon can rupture after a distal radius fracture. A complete tear can prevent active straightening of the thumb tip.',
  landmarkLabel:'Dorsal turn of the thumb tendon',
  landmark:'At the back of the distal radius, the extensor pollicis longus (EPL) tendon turns around a bony ridge called Lister’s tubercle and heads toward the thumb.',
  illustration:'The symbol marks a possible rupture region. The overlay leaves the source tendon unchanged and does not measure a gap.',
  ultrasound:'Can locate a gap and the separated tendon ends. Thin or retracted ends may be hard to see.',
  mri:'Can show tendon disruption and surrounding tissue changes. The scan needs to be interpreted alongside thumb movement and strength.',
  lookAlikes:'A problem with the posterior interosseous nerve can also weaken thumb extension.',
  sources:[
   {title:'Ultrasound study · EPL rupture after distal radius fracture',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC7266066/'},
   {title:'EPL tears on ultrasound, CT and MRI',url:'https://pubmed.ncbi.nlm.nih.gov/17572034/'},
   {title:'Case reports · Tendon rupture and nerve weakness',url:'https://pubmed.ncbi.nlm.nih.gov/39819640/'}
  ]
 },
 {
  id:'fcr_tendinopathy',title:'Flexor carpi radialis tendinopathy',shortName:'FCR tendinopathy',area:'wrist_hand',region:'Palm side of radial wrist',
  kind:'tendinopathy',view:'Anterior',parts:['flexor_carpi_radialis','trapezium','metacarpal_2'],
  mechanism:'Irritation of the flexor carpi radialis (FCR) tendon can cause pain on the thumb side of the wrist, especially when bending the wrist toward the palm against resistance.',
  landmarkLabel:'Tendon beside the trapezium',
  landmark:'This tendon runs through a groove on the trapezium toward the index metacarpal. It has its own passage beside the carpal tunnel.',
  illustration:'The marker sits on the tendon region within the muscle selection. The model omits the tendon sheath and does not outline the passage.',
  ultrasound:'Can trace the tendon and assess its fibres and surrounding sheath. Nearby joint disease can coexist.',
  mri:'Shows the tendon and adjacent joints. A change in tendon signal can be incidental, even when arthritis is also visible.',
  lookAlikes:'Thumb-base arthritis, a ganglion cyst or De Quervain tenosynovitis can cause pain in this area.',
  sources:[
   {title:'Anatomy study · The separate FCR passage',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC8569728/'},
   {title:'Ultrasound review · Flexor carpi radialis',url:'https://pubmed.ncbi.nlm.nih.gov/24658615/'},
   {title:'Incidental FCR changes on MRI',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC6759961/'},radialPain
  ]
 },
 {
  id:'jersey_finger',title:'Jersey finger · deep flexor avulsion',shortName:'Jersey finger',area:'wrist_hand',region:'Ring fingertip',
  kind:'landmark',view:'Anterior',parts:['finger_4_distal','flexor_digitorum_profundus','finger_4_middle'],
  mechanism:'Forcing a gripping fingertip straight can pull the deep flexor tendon off the bone, sometimes with a small bone fragment. The ring finger is often involved.',
  landmarkLabel:'Palm side of the fingertip',
  landmark:'The flexor digitorum profundus tendon normally attaches near the base of the distal phalanx. It bends the last joint of the finger.',
  illustration:'The marker uses the bone as a reference. The model groups the tendon slips and does not verify the exact attachment or show tendon retraction.',
  ultrasound:'Can show a detached tendon and help locate its retracted end. X-rays can reveal an attached bone fragment.',
  mri:'Can help map how far the tendon has pulled back when the extent of injury remains unclear.',
  lookAlikes:'Both jersey finger and mallet finger affect the last joint. Jersey finger impairs active bending, while mallet finger impairs active straightening.',
  sources:[fingerUS,{title:'Review · Mallet finger and jersey finger',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC5344866/'},
   {title:'Finger injuries · Imaging and tendon retraction',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC5010131/'}]
 },
 {
  id:'hamate_hook',title:'Hook of hamate fracture',shortName:'Hamate hook fracture',area:'wrist_hand',region:'Little-finger side of palm',
  kind:'fracture',view:'Anterior',parts:['hamate','pisiform'],
  mechanism:'A blow to the heel of the hand or repeated pressure from gripping a bat or racquet can fracture the hook of the hamate.',
  landmarkLabel:'Hook on the palm side',
  landmark:'Look for the projection of the hamate into the palm, just beyond the pisiform toward the ring finger.',
  illustration:'The marker identifies the hook region on the intact bone. The model omits the nearby ulnar nerve.',
  ultrasound:'May assess nearby flexor tendons. It cannot reliably exclude a fracture of the hook.',
  mri:'Can show marrow swelling and associated soft-tissue injury. Standard X-rays may miss this fracture, and CT shows the bony detail well.',
  lookAlikes:'A pisiform fracture and irritation of the flexor carpi ulnaris tendon can also cause pain on this side of the wrist.',
  sources:[
   {title:'Hamate fractures · Mechanism and imaging',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC11569506/'},
   {title:'Other causes of ulnar-sided wrist pain',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC9789218/'},trauma,fractures
  ]
 },
 {
  id:'trigger_finger',title:'Trigger finger · A1 pulley',shortName:'Trigger finger',area:'wrist_hand',region:'Base of middle finger',
  kind:'landmark',view:'Anterior',parts:['metacarpal_3','flexor_digitorum_superficialis','flexor_digitorum_profundus','finger_3_proximal'],
  transparentParts:['flexor_digitorum_superficialis','flexor_digitorum_profundus'],
  mechanism:'A thickened A1 pulley or flexor tendon can restrict tendon glide. The finger may catch, click or lock as it bends and straightens.',
  landmarkLabel:'Palm side of the knuckle',
  landmark:'The A1 pulley normally holds the flexor tendons close to the knuckle. This middle-finger example uses the rounded head of the third metacarpal as a reference.',
  illustration:'The marker is on the bone beneath the pulley. The model omits the pulley and tendon sheath and cannot reproduce catching.',
  ultrasound:'Can show a thickened pulley or tendon and assess movement if the examination leaves uncertainty.',
  mri:'Usually unnecessary for typical triggering. MRI may help investigate another cause of a locked knuckle.',
  lookAlikes:'Knuckle arthritis, a slipping extensor tendon or a mechanically locked joint can also cause clicking or loss of motion.',
  sources:[{title:'CMAJ · Trigger finger and A1 pulley location',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4695356/'},
   fingerUS,{title:'Review · Causes and imaging of finger locking',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC10642400/'}]
 }
];
