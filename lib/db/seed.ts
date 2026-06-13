import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

async function seed() {
  console.log("🌱 Seeding...");

  // Clear in reverse dependency order
  await db.delete(schema.holoAttendees);
  await db.delete(schema.holoSessions);
  await db.delete(schema.quizResults);
  await db.delete(schema.quizzes);
  await db.delete(schema.userCourseProgress);
  await db.delete(schema.courses);
  console.log("🗑️  Cleared old data");

  const courseRows = await db.insert(schema.courses).values([
    { title:"Mathematics",        description:"Numbers, equations, and problem-solving from algebra to calculus.", tag:"Core Subject",    icon:"📐", color:"#8875ff", totalModules:9,  xpReward:300, difficulty:"beginner" },
    { title:"Biology",            description:"Cells, DNA, ecosystems and the science of living things.",           tag:"Life Sciences",  icon:"🧬", color:"#00cba9", totalModules:10, xpReward:350, difficulty:"beginner" },
    { title:"World History",      description:"From ancient civilisations to modern nations — humanity's greatest story.", tag:"Humanities", icon:"🌍", color:"#ffb84d", totalModules:12, xpReward:400, difficulty:"intermediate" },
    { title:"Chemistry",          description:"Atoms, molecules, reactions and the periodic table explained clearly.", tag:"Physical Sciences", icon:"⚗️", color:"#ff7060", totalModules:8, xpReward:300, difficulty:"intermediate" },
    { title:"English Literature", description:"Critical analysis, creative writing, and great works from Shakespeare to the present.", tag:"Language Arts", icon:"📚", color:"#ff6eb0", totalModules:9, xpReward:250, difficulty:"beginner" },
    { title:"Physics",            description:"Forces, motion, energy and the laws that govern the universe.",      tag:"Physical Sciences", icon:"🔭", color:"#a78bfa", totalModules:10, xpReward:400, difficulty:"advanced" },
  ]).returning();

  const [math, bio, hist, chem, lit, phys] = courseRows;

  await db.insert(schema.quizzes).values([
    // Mathematics
    { courseId: math.id, question:"What is the value of x in: 2x + 5 = 13?", options:["4","3","9","6"], correctIndex:0, explanation:"Subtract 5 from both sides to get 2x = 8, then divide by 2 to get x = 4." },
    { courseId: math.id, question:"What is the derivative of x²?",            options:["2x","x","2","x²"], correctIndex:0, explanation:"Using the power rule d/dx(xⁿ) = nxⁿ⁻¹, the derivative of x² is 2x." },
    // Biology
    { courseId: bio.id,  question:"Which organelle is known as the powerhouse of the cell?", options:["Nucleus","Mitochondria","Ribosome","Golgi apparatus"], correctIndex:1, explanation:"Mitochondria generate ATP through cellular respiration, providing energy for all cellular functions." },
    { courseId: bio.id,  question:"What molecule carries genetic information in most organisms?", options:["RNA","Protein","DNA","Glucose"], correctIndex:2, explanation:"DNA (deoxyribonucleic acid) stores genetic information in a double-helix structure made of nucleotide base pairs." },
    // World History
    { courseId: hist.id, question:"Which ancient wonder of the world still stands today?", options:["Colossus of Rhodes","Great Pyramid of Giza","Hanging Gardens of Babylon","Lighthouse of Alexandria"], correctIndex:1, explanation:"The Great Pyramid of Giza is the only ancient wonder still standing — built around 2560 BCE as a tomb for Pharaoh Khufu." },
    { courseId: hist.id, question:"In what year did World War II end?", options:["1943","1944","1945","1946"], correctIndex:2, explanation:"WWII ended in 1945 — Victory in Europe (VE Day) on May 8 and Victory over Japan (VJ Day) on August 15, 1945." },
    // Chemistry
    { courseId: chem.id, question:"What is the atomic number of Carbon?", options:["6","12","8","4"], correctIndex:0, explanation:"Carbon has atomic number 6, meaning it has 6 protons. Its most common isotope, Carbon-12, has a mass of 12." },
    { courseId: chem.id, question:"How many elements make up water (H₂O)?", options:["1","2","3","4"], correctIndex:1, explanation:"Water contains 2 elements: hydrogen and oxygen. The formula H₂O means 2 hydrogen atoms bonded to 1 oxygen atom." },
    // English Literature
    { courseId: lit.id,  question:"Who wrote 'Romeo and Juliet'?", options:["Charles Dickens","William Shakespeare","Jane Austen","Mark Twain"], correctIndex:1, explanation:"William Shakespeare wrote Romeo and Juliet around 1594–96. It is one of his most famous tragedies about two star-crossed lovers." },
    { courseId: lit.id,  question:"Which literary device gives human qualities to non-human things?", options:["Metaphor","Simile","Personification","Alliteration"], correctIndex:2, explanation:"Personification attributes human traits to objects or ideas — e.g., 'the wind whispered' or 'the sun smiled down on us'." },
    // Physics
    { courseId: phys.id, question:"What is Newton's formula for force?", options:["F = mv","F = ma","F = mc²","F = mgh"], correctIndex:1, explanation:"Newton's Second Law: Force = mass × acceleration (F = ma). A net force on an object causes it to accelerate proportionally." },
    { courseId: phys.id, question:"What is the approximate speed of light in a vacuum?", options:["3 × 10⁶ m/s","3 × 10⁸ m/s","3 × 10¹⁰ m/s","3 × 10⁴ m/s"], correctIndex:1, explanation:"Light travels at ~3 × 10⁸ m/s (300,000 km/s) in a vacuum — the universal speed limit described by special relativity." },
  ]);

  console.log(`✅ Seeded ${courseRows.length} courses and 12 quizzes`);
  console.log("🎉 Done!");
}

seed().catch((e) => { console.error(e); process.exit(1); });
