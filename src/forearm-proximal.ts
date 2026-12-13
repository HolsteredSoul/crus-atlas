import type { Condition } from './conditions';

const elbowPain = {title:'American Family Physician · Causes of elbow pain',url:'https://www.aafp.org/afp/2014/0415/p649'};
const nerveImaging = {title:'Insights into Imaging · Elbow nerve entrapments',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC11780019/'};
const nerveReview = {title:'Upper limb nerves · Ultrasound and MR neurography',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC10668945/'};
const radialHead = {title:'StatPearls · Radial head fractures and associated injuries',url:'https://www.ncbi.nlm.nih.gov/sites/books/NBK448140/'};

export const proximalCards: Omit<Condition,'markers'>[] = [
  {
    id:'tennis_elbow', area:'elbow', kind:'tendinopathy', view:'Lateral',
    title:'Tennis elbow · lateral elbow tendinopathy', shortName:'Tennis elbow', region:'Outer elbow',
    parts:['extensor_carpi_radialis_brevis','humerus_distal','elbow_radial_collateral'],
    transparentParts:['elbow_radial_collateral'],
    mechanism:'Repeated gripping and bending the wrist back can overload the common extensor tendon. Extensor carpi radialis brevis often bears part of that load.',
    landmarkLabel:'Common extensor origin',
    landmark:'Find the lateral epicondyle, the outer bump on the humerus. The wrist extensors share a tendon attachment here.',
    illustration:'The marker sits on the upper end of extensor carpi radialis brevis. The nearby radial collateral ligament is translucent. The shared tendon has no separate selection.',
    ultrasound:'Can show tendon thickening, disorganised fibres or increased blood flow. The appearance depends partly on scanning technique.',
    mri:'Shows the tendon and nearby joint. The extent of tendon change can differ from the severity of pain.',
    lookAlikes:'Radial tunnel syndrome, cartilage injury or arthritis at the joint between the radius and humerus.',
    sources:[
      {title:'EFORT Open Reviews · Lateral elbow tendinopathy',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC5367546/'},
      {title:'Elbow MRI · Tendons and collateral ligaments',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC3548664/'},
      elbowPain
    ]
  },
  {
    id:'golfers_elbow', area:'elbow', kind:'tendinopathy', view:'Medial',
    title:'Golfer’s elbow · medial elbow tendinopathy', shortName:'Golfer’s elbow', region:'Inner elbow',
    parts:['flexor_carpi_radialis','humerus_distal','pronator_teres','elbow_ulnar_collateral','ulnar_nerve'],
    transparentParts:['elbow_ulnar_collateral'],
    mechanism:'Repeated wrist flexion and turning the palm down can overload the shared tendon of the wrist flexors and pronators.',
    landmarkLabel:'Common flexor origin',
    landmark:'The tendon attaches at the front of the medial epicondyle, the inner bump of the humerus. The ulnar nerve passes behind this bump.',
    illustration:'The marker on flexor carpi radialis locates the shared origin. Compare it with the translucent ulnar collateral ligament and the nerve behind the bump. The common tendon has no separate selection.',
    ultrasound:'Can reveal thickening and changes in the tendon fibres. Nearby ligament and nerve problems can produce similar symptoms.',
    mri:'Can show tendon signal changes and assess the adjacent ulnar collateral ligament. Symptoms and examination help identify the source of pain.',
    lookAlikes:'Ulnar collateral ligament injury and ulnar nerve irritation at the cubital tunnel.',
    sources:[
      {title:'Medial epicondylitis · Flexor and pronator loading',url:'https://pubmed.ncbi.nlm.nih.gov/26001427/'},
      {title:'Ultrasound review · Causes of medial elbow pain',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC9407887/'},
      {title:'Elbow tendinopathies · Medial elbow imaging',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4986646/'}
    ]
  },
  {
    id:'cubital_tunnel', area:'elbow', kind:'landmark', view:'Medial',
    title:'Cubital tunnel syndrome', shortName:'Cubital tunnel', region:'Inner elbow · ulnar nerve',
    parts:['ulnar_nerve','humerus_distal','ulna','flexor_carpi_ulnaris'],
    transparentParts:['flexor_carpi_ulnaris'],
    mechanism:'Pressure or stretch on the ulnar nerve at a bent elbow can cause tingling in the little finger and the adjacent side of the ring finger.',
    landmarkLabel:'Ulnar nerve behind the medial epicondyle',
    landmark:'The nerve passes behind the medial epicondyle, in the groove between the inner bump of the humerus and the point of the elbow.',
    illustration:'The marker follows the ulnar nerve behind the inner elbow. The model omits the tunnel roof and does not simulate compression or movement.',
    ultrasound:'Shows nerve size and movement as the elbow bends. The nerve can slide over the epicondyle even in people without symptoms.',
    mri:'May show a swollen nerve, nearby compression or muscle changes from impaired nerve supply. These findings need clinical context.',
    lookAlikes:'Ulnar nerve compression at the wrist or irritation of a lower nerve root in the neck.',
    sources:[
      {title:'Ulnar neuropathy at the elbow · Anatomy and differential diagnosis',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC8160369/'},
      nerveImaging,
      {title:'Ultrasound study · Ulnar nerve motion in asymptomatic volunteers',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC6704215/'}
    ]
  },
  {
    id:'radial_head_fracture', area:'elbow', kind:'fracture', view:'Lateral',
    title:'Radial head fracture', shortName:'Radial head fracture', region:'Outer elbow · upper radius',
    parts:['radius','humerus_distal','annular_ligament'],
    transparentParts:['annular_ligament'],
    mechanism:'A fall onto an outstretched hand can drive the radial head against the rounded end of the humerus. The impact can also injure nearby ligaments and the forearm membrane.',
    landmarkLabel:'Radial head at the elbow',
    landmark:'At the elbow end of the radius, the disc-shaped head meets the capitulum of the humerus. The narrower neck lies just below it.',
    illustration:'The translucent annular ligament surrounds the radial head. The marker locates a possible fracture site on intact bone. No displacement or fracture grade is shown.',
    ultrasound:'May show joint fluid or a break in the bone surface. A normal scan can miss a small fracture.',
    mri:'Can reveal associated soft tissue injuries. X-rays usually come first, and CT can show fracture fragments in greater detail.',
    lookAlikes:'Radial neck fracture, capitulum fracture and lateral ligament sprain can mimic or accompany this injury.',
    sources:[
      radialHead,
      {title:'CT comparison · Ultrasound for hidden radial head fractures',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC6310192/'},
      {title:'American College of Radiology · Acute elbow and forearm pain',url:'https://acsearch.acr.org/docs/3195154/Narrative/'}
    ]
  },
  {
    id:'olecranon_bursitis', area:'elbow', kind:'fluid', view:'Posterior',
    title:'Olecranon bursitis', shortName:'Olecranon bursitis', region:'Back of the elbow',
    parts:['ulna','triceps_brachii'],
    transparentParts:['triceps_brachii'],
    mechanism:'A small cushioning sac over the elbow tip can swell after repeated pressure or a direct blow. Gout and infection can also inflame this bursa.',
    landmarkLabel:'Surface landmark for the bursa',
    landmark:'The olecranon is the point of the ulna at the back of the elbow. The bursa lies between this point and the skin, outside the joint.',
    illustration:'Blue marks possible fluid over the olecranon. The model omits the superficial bursa and skin. The deeper bursa beneath the triceps tendon is a separate structure.',
    ultrasound:'Can distinguish fluid in a swollen bursa from swelling in the surrounding tissues. Fluid alone cannot establish infection.',
    mri:'Shows the bursa and adjacent tissues. Infected and noninfected bursae can look similar on MRI.',
    lookAlikes:'Cellulitis, fluid inside the elbow joint and inflammatory or infectious arthritis.',
    sources:[
      {title:'American Family Physician · Superficial bursitis and its mimics',url:'https://www.aafp.org/afp/2017/0215/p224'},
      {title:'StatPearls · Olecranon bursae',url:'https://www.ncbi.nlm.nih.gov/books/NBK554438/?report=reader'},
      {title:'MRI study · Infectious and noninfectious olecranon bursitis',url:'https://pubmed.ncbi.nlm.nih.gov/15208103/'}
    ]
  },
  {
    id:'radial_tunnel', area:'elbow', kind:'landmark', view:'Lateral',
    title:'Radial tunnel syndrome', shortName:'Radial tunnel', region:'Outer forearm just below the elbow',
    parts:['deep_radial_nerve','supinator','radius','radial_nerve'],
    transparentParts:['supinator'],
    mechanism:'Irritation of the deep branch of the radial nerve as it passes through the radial tunnel can cause a deep ache below the outer elbow.',
    landmarkLabel:'Deep radial nerve near supinator',
    landmark:'Follow the radius down from its head to the supinator muscle. The nerve passes under the upper edge of this muscle, one possible compression site.',
    illustration:'The marker locates the deep radial nerve near the translucent supinator. The model does not resolve the fibrous arch or show nerve compression.',
    ultrasound:'Can trace the deep nerve branch and look for focal compression. The anatomy alone cannot establish the cause of pain.',
    mri:'Often appears normal in radial tunnel syndrome. It may show a mass or another source of elbow pain.',
    lookAlikes:'Tennis elbow and posterior interosseous nerve palsy. The latter typically causes weakness in finger or thumb extension.',
    sources:[
      {title:'Radial tunnel syndrome · Anatomy, imaging and differential diagnosis',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC8137767/'},
      nerveReview,nerveImaging
    ]
  },
  {
    id:'intersection_syndrome', area:'forearm', kind:'fluid', view:'Posterior',
    title:'Proximal intersection syndrome', shortName:'Intersection syndrome', region:'Back of the forearm · thumb side',
    parts:['extensor_carpi_radialis_longus','abductor_pollicis_longus','extensor_pollicis_brevis','extensor_carpi_radialis_brevis','apl_epb_sheath','radial_extensor_sheath'],
    transparentParts:['abductor_pollicis_longus','extensor_pollicis_brevis','apl_epb_sheath','radial_extensor_sheath'],
    mechanism:'Repeated wrist motion can irritate tissue where the thumb muscles cross the tendons of the two radial wrist extensors.',
    landmarkLabel:'Tendon crossing above the wrist',
    landmark:'Several centimetres above the wrist, abductor pollicis longus and extensor pollicis brevis pass over the long and short radial wrist extensors.',
    illustration:'Blue indicates possible fluid near the crossing on extensor carpi radialis longus. In this model the two wrist sheaths stop short of the crossing.',
    ultrasound:'Can show the crossing in motion and reveal swelling or fluid around the tendons. Fluid alone is nonspecific.',
    mri:'Can show swelling around the crossing. A scan centred on the wrist may miss this more proximal site.',
    lookAlikes:'De Quervain tenosynovitis nearer the wrist, a ganglion cyst or irritation of the superficial radial nerve.',
    sources:[
      {title:'Ultrasound review · Tendon crossings at the wrist',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC8678645/'},
      {title:'Intersection syndrome · MRI coverage and alternative causes',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC5051444/'},
      {title:'Anatomy study · The proximal forearm intersection',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC10802148/'}
    ]
  },
  {
    id:'ulnar_stress', area:'forearm', kind:'stress', view:'Medial',
    title:'Ulnar shaft bone stress injury', shortName:'Ulnar stress injury', region:'Forearm · little-finger side',
    parts:['ulna'],
    mechanism:'Repeated loading or rapid forearm rotation, as in pitching, can outpace bone repair. Stress injury can progress to a fracture.',
    landmarkLabel:'Ulnar shaft',
    landmark:'Follow the ulna from the point of the elbow toward the little finger. The example lies midway along the shaft.',
    illustration:'The patch marks one possible site. It does not show a fracture line, the depth of injury or a severity grade.',
    ultrasound:'Cannot assess the full bone marrow or reliably exclude a stress injury.',
    mri:'Can show swelling in the marrow or along the bone surface before X-rays show a fracture. A fracture line may also be visible.',
    lookAlikes:'Forearm muscle strain and irritation of the nearby wrist flexor tendons.',
    sources:[
      {title:'Review · Upper extremity stress fractures',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC11427649/'},
      {title:'Case report · Ulnar stress fracture in a softball player',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC7455444/'},
      {title:'American College of Radiology · Stress fracture imaging',url:'https://acsearch.acr.org/docs/69435/Narrative/'}
    ]
  },
  {
    id:'essex_lopresti', area:'forearm', kind:'landmark', view:'Anterior',
    title:'Essex–Lopresti injury', shortName:'Essex–Lopresti', region:'Elbow, forearm and wrist',
    parts:['forearm_interosseous_membrane','radius','ulna','distal_radioulnar_disc','palmar_radioulnar_ligament'],
    mechanism:'A strong force along the forearm can fracture the radial head, tear the interosseous membrane and disrupt the joint between the radius and ulna at the wrist. Together these injuries can destabilise the forearm along its length.',
    landmarkLabel:'Membrane linking the forearm bones',
    landmark:'The sheet between the shafts helps transfer load from the radius to the ulna. Follow both bones from the elbow to the distal radioulnar joint at the wrist.',
    illustration:'The marker locates the membrane. At the wrist, the disc and palmar radioulnar ligament show part of the joint support. The model shows no tear, fracture or displacement.',
    ultrasound:'Can show a break in the membrane. A local view cannot assess the full injury across the elbow, forearm and wrist.',
    mri:'Can reveal membrane injury. Its appearance alone cannot establish how stable the forearm is under load.',
    lookAlikes:'An isolated radial head fracture or an isolated wrist sprain can obscure the combined injury.',
    sources:[
      {title:'EFORT Open Reviews · Essex–Lopresti injury pattern',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC6491950/'},
      {title:'Anatomy review · Triangular fibrocartilage complex',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC9322592/'},
      {title:'Systematic review · Detecting longitudinal forearm instability',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC9619391/'}
    ]
  },
  {
    id:'pronator_syndrome', area:'forearm', kind:'landmark', view:'Anterior',
    title:'Pronator syndrome', shortName:'Pronator syndrome', region:'Front of the upper forearm · median nerve',
    parts:['median_nerve','pronator_teres','radius','ulna'],
    transparentParts:['pronator_teres'],
    mechanism:'Compression of the median nerve near the elbow can cause aching in the front of the forearm and tingling toward the thumb, index and middle fingers.',
    landmarkLabel:'Median nerve near pronator teres',
    landmark:'Pronator teres runs diagonally from the inner elbow to the radius. The nerve usually passes between its two heads and can also be compressed at other nearby sites.',
    illustration:'The marker sits on the median nerve near the translucent pronator teres. The nerve intersects the muscle surface in this model, so its exact path between the two heads is uncertain.',
    ultrasound:'Can follow the median nerve during movement and look for flattening. The appearance depends on the compression site.',
    mri:'May reveal an underlying mass or muscle changes from impaired nerve supply. Clinical examination helps localise the problem.',
    lookAlikes:'Carpal tunnel syndrome at the wrist and compression of the anterior interosseous branch of the median nerve.',
    sources:[
      {title:'Review · Median nerve compression and pronator syndrome',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC11764074/'},
      nerveImaging,nerveReview
    ]
  }
];
