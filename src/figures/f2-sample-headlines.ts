/**
 * SAMPLE headlines for the draft F2 figure.
 *
 * Written for this lesson. They are not real news and not from any dataset;
 * the figure shows a "sample" label while `SAMPLE_HEADLINES_ARE_PLACEHOLDERS`
 * is true.
 *
 * Why not real headlines (decided 2026-11-23, measured 2026-11-24): the
 * planned source, Webis-Clickbait-17 (`webis-clickbait-17` in
 * content/sources/fundamentals.yaml), is CC BY 4.0, but on its 2,459-post
 * training set these two measurements don't separate clickbait. The fence
 * scores no better than always guessing "normal", and ALL-CAPS words are more
 * common in normal posts. `scripts/f2-real-headline-check.ts` reproduces the
 * numbers; How this works in the lesson states them.
 *
 * Some headlines are deliberately hard: clickbait with no caps or "!", and
 * normal news with an acronym (NASA, AI) or a quoted "!". Two measurements
 * can't separate them perfectly, and the lesson needs that.
 */
// cspell:words NOAA USGS
import type { Headline } from "./classifier";

export const SAMPLE_HEADLINES_ARE_PLACEHOLDERS = true;

export const SAMPLE_HEADLINES: readonly Headline[] = [
  // Training: clickbait
  { id: "c1", set: "train", label: 1, text: "You WON'T BELIEVE What This Teacher Found in Her Desk!!" },
  { id: "c2", set: "train", label: 1, text: "This ONE Study Trick Will Change Your Life!" },
  { id: "c3", set: "train", label: 1, text: "Doctors HATE This Simple Morning Habit" },
  { id: "c4", set: "train", label: 1, text: "SHOCKING: What Happens When You Skip Breakfast for a Week!!!" },
  { id: "c5", set: "train", label: 1, text: "10 Lunch Ideas That Will Make Everyone JEALOUS!" },
  { id: "c6", set: "train", label: 1, text: "She Opened Her Locker and Could NOT Believe Her Eyes!!" },
  { id: "c7", set: "train", label: 1, text: "The Homework Hack Teachers Don't Want You to Know" },
  { id: "c8", set: "train", label: 1, text: "WAIT Until You See What This Dog Does Next!!!" },
  { id: "c9", set: "train", label: 1, text: "This Is the BEST Pizza in the Country, and It's Not Even Close!" },
  { id: "c10", set: "train", label: 1, text: "Nobody Expected What Happened at This Science Fair!" },
  { id: "c11", set: "train", label: 1, text: "STOP Doing This Before Your Next Test!!" },
  { id: "c12", set: "train", label: 1, text: "What This Kid Built in His Garage Will AMAZE You!" },
  // Training: normal
  { id: "n1", set: "train", label: 0, text: "City Council Approves New Bike Lanes Downtown" },
  { id: "n2", set: "train", label: 0, text: "School Board Delays Vote on Later Start Times" },
  { id: "n3", set: "train", label: 0, text: "Local Library Extends Weekend Hours for Exam Season" },
  { id: "n4", set: "train", label: 0, text: "NASA Delays Launch After Engine Sensor Fault" },
  { id: "n5", set: "train", label: 0, text: "Heavy Rain Expected Across the Region on Friday" },
  { id: "n6", set: "train", label: 0, text: "High School Robotics Team Qualifies for State Finals" },
  { id: "n7", set: "train", label: 0, text: "Study Finds Teens Sleep Less During Exam Weeks" },
  { id: "n8", set: "train", label: 0, text: "New AI Rules Proposed for State Classrooms" },
  { id: "n9", set: "train", label: 0, text: "Students Rally for Longer Lunch: 'We Need Time!'" },
  { id: "n10", set: "train", label: 0, text: "Museum Opens Free Exhibit on Ancient Maps" },
  { id: "n11", set: "train", label: 0, text: "Gas Prices Fall for Third Straight Week" },
  { id: "n12", set: "train", label: 0, text: "Water Main Break Closes Two Downtown Streets" },
  // New headlines (held back): clickbait
  { id: "tc1", set: "test", label: 1, text: "This Video Will Make You CRY Happy Tears!!" },
  { id: "tc2", set: "test", label: 1, text: "INSANE Trick to Finish Homework in 10 Minutes!" },
  { id: "tc3", set: "test", label: 1, text: "What Happened Next Will SHOCK You!!!" },
  { id: "tc4", set: "test", label: 1, text: "Teachers Are Obsessed With This New App!" },
  { id: "tc5", set: "test", label: 1, text: "The Real Reason You're Always Tired (It's Not What You Think)" },
  { id: "tc6", set: "test", label: 1, text: "You NEED to See This Before Summer!!" },
  // New headlines (held back): normal
  { id: "tn1", set: "test", label: 0, text: "County Opens Two New Cooling Centers" },
  { id: "tn2", set: "test", label: 0, text: "Students Present Research at Regional Science Fair" },
  { id: "tn3", set: "test", label: 0, text: "FAA Reviews Airport Noise Complaints" },
  { id: "tn4", set: "test", label: 0, text: "Team Wins Title in Overtime: 'Unreal!' Says Coach" },
  { id: "tn5", set: "test", label: 0, text: "Library Adds Laptop Lending Program" },
  { id: "tn6", set: "test", label: 0, text: "Report Shows Rise in Electric Bus Use" },
  { id: "tc7", set: "test", label: 1, text: "The Secret TV Producers Hope You Never Find Out" },
  { id: "tc8", set: "test", label: 1, text: "One Tiny PIZZA Topping Will Change How You Eat Forever" },
  { id: "tc9", set: "test", label: 1, text: "This ONE Small Change Could Make Your Morning Routine Unrecognizable" },
  { id: "tc10", set: "test", label: 1, text: "Everyone Is Talking About What She Hid Under Her Bed!" },
  { id: "tc11", set: "test", label: 1, text: "The SECRET Ingredient That Makes Every Dinner Twice as Good!" },
  { id: "tc12", set: "test", label: 1, text: "The Lost Letter That Changed Everything for This Family" },
  { id: "tc13", set: "test", label: 1, text: "This SECRET Weeknight Dinner Trick Could Change Your Life" },
  { id: "tc14", set: "test", label: 1, text: "Nobody Told Us Why That Tree Is Still Standing!" },
  { id: "tc15", set: "test", label: 1, text: "The ONLY Packing Trick Travelers Will Ever Need" },
  { id: "tc16", set: "test", label: 1, text: "These Shoes Hide a SECRET You Will Never Guess!" },
  { id: "tc17", set: "test", label: 1, text: "This Is Why Your Alarm Clock Is Lying to You" },
  { id: "tc18", set: "test", label: 1, text: "You Are Using the WRONG Pillow Every Night" },
  { id: "tc19", set: "test", label: 1, text: "We Tried the VIRAL Necklace Trick So You Wouldn't Have To!" },
  { id: "tc20", set: "test", label: 1, text: "What This GARDENER Dug Up Will Haunt Your Dreams" },
  { id: "tc21", set: "test", label: 1, text: "These Photos Reveal What Your Neighbors Never Tell You!" },
  { id: "tc22", set: "test", label: 1, text: "This TINY Hint Explains the Ending Everyone Missed" },
  { id: "tc23", set: "test", label: 1, text: "The Secret Photo That Stopped the Entire Internet!" },
  { id: "tc24", set: "test", label: 1, text: "This HIDDEN Kitchen Feature Will Save Your Life!" },
  { id: "tc25", set: "test", label: 1, text: "You Will Never Guess What This Dog Found in the Sand!" },
  { id: "tc26", set: "test", label: 1, text: "Three Things the GYM Industry Never Wants You to Learn" },
  { id: "tc27", set: "test", label: 1, text: "We Found the BEST Way to Never Lose Your Keys Again!" },
  { id: "tc28", set: "test", label: 1, text: "What They Saw Behind the Curtain Changed Everything!!" },
  { id: "tn7", set: "test", label: 0, text: "NASA Publishes Its Spring Launch Schedule" },
  { id: "tn8", set: "test", label: 0, text: "Local Choir Performs at the Winter Arts Festival" },
  { id: "tn9", set: "test", label: 0, text: "Fire Drill Ends With a Shout of 'All Clear!'" },
  { id: "tn10", set: "test", label: 0, text: "County EMS Adds a Second Ambulance to Overnight Shifts" },
  { id: "tn11", set: "test", label: 0, text: "Community Theater Extends Run of 'Wait!'" },
  { id: "tn12", set: "test", label: 0, text: "City Posts Updated Map of Weekend Detours" },
  { id: "tn13", set: "test", label: 0, text: "New STEM Lab Opens at the County Library" },
  { id: "tn14", set: "test", label: 0, text: "PTA Approves Funding for Field Trips!" },
  { id: "tn15", set: "test", label: 0, text: "Airport Adds an Overnight Bus Connection" },
  { id: "tn16", set: "test", label: 0, text: "USGS Updates Its Map of Local Flood Zones" },
  { id: "tn17", set: "test", label: 0, text: "County CERT Volunteers Complete Their Spring Training Exercise" },
  { id: "tn18", set: "test", label: 0, text: "Students Perform 'Stop! Look! Listen!' at the Assembly" },
  { id: "tn19", set: "test", label: 0, text: "Marathon Route Will Close Four Streets on Sunday" },
  { id: "tn20", set: "test", label: 0, text: "FDA Summarizes Changes to Its Food Labeling Rules" },
  { id: "tn21", set: "test", label: 0, text: "Poster Contest Winners Announced at the 'Read More!' Fair" },
  { id: "tn22", set: "test", label: 0, text: "City Tests SMS Alerts During the Storm Drill" },
  { id: "tn23", set: "test", label: 0, text: "Local Team Advances to the State Debate Finals" },
  { id: "tn24", set: "test", label: 0, text: "National Park Adds GPS Markers Along the Ridge Trail" },
  { id: "tn25", set: "test", label: 0, text: "Crew Installs LED Lights Along the Bicycle Path" },
  { id: "tn26", set: "test", label: 0, text: "Library Adds a 'Build It!' Workshop for Teens" },
  { id: "tn27", set: "test", label: 0, text: "NOAA Issues Coastal Flood Advisory Today" },
  { id: "tn28", set: "test", label: 0, text: "Company Opens EV Charging Station Downtown" },
];
