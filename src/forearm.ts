import core from '../assets/forearm.json';
import soft from '../assets/forearm-soft.json';
import neurovascular from '../assets/forearm-neurovascular.json';
import { neurovascularParts } from './forearm-neurovascular';
import { softParts } from './forearm-soft';
import { compartmentNames, typeNames, type Part } from './catalogue';

const bones = {title:'OpenStax · Bones of the upper limb',url:'https://openstax.org/books/anatomy-and-physiology-2e/pages/8-2-bones-of-the-upper-limb'};
const tables = 'https://medicine.uams.edu/neuroscience/education/medical-school-courses/human-structure-module/anatomy-tables/';
const landmarks = {title:'UAMS · Upper limb bones and landmarks',url:tables+'bone-tables/bones-of-the-upper-limb/'};
const joints = {title:'UAMS · Upper limb joints and ligaments',url:tables+'joint-tables/joints-and-ligaments-of-the-upper-limb/'};
const muscles = {title:'UAMS · Upper limb muscle attachments and actions',url:tables+'muscle-tables/muscles-of-the-upper-limb/'};
const palm = {title:'Kenhub · Joints at the metacarpal bases',url:'https://www.kenhub.com/en/library/anatomy/carpometacarpal-cmc-joints'};
const anterior = {title:'TeachMeAnatomy · Anterior forearm layers',url:'https://teachmeanatomy.info/upper-limb/muscles/anterior-forearm/'};
const posterior = {title:'TeachMeAnatomy · Posterior forearm layers',url:'https://teachmeanatomy.info/upper-limb/muscles/posterior-forearm/'};
const wrist = {title:'Vassa et al. · Wrist and hand anatomy on MRI',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC7509702/'};
const intercarpal = {title:'Kenhub · Joints between the wrist bones',url:'https://www.kenhub.com/en/library/anatomy/intercarpal-joints'};
const pisiform = {title:'Ultrasound anatomy · Pisiform and its ligaments',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC7441134/'};

const carpalCoverage = 'This selection shows one wrist bone. Most of the small ligaments between the bones are outside this model.';
const handCoverage = 'Compare the hand skeleton with the intrinsic muscles and digital tendons. Some small slips and joint ligaments are incomplete.';
const muscleCoverage = 'Tendon regions stay with the muscle where present. The attachment notes describe typical anatomy. Exact attachment boundaries remain unverified.';
const digitalCoverage = 'This muscle and its source tendon regions form one selection. Individual tendon slips and their fine attachments have not been verified.';

const fittedBranches = new Set([
  'median_nerve','deep_ulnar_nerve','dorsal_ulnar_nerve','superficial_ulnar_nerve',
  'cephalic_vein','dorsal_carpal_arteries','dorsal_hand_veins','median_antebrachial_vein',
  'median_palmar_digital_nerves','radial_dorsal_digital_nerves','ulnar_palmar_digital_nerves',
  'superficial_radial_nerve','ulnar_veins','radial_artery','superficial_palmar_arch',
  'common_palmar_digital_arteries','proper_palmar_digital_arteries','basilic_vein',
  'dorsal_metacarpal_arteries','radial_veins','recurrent_interosseous_artery',
]);
const unchangedSurfaces = new Set([
  'humerus_distal','radius','ulna','palmaris_longus','fcr_sheath',
  'deep_transverse_metacarpal_ligament','superficial_transverse_metacarpal_ligament',
]);
const reconstruction:Record<string,string> = {
  hand_palmar_interossei:'Index and ring courses registered from the BodyParts3D right hand and fitted alongside the original little-finger course.',
  radiocarpal_capsule:'Approximate sleeve fitted around the wrist bones, including the ulnar styloid and pisotriquetral region.',
  extensor_digitorum:'Reconstructed lateral bands and terminal paths for digits 3–5 use the index extensor as a template.',
  flexor_retinaculum:'Transverse portion fitted to four carpal landmarks on the original wrist.',
  extensor_retinaculum:'Wrist sheet margins fitted to the radius, ulnar styloid, triquetrum and pisiform.',
};
const bindings = [...core, ...soft, ...neurovascular];
export type ForearmPart = typeof part;
// Keep teaching references separate from the exact source objects used for export.
function part(id:string, displayName:string, type:Part['type'], compartment:Part['compartment'],
  description:string, origin:string, insertion:string, action:string, coverage:string,
  teachingReferences:NonNullable<Part['teachingReferences']>):Part {
  const binding=bindings.find(entry=>entry.id===id);
  if(!binding) throw new Error(`Missing forearm source for ${id}`);
  const fitted = type==='nerve' || type==='vessel' ? fittedBranches.has(id) : !unchangedSurfaces.has(id);
  const adaptation = reconstruction[id] ?? (fitted ? type==='bone'
    ? 'Opposing joint surfaces locally adjusted to remove intersections.'
    : 'Surface locally adjusted for clearance from adjacent structures.' : undefined);
  return {
    id, displayName, type, compartment, laterality:'right',
    group:compartmentNames[compartment], parentGroup:typeNames[type],
    description, attachments:{origin,insertion}, action, coverage, teachingReferences,
    provenance:{
      kind:adaptation?'authored_reconstruction':'source_mesh', source:binding.sources.join(' + '),
      references:['https://github.com/Z-Anatomy/Models-of-human-anatomy',
        ...(id==='hand_palmar_interossei'?['https://doi.org/10.5281/zenodo.22727173']:[])],
      review:[adaptation,'Z-Anatomy / BodyParts3D · Independent anatomical validation pending.'].filter(Boolean).join(' ')
    }
  };
}

export const forearmCatalogue:Part[] = [
  part('radius','Radius','bone','none',
    'With the palm facing forward, the radius runs down the thumb side of the forearm. Compare its small, round head at the elbow with its broad end at the wrist.',
    'The radial head meets the capitulum of the humerus and the radial notch of the ulna.',
    'The wrist end meets the scaphoid, lunate and head of the ulna.',
    'The radius carries load from the hand. It crosses over the ulna as the palm turns down with the elbow bent. This rotation is called pronation.',
    'The model shows a single forearm position. Orbiting changes your viewpoint without rotating one bone around the other.',[bones,landmarks,joints]),
  part('ulna','Ulna','bone','none',
    'The ulna lies on the little-finger side. Find the point of the elbow, called the olecranon, then follow the shaft down to the small rounded head near the wrist.',
    'The trochlear notch embraces the humerus. The smaller radial notch meets the head of the radius.',
    'The ulnar head meets the radius. A disc separates it from the wrist bones.',
    'Forms the main hinge with the humerus and provides a pivot for forearm rotation.',
    'The distal radioulnar disc is a separate, simplified selection. Compare it with the ulnar head and the triquetrum.',[bones,landmarks,joints]),
  part('humerus_distal','Distal humerus','bone','elbow',
    'The lower end of the upper arm bone widens at the elbow. Its two side projections, the epicondyles, anchor many forearm muscles.',
    'The shaft continues up the arm toward the shoulder.',
    'The rounded capitulum meets the radius. The spool-shaped trochlea meets the ulna.',
    'Provides the upper half of the elbow hinge and attachment sites for wrist and finger muscles.',
    'The humerus is cropped above the elbow. The shoulder and most of the upper arm are outside this model.',[bones,landmarks,muscles]),

  part('scaphoid','Scaphoid','bone','wrist',
    'Find this boat-shaped bone on the thumb side of the wrist, just beyond the radius. The lunate sits beside it.',
    'Meets the radius.','Reaches the trapezium and trapezoid toward the thumb and index finger.',
    'Helps transfer load between the two rows of wrist bones and the radius.',carpalCoverage,[bones,landmarks,intercarpal]),
  part('lunate','Lunate','bone','wrist',
    'This crescent-shaped bone sits between the scaphoid and triquetrum. Follow the middle finger toward the forearm to find it just beyond the capitate.',
    'Meets the radius.','Its hollow surface receives the rounded head of the capitate.',
    'Passes load from the centre of the wrist toward the radius.',carpalCoverage,[bones,landmarks]),
  part('triquetrum','Triquetrum','bone','wrist',
    'Look behind the pisiform on the little-finger side of the wrist. The triquetrum is the larger bone underneath it.',
    'Faces the articular disc near the ulna.','Meets the hamate toward the hand and the pisiform on the palm side.',
    'Moves with the proximal row of wrist bones and supports the pisiform.',
    'The distal radioulnar disc is shown as a coarse surface. Its precise boundary is uncertain.',[bones,landmarks,intercarpal]),
  part('pisiform','Pisiform','bone','wrist',
    'This pea-shaped bone sits in the tendon of flexor carpi ulnaris. A bone within a tendon is called a sesamoid.',
    'Receives the flexor carpi ulnaris tendon.','Ligaments continue toward the hook of the hamate and the fifth metacarpal.',
    'Bears pressure as the wrist flexor tendon glides over the triquetrum.',
    'The bands continuing into the palm have no separate selections. Their boundaries in the wrist flexor surface are uncertain.',[landmarks,muscles,pisiform]),
  part('trapezium','Trapezium','bone','wrist',
    'Trace the thumb metacarpal back to the wrist. It meets the trapezium at a saddle-shaped joint.',
    'Meets the scaphoid.','Meets the first metacarpal at the base of the thumb.',
    'Allows the thumb to swing across the palm and meet the fingers in opposition.',carpalCoverage,[landmarks,joints,intercarpal]),
  part('trapezoid','Trapezoid','bone','wrist',
    'The trapezoid sits between the trapezium and capitate, in line with the index finger.',
    'Meets the scaphoid.','Fits against the base of the second metacarpal.',
    'Helps anchor the index metacarpal to the wrist with very little movement.',carpalCoverage,[landmarks,palm,intercarpal]),
  part('capitate','Capitate','bone','wrist',
    'The largest wrist bone lies near the centre of the hand. Its rounded head points toward the forearm.',
    'The head fits into the lunate.','Meets the third metacarpal in line with the middle finger.',
    'Transfers force from the middle of the palm through the lunate toward the radius.',carpalCoverage,[landmarks,palm]),
  part('hamate','Hamate','bone','wrist',
    'Look for a hook projecting into the palm on the little-finger side of the wrist. It anchors one edge of the flexor retinaculum.',
    'Meets the triquetrum.','Meets the fourth and fifth metacarpals.',
    'Supports the ring and little fingers as the palm cups around an object.',carpalCoverage,[bones,intercarpal,palm]),

  part('metacarpal_1','First metacarpal · thumb','bone','hand',
    'The thumb metacarpal can move across the palm. The tendon of abductor pollicis longus attaches at its base.',
    'Saddle joint with the trapezium.','Meets the proximal phalanx of the thumb.',
    'Positions the thumb opposite the fingers for grasping and pinching.',handCoverage,[landmarks,palm,muscles]),
  part('metacarpal_2','Second metacarpal · index','bone','hand',
    'Find the long bone in the palm leading to the index finger. Extensor carpi radialis longus pulls on the back of its base.',
    'Meets the trapezoid, trapezium and capitate.','Forms the index knuckle with the proximal phalanx.',
    'Gives the index finger a stable base and transmits the pull of a wrist extensor.',handCoverage,[landmarks,palm,muscles]),
  part('metacarpal_3','Third metacarpal · middle','bone','hand',
    'The middle finger leads to this central bone of the palm. Extensor carpi radialis brevis reaches its base.',
    'Meets the capitate.','Forms the middle knuckle with the proximal phalanx.',
    'Carries force from the middle finger to the capitate and provides leverage for wrist extension.',handCoverage,[landmarks,palm,muscles]),
  part('metacarpal_4','Fourth metacarpal · ring','bone','hand',
    'Trace the ring finger back toward the wrist. Its metacarpal sits between the more fixed third and the more mobile fifth.',
    'Meets the capitate and hamate.','Forms the ring finger knuckle with the proximal phalanx.',
    'Glides slightly at its base to help the palm curve around a grip.',handCoverage,[landmarks,palm]),
  part('metacarpal_5','Fifth metacarpal · little','bone','hand',
    'This bone forms the little-finger edge of the palm. The tendon of extensor carpi ulnaris reaches its base.',
    'Meets the hamate.','Forms the little finger knuckle with the proximal phalanx.',
    'Can bend and rotate at its base to help cup the hand.',handCoverage,[landmarks,palm,muscles]),

  part('finger_1_proximal','Thumb · proximal phalanx','bone','hand',
    'The thumb has only two phalanges. Its first one lies between the knuckle and the single joint within the thumb.',
    'Meets the first metacarpal and receives extensor pollicis brevis.','Meets the distal phalanx of the thumb.',
    'Acts as a lever for straightening the thumb at the knuckle.',handCoverage,[bones,muscles]),
  part('finger_1_distal','Thumb · distal phalanx','bone','hand',
    'Two long tendons from the forearm reach opposite sides of the thumb tip.',
    'Flexor pollicis longus attaches at the base on the palm side. Extensor pollicis longus attaches on the back.',
    'The free end supports the tip of the thumb.',
    'Moves at the thumb’s interphalangeal joint when you bend or straighten the tip.',handCoverage,[bones,muscles]),
];

for(const [index,name] of ['Index','Middle','Ring','Little'].entries()){
  const digit=index+2, finger=name.toLowerCase()+' finger';
  forearmCatalogue.push(
    part(`finger_${digit}_proximal`,`${name} finger · proximal phalanx`,'bone','hand',
      `The first bone beyond the ${finger} knuckle is the proximal phalanx. Its base fits against the rounded metacarpal head.`,
      `Head of metacarpal ${digit}.`,`Base of the middle phalanx of the ${finger}.`,
      `Moves at the knuckle as the ${finger} bends, straightens or spreads sideways.`,handCoverage,[bones,landmarks,joints]),
    part(`finger_${digit}_middle`,`${name} finger · middle phalanx`,'bone','hand',
      `The middle bone of the ${finger} sits between two hinge joints. The superficial finger flexor tendon ends here.`,
      `Meets the proximal phalanx of the ${finger}. Flexor digitorum superficialis attaches along the sides of the shaft.`,
      `Meets the distal phalanx of the ${finger}.`,
      `Bends toward the palm at the first joint beyond the ${finger} knuckle.`,handCoverage,[landmarks,joints,muscles]),
    part(`finger_${digit}_distal`,`${name} finger · distal phalanx`,'bone','hand',
      `Follow the ${finger} to the bone at its tip. The deep finger flexor tendon reaches this bone beyond the middle phalanx.`,
      `Meets the middle phalanx of the ${finger}. Flexor digitorum profundus attaches to the palm side of the base.`,
      `The free end supports the tip of the ${finger}.`,
      `Bends at the last joint as the ${finger} curls around an object.`,handCoverage,[landmarks,joints,muscles])
  );
}

const commonFlexor = 'Medial epicondyle on the inner side of the elbow, through the common flexor tendon.';
const commonExtensor = 'Lateral epicondyle on the outer side of the elbow, through the common extensor tendon.';
forearmCatalogue.push(
  part('pronator_teres','Pronator teres','muscle','anterior',
    'Follow this slanting muscle from the inner elbow toward the thumb side of the forearm. Compare its course with the shorter pronator quadratus near the wrist.',
    'Medial epicondyle of the humerus and coronoid process of the ulna.','Outer surface of the radius near midshaft.',
    'Turns the radius across the ulna in pronation. With the elbow bent at a right angle, this turns the palm down.',
    'The superficial and deep heads form one selection. The model shows their resting position.',[anterior,muscles]),
  part('flexor_carpi_radialis','Flexor carpi radialis','muscle','anterior',
    'This superficial muscle runs toward the thumb side of the wrist. Compare its pull with flexor carpi ulnaris on the opposite edge.',
    commonFlexor,'Base of the second metacarpal, often with a slip to the third.',
    'Bends the wrist toward the palm and draws the hand toward the thumb side. The sideways movement is called radial deviation.',
    'The model reaches the second metacarpal. It does not show a clear slip to the third. The tendon stays with the muscle.',[anterior,muscles]),
  part('palmaris_longus','Palmaris longus','muscle','anterior',
    'A slim muscle with a long tendon near the centre of the palm side of the wrist. Some people lack it on one or both sides.',
    commonFlexor,'The flexor retinaculum and the palmar aponeurosis, a sheet of tissue in the palm.',
    'Tightens the sheet in the palm and helps bend the wrist.',
    'Compare this tendon with the separately selectable palmar aponeurosis in the fascia layer.',[anterior,muscles]),
  part('flexor_carpi_ulnaris','Flexor carpi ulnaris','muscle','anterior',
    'Trace this wrist flexor along the little-finger side of the forearm to the pea-shaped pisiform.',
    'Medial epicondyle of the humerus, olecranon and back edge of the ulna.',
    'Pisiform, with connections through ligaments to the hook of the hamate and the base of the fifth metacarpal.',
    'Bends the wrist toward the palm and draws the hand toward the little finger. The sideways movement is called ulnar deviation.',
    'Both heads form one selection. The corrected surface clears the ulna. Some neighbouring muscle surfaces still overlap and the boundaries beyond the pisiform remain uncertain.',[anterior,muscles,pisiform]),
  part('flexor_digitorum_superficialis','Flexor digitorum superficialis','muscle','anterior',
    'This finger flexor lies between the superficial forearm muscles and flexor digitorum profundus. Compare where the two flexors end in each finger.',
    'Inner elbow on the humerus and ulna, with a second head from the radius.',
    'Sides of the middle phalanges of the index, middle, ring and little fingers.',
    'Bends the first hinge joint beyond each knuckle, called the proximal interphalangeal joint.',
    'The paired slips approach the sides of the middle phalanges. Compare their level with the deeper flexor. Individual attachment boundaries remain approximate.',[anterior,muscles]),
  part('flexor_digitorum_profundus','Flexor digitorum profundus','muscle','anterior',
    'This deep finger flexor reaches one bone farther along each finger than flexor digitorum superficialis.',
    'Upper part of the ulna and the membrane between the forearm bones.',
    'Palm side of the distal phalanges of the four fingers.',
    'Curls the fingertips by bending the distal interphalangeal joints, the last hinges in the fingers.',
    digitalCoverage,[anterior,muscles]),
  part('flexor_pollicis_longus','Flexor pollicis longus','muscle','anterior',
    'The long thumb flexor lies deep on the radius. Its tendon passes through the carpal tunnel on its way to the thumb.',
    'Front of the radius and the adjacent interosseous membrane.','Palm side of the base of the thumb’s distal phalanx.',
    'Bends the tip of the thumb at its interphalangeal joint.',
    muscleCoverage,[anterior,muscles,wrist]),
  part('pronator_quadratus','Pronator quadratus','muscle','anterior',
    'This short, deep muscle spans the forearm just above the wrist. The long flexor tendons pass over it.',
    'Front of the ulna near the wrist.','Front of the radius near the wrist.',
    'Pulls the lower radius across the ulna, working with pronator teres to turn the palm down when the elbow is bent.',
    'This view shows the muscle in one position. The atlas does not simulate rotation between the bones.',[anterior,muscles]),

  part('brachioradialis','Brachioradialis','muscle','posterior',
    'Follow the outer edge of the forearm from above the elbow to the thumb side of the wrist. This member of the posterior group bends the elbow.',
    'Lateral ridge of the humerus above the elbow.','Radius just above the styloid, the pointed projection near the wrist.',
    'Bends the elbow, especially with the thumb pointing up as you lift a mug.',
    'The humerus is cropped above the elbow. The full upper attachment has not been independently verified.',[posterior,muscles]),
  part('extensor_carpi_radialis_longus','Extensor carpi radialis longus','muscle','posterior',
    'The longer of two radial wrist extensors starts higher on the humerus. Follow its tendon across the back of the wrist toward the index finger.',
    'Lower part of the lateral ridge above the elbow.','Back of the second metacarpal base.',
    'Bends the wrist back and draws the hand toward the thumb.',
    'The tendon runs past the distal radius in this corrected pose. A small isolated triangle was removed. The precise tendon boundaries near the wrist remain approximate.',[posterior,muscles,wrist]),
  part('extensor_carpi_radialis_brevis','Extensor carpi radialis brevis','muscle','posterior',
    'Compare the two radial wrist extensors. This shorter muscle pulls on the metacarpal in line with the middle finger.',
    commonExtensor,'Back of the third metacarpal base.',
    'Extends the wrist and assists movement toward the thumb side.',
    'The tendon follows the back of the radius. The common extensor tendon at the elbow has no separate selection. Exact attachment boundaries remain unverified.',[posterior,wrist]),
  part('extensor_digitorum','Extensor digitorum','muscle','posterior',
    'The common finger extensor sends tendons across the back of the hand to the four fingers. The thumb has its own extensors.',
    commonExtensor,'Extensor expansions, the tendon sheets on the backs of the index through little fingers.',
    'Straightens the fingers at the knuckles and assists straightening at the other finger joints.',
    'The central slips come from the original extensor. Follow the reconstructed bands towards the distal phalanges of the middle, ring and little fingers. On the index, select extensor indicis for the shared terminal course. Fine hood fibres are incomplete.',[posterior,muscles,wrist,{title:'AO Foundation · Extensor mechanism',url:'https://surgeryreference.aofoundation.org/orthopedic-trauma/adult-trauma/further-reading/hand-extensor-tendon-mechanism'}]),
  part('extensor_digiti_minimi','Extensor digiti minimi','muscle','posterior',
    'A dedicated extensor for the little finger runs alongside extensor digitorum.',
    commonExtensor,'Typically joins the extensor expansion on the back of the little finger.',
    'Helps straighten the little finger at its knuckle and the joints beyond it.',
    'The corrected tendon joins the common extensor surface near the little-finger knuckle. Select extensor digitorum to follow the shared expansion toward the tip.',[posterior,muscles,wrist]),
  part('extensor_carpi_ulnaris','Extensor carpi ulnaris','muscle','posterior',
    'This wrist extensor follows the ulna toward the little finger. Compare it with flexor carpi ulnaris on the palm side.',
    'Lateral epicondyle of the humerus and back edge of the ulna.','Base of the fifth metacarpal on the little-finger side.',
    'Bends the wrist back. It also works with flexor carpi ulnaris to draw the hand toward the little finger.',
    'Both heads are grouped. The ulnar course was repositioned behind the ulna. Neighbouring muscles still overlap locally. The upstream label “Trapezius” conflicts with the ulnar head object name and is treated as a material labelling error.',[posterior,muscles,wrist]),
  part('anconeus','Anconeus','muscle','posterior',
    'Look just behind the outer elbow for this small muscle bridging the humerus and ulna.',
    'Lateral epicondyle of the humerus.','Outer olecranon and nearby back surface of the ulna.',
    'Helps straighten and stabilise the elbow.',
    'Compare this muscle with the cropped triceps brachii in the elbow group.',[posterior,muscles]),
  part('supinator','Supinator','muscle','posterior',
    'This deep muscle wraps around the radius just below the elbow. Compare it with the oblique course of pronator teres.',
    'Outer elbow on the humerus, nearby radial collateral and annular ligaments, and the supinator crest of the ulna.',
    'Upper third of the radius.',
    'Rotates the radius back toward a parallel position with the ulna. With the elbow bent, this turns the palm up in supination.',
    'Compare the annular and radial collateral ligaments at the elbow. The deep radial nerve is shown separately.',[posterior,muscles]),
  part('abductor_pollicis_longus','Abductor pollicis longus','muscle','posterior',
    'This deep thumb muscle crosses toward the outer wrist beside extensor pollicis brevis. Its tendon reaches the metacarpal before the thumb knuckle.',
    'Back of the radius, ulna and intervening membrane.','Thumb side of the first metacarpal base.',
    'Moves the thumb away from the hand at the joint with the trapezium.',
    muscleCoverage,[posterior,muscles,wrist]),
  part('extensor_pollicis_brevis','Extensor pollicis brevis','muscle','posterior',
    'The short thumb extensor travels alongside abductor pollicis longus at the wrist. Its tendon reaches the first bone beyond the thumb knuckle.',
    'Back of the radius and adjacent interosseous membrane.','Base of the thumb’s proximal phalanx.',
    'Straightens the thumb at the knuckle, called the metacarpophalangeal joint.',
    muscleCoverage,[posterior,muscles,wrist]),
  part('extensor_pollicis_longus','Extensor pollicis longus','muscle','posterior',
    'The long thumb extensor changes direction around a bony prominence on the back of the radius, then crosses toward the thumb.',
    'Back of the ulna and adjacent interosseous membrane.','Back of the base of the thumb’s distal phalanx.',
    'Straightens the thumb tip, opposing flexor pollicis longus.',
    muscleCoverage,[posterior,muscles,wrist]),
  part('extensor_indicis','Extensor indicis','muscle','posterior',
    'The index finger has a second extensor deep to extensor digitorum. Compare the two tendons heading toward the index knuckle.',
    'Back of the ulna near the wrist and adjacent interosseous membrane.',
    'Joins the extensor expansion on the back of the index finger.',
    'Helps straighten the index finger independently, as when pointing.',
    digitalCoverage,[posterior,muscles,wrist]),

  part('forearm_interosseous_membrane','Interosseous membrane of forearm','fascia','none',
    'This fibrous sheet spans the gap between the radius and ulna. It separates the front and back muscle groups.',
    'Interosseous edge of the radius.','Facing interosseous edge of the ulna.',
    'Provides attachment for deep muscles and shares load from the radius with the ulna.',
    'Shown as one sheet in the fascia layer. Its individual bands are grouped together.',
    [joints,{title:'StatPearls · Radius and interosseous membrane',url:'https://www.ncbi.nlm.nih.gov/sites/books/NBK544512/'}]),
  part('annular_ligament','Annular ligament of radius','ligament','elbow',
    'The ligament curves around the radial head just below the elbow. The radial notch of the ulna completes the ring.',
    'Front edge of the ulna’s radial notch.','Back edge of the same notch.',
    'Holds the radial head against the ulna while allowing the radius to spin as the palm turns.',
    'The annular ligament and elbow radial collateral ligament are separate selections. Fine capsular attachments remain approximate.',
    [joints,{title:'StatPearls · Annular ligament of the elbow',url:'https://www.ncbi.nlm.nih.gov/sites/books/NBK538494/?report=printable'}]),
  part('flexor_retinaculum','Flexor retinaculum of wrist','retinaculum','wrist',
    'On the palm side, a strong band bridges the arch of the wrist bones. Its transverse part forms the roof of the carpal tunnel.',
    'Thumb side at the scaphoid and trapezium.','Little-finger side at the pisiform and hook of the hamate.',
    'Keeps the long finger and thumb flexor tendons close to the wrist as they pass into the palm.',
    'This reconstruction shows the transverse roof over the median nerve. Its four attachment regions are approximate. The full fascial extensions are incomplete.',[bones,wrist,{title:'Carpal tunnel · Four attachment regions',url:'https://pubmed.ncbi.nlm.nih.gov/23537443/'}]),
  part('extensor_retinaculum','Extensor retinaculum of wrist','retinaculum','wrist',
    'This band crosses the back of the wrist. Beneath it, the extensor tendons normally pass through six compartments.',
    'Thumb side at the lower radius.','Little-finger side near the ulnar styloid, triquetrum and pisiform.',
    'Holds the tendons close to the wrist so they glide without lifting away as the hand bends back.',
    'The corrected edges approach four bony landmarks. The six dorsal tendon sheath groups can be selected separately. Their fine partitions are incomplete.',
    [wrist,{title:'Salman and Ullah · Retinaculum attachments',url:'https://pubmed.ncbi.nlm.nih.gov/4013652/'},
      {title:'Palmer et al. · Extensor tendon restraint',url:'https://pubmed.ncbi.nlm.nih.gov/3998587/'}]),
  ...softParts(part),
  ...neurovascularParts(part)
);
