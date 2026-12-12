import type { Interest } from "../contracts/index";

type Topic = {
  interest: Interest;
  answer: string;
  aliases: readonly string[];
  distractors: readonly [string, string, string];
  context: string;
  hints: readonly [string, string];
};

export const topics: readonly Topic[] = [
  { interest: "internet-culture", answer: "Stop motion", aliases: ["stop-motion"],
    distractors: ["Motion capture", "Puppet theater", "Time-lapse photography"],
    context: "A creator presents or discusses animation made by moving physical objects between individual exposures.",
    hints: ["The subjects need not be alive.", "Imagine adjusting the scene between photographs."] },
  { interest: "travel", answer: "Funicular", aliases: ["funiculars"],
    distractors: ["Cable car gondola", "Tram", "Ferry"],
    context: "A travel video features rail vehicles climbing a steep slope by cable.",
    hints: ["The vehicle never leaves the ground.", "The route uses tracks on a slope."] },
  { interest: "food", answer: "Latte art", aliases: ["latteart"],
    distractors: ["Sugar pulling", "Cake piping", "Marbling chocolate"],
    context: "A coffee video focuses on decorative images made on the surface of a drink.",
    hints: ["Think about something served in a cup.", "The canvas changes as milk meets espresso."] },
  { interest: "music", answer: "Beatbox", aliases: ["beatboxing", "beat box"],
    distractors: ["Finger drumming", "Turntablism", "Body percussion"],
    context: "A vocal percussion performance or demonstration makes rhythm with the mouth.",
    hints: ["You can do it without a drum kit.", "Breath and mouth shape do a lot of the work."] },
  { interest: "sports", answer: "Figure skating", aliases: ["figure skate", "figure skater"],
    distractors: ["Short-track speed skating", "Ice hockey", "Curling"],
    context: "A sports video focuses on jumps, footwork or performance on ice.",
    hints: ["This sport is performed on a rink.", "Judges score the movements; there is no puck or finish line."] },
  { interest: "fashion", answer: "Visible mending", aliases: ["visible mend"],
    distractors: ["Tie-dye", "Screen printing", "Appliqué branding"],
    context: "A clothing repair video emphasizes the appearance of an intentionally noticeable repair.",
    hints: ["The starting garment already has damage.", "The repair is meant to draw the eye, not fool it."] },
  { interest: "technology", answer: "3D printing", aliases: ["3d printer", "3d printed", "three d printing"],
    distractors: ["Laser cutting", "Injection molding", "CNC milling"],
    context: "A maker demonstrates or discusses turning a digital design into a physical object by adding material.",
    hints: ["The design begins as a digital model.", "Nothing has to be carved out of a solid block."] },
  { interest: "wildlife", answer: "Sea otter", aliases: ["sea otters"],
    distractors: ["Harbor seal", "American mink", "Sea lion"],
    context: "A wildlife video identifies a marine mammal that is a member of the weasel family.",
    hints: ["It belongs to the weasel family.", "This marine mammal is known for floating on its back."] },
  { interest: "entertainment", answer: "Origami", aliases: [],
    distractors: ["Papier-mâché", "Macramé", "Needle felting"],
    context: "An entertainment craft video builds familiar characters or props by folding paper.",
    hints: ["Think about creases rather than thread.", "A flat sheet is the starting point."] },
  { interest: "history", answer: "Letterpress", aliases: ["letter press"],
    distractors: ["Lithography", "Inkjet printing", "Screen printing"],
    context: "A printing history or craft video focuses on transferring ink from a raised surface.",
    hints: ["The printing surface makes physical contact.", "Raised areas deliver the ink."] },
];

export type { Topic };
