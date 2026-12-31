/* GEEHUB / STORYBOOK VISUAL MEMORY
   Distilled references from substantial conversation uploads and Books IV-V.
   Original video bytes are not embedded here; these notes preserve reviewed context
   until the source clips are attached to a runtime that can inspect video directly.
*/
export const sourceCorpus = [
  {
    file: 'The_Song_of_the_Sword_Collected_Books.docx',
    role: 'book-boundary and editorial source register',
    use: 'Preserve Book IV and Book V as distinct active manuscripts; keep The Song of the Sword separate; retain manuscript voice, point of view, chapter order and source provenance.'
  },
  {
    file: 'GEEHUB_THE_ROOM_THAT_HAD_TO_MAKE_SPACE.md',
    role: 'visual-storytelling and character-scale source',
    use: 'Joey, Kirk and Joseph share an architectural problem; scale is expressed through room design, movement, access, and the retained first configuration rather than a hero portrait.'
  },
  {
    file: 'GEEHUB_TRACTUS_REFINEMENT_AND_PROJECTION.md',
    role: 'production and memory architecture source',
    use: 'Separate durable knowledge from temporary attention; preserve original references; link every transformation to its source, constraints, decisions and resulting artifact.'
  },
  {
    file: 'Pasted text(2).txt',
    role: 'narrative and canon-integrity instruction source',
    use: 'Connected paragraphs; environmental information at transitions; test what happened, what is seen, what changed and what remains; experiments remain distinct from canon.'
  }
];

export const videoMemories = [
  {
    id: 'mog2.mp4',
    kind: 'uploaded CGI animation',
    duration: '5m23s',
    status: 'distilled chat memory; original clip not currently mounted',
    observations: [
      'progression from a Bulls Gym exterior into a sunset rooftop gathering of muscular adult men',
      'the gathering moves into a tiled gym for close interactions and training',
      'the sequence ends in a crowded physical-comedy moment',
      'use scene progression, camera framing, character interaction, environmental scale and body-proportion continuity',
      'treat the footage as a continuous lived event, not a gallery of disconnected hero poses'
    ]
  },
  {
    id: 'Teal Titan six-second video',
    kind: 'uploaded character reference video',
    duration: '6 seconds',
    status: 'distilled chat memory; original clip not currently mounted',
    observations: [
      'primary Joey / Teal Titan identity and presence reference',
      'preserve recognizable face, head, expression and bearing',
      'preserve broad shoulder span, deep rounded pectorals, substantial deltoids and upper arms, compact waist, segmented abdomen and coherent lower-body mass',
      'teal presence integrated with realistic skin and lighting',
      'do not invent height, weight or circumference measurements'
    ]
  }
];

export const bookMemories = {
  bookIV: {
    title: 'Knowing What to Do in the Situation',
    voice: 'restrained, practical, attentive to responsibility and the consequences of ordinary decisions',
    sceneLogic: [
      'let a concrete problem begin the scene',
      'show people noticing different parts of the problem and correcting one another',
      'separate what is known, what is inferred and what remains unresolved',
      'make practical follow-through visible after the conversation',
      'allow affection and humour to coexist with work without making either a speech'
    ],
    visualLogic: [
      'shared rooms, tables, corridors, doors, registers, meals and workspaces matter as much as the men',
      'stage relationships through where people stand, sit, wait, help or leave space',
      'preserve distinct adult male presence and individual movement rather than a uniform ensemble pose'
    ]
  },
  bookV: {
    title: 'The Things We Make of It',
    voice: 'observant ensemble storytelling; ordinary events accumulate meaning through remembered detail and later consequence',
    currentStory: {
      chapters: ['LXXXII — The Occupant of the Pantry', 'LXXXIII — Terms of Departure'],
      beats: [
        'a squirrel gets trapped in the inn pantry after entering through the small window',
        'the men resist rushing it; Gilford quietly guides it toward an open exit',
        'Michael moves the obstructing crate and the squirrel escapes without anyone being bitten',
        'a walnut appears on the sill the following morning and becomes a dry running joke',
        'Michael repairs the window with a small stop that preserves ventilation while preventing another entry',
        'the squirrel becomes a familiar wild presence in the garden over time',
        'the squirrel eventually dies in a later part of the larger story; let familiarity accumulate first, and allow its mortality to remain a quiet future truth rather than a premature dramatic event'
      ]
    },
    sceneLogic: [
      'use an ensemble with distinct reactions, interruptions, practical competence and dry humour',
      'let objects and small repairs carry continuity between scenes',
      'keep mysteries unresolved when evidence is incomplete',
      'allow a scene to change the household or the relationships, even when the event is modest',
      'avoid turning a small incident into spectacle or a tidy moral'
    ]
  }
};

export const storybookBeats = [
  {title:'The Noise Behind the Pantry Door', action:'At the inn, Michael pauses with the tea; a tin knocks from the pantry shelf. The men gather in the narrow passage while Mrs. Vale explains that the squirrel has got inside again.', camera:'medium-wide interior, doorway and pantry visible, ensemble entering frame naturally'},
  {title:'Nobody Rush It', action:'Kirk asks everyone to hold back. The squirrel climbs behind paper bags; Chase offers to catch it and Michael quietly points out the preserves at his elbow.', camera:'over-shoulder view from the passage, animal small but legible, reactions in the same spatial geography'},
  {title:'A Way Out', action:'Gilford removes his coat, asks for the back door and window to be opened, and sets a small piece of apple near the sill. The others wait rather than crowd the frightened animal.', camera:'patient, eye-level composition, open route to the garden readable'},
  {title:'The Crate', action:'The squirrel reaches the lower shelf but finds the crate blocking the sill. Michael moves it only a few inches; the squirrel darts past his hand and escapes to the garden wall.', camera:'continuous action with clear cause and effect, no exaggerated action-hero framing'},
  {title:'The Walnut', action:'The next morning Mrs. Vale finds a walnut on the sill and places it beside Gilford’s breakfast. Chase proposes that the squirrel is negotiating a tenancy; Joseph answers dryly.', camera:'warm breakfast-table ensemble, walnut foregrounded as a recurring story object'},
  {title:'A Small Repair', action:'Michael checks the loose latch. The men agree on a wooden stop that lets the window open for ventilation but prevents the squirrel entering the pantry again.', camera:'hands, latch, wood stop and faces in one grounded workshop-like composition'},
  {title:'The Garden Wall', action:'Over the following days the squirrel is glimpsed at the garden wall. The men notice it at different times; Gilford is quietly pleased when it appears, without claiming it or feeding it.', camera:'a modest exterior transition, recurring geography and changing light mark elapsed time'},
  {title:'The Place It Leaves', action:'The household returns to its ordinary rhythm. The repaired window, the walnut shell and the garden wall remain as traces of the incident; the squirrel is still wild and free.', camera:'quiet closing tableau with the room and garden both present, no sentimental close-up'}
];

export function storybookDirection() {
  return [
    'ILLUSTRATED STORYBOOK SCENE FROM THE CONTINUING WORLD OF BOOKS IV AND V.',
    'Tell the event through a connected sequence of lived moments, not a sequence of physique demonstrations.',
    'Preserve the uploaded video memories as visual grammar: the 5m23s CGI gym film contributes continuous scene progression, ensemble blocking, grounded camera geography, environmental scale and physical comedy; the six-second Teal Titan clip contributes Joey identity and presence only when Joey is actually present.',
    'The uploaded clips are currently represented by distilled conversation memory, not directly sampled frames. Never claim a generated image is a frame from either source.',
    'Use restrained cinematic storybook realism: readable rooms and exteriors, recurring props, consistent faces and clothing, varied natural camera distances, believable movement, and continuity of light and geography.',
    'Books IV and V govern the telling: concrete action first, distinct voices through gesture and interaction, practical consequences carried into later scenes, dry humour, ordinary meals and work, and emotional weight without explanatory captions.',
    'Keep all characters adult. Do not turn every scene into a bodybuilding pose, poster, montage, or isolated hero portrait. Muscular presence belongs to the men as part of their lived bodies and must not replace plot.',
    'Do not invent measurements or resolve unresolved story facts. Preserve the original source material and keep new images as derived experiments until reviewed.'
  ].join(' ');
}
