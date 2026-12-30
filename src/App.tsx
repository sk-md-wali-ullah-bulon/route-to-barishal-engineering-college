import { useCallback, useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, setOwnerKey } from "./api";
import sloganClip from "./assets/voice/slogan.mp3";
import andolonStopClip from "./assets/voice/andolon-stop.mp3";
import geloClip from "./assets/voice/gelo.mp3";
import rickshawFareClip from "./assets/voice/rickshaw-fare.mp3";
import vanPolapanClip from "./assets/voice/van-polapan.mp3";
import ctClip from "./assets/voice/ct.mp3";
import chaClip from "./assets/voice/cha.mp3";
import finishClip from "./assets/voice/finish.mp3";
import cgFareClip from "./assets/voice/cg-fare.mp3";
import cgVanClip from "./assets/voice/cg-van.mp3";
import quizFareClip from "./assets/voice/quiz-fare.mp3";
import backlogClip from "./assets/voice/backlog.mp3";
import attendanceClip from "./assets/voice/attendance.mp3";
import chaBillClip from "./assets/voice/cha-bill.mp3";
import commentInviteClip from "./assets/voice/comment-invite.mp3";
import honeyNutSearchClip from "./assets/voice/honey-nut-search.mp3";
import honeyNutEatClip from "./assets/voice/honey-nut-eat.mp3";
import tiredClip from "./assets/voice/tired.mp3";
import campusStudentsClip from "./assets/voice/campus-students.mp3";
import animalHitClip from "./assets/voice/animal-hit.mp3";
import roadCgCrushClip from "./assets/voice/road-cg-crush.mp3";
import vanSeatClip from "./assets/voice/van-seat.mp3";
import trawlerFishClip from "./assets/voice/trawler-fish.mp3";
import trawlerKandaClip from "./assets/voice/trawler-kanda.mp3";
import trafficJamClip from "./assets/voice/traffic-jam.mp3";
import chaStallClip from "./assets/voice/cha-stall.mp3";
import roadExamClip from "./assets/voice/road-exam.mp3";
import busWarningClip from "./assets/voice/bus-warning.mp3";
import truckWarningClip from "./assets/voice/truck-warning.mp3";
import potholeFunnyClip from "./assets/voice/pothole-funny.mp3";
import boostFunnyClip from "./assets/voice/boost-funny.mp3";
import honeyMoreClip from "./assets/voice/honey-more.mp3";
import nearMissClip from "./assets/voice/near-miss.mp3";
import juniorVaiKhawanClip from "./assets/voice/junior-vai-khawan.mp3";
import juniorApuKhawanClip from "./assets/voice/junior-apu-khawan.mp3";
import juniorApuPleaseClip from "./assets/voice/junior-apu-please.mp3";
import juniorVaiPleaseClip from "./assets/voice/junior-vai-please.mp3";
import juniorVaiTreatClip from "./assets/voice/junior-vai-treat.mp3";
import juniorApuTreatClip from "./assets/voice/junior-apu-treat.mp3";
import juniorCanteenBillClip from "./assets/voice/junior-canteen-bill.mp3";
import campusCrKamlaClip from "./assets/voice/campus-cr-kamla.mp3";
import campusAttendanceRunClip from "./assets/voice/campus-attendance-run.mp3";
import campusLabReportClip from "./assets/voice/campus-lab-report.mp3";
import campusPondAddaClip from "./assets/voice/campus-pond-adda.mp3";
import campusGateJuniorClip from "./assets/voice/campus-gate-junior.mp3";
import finishTreatClip from "./assets/voice/finish-treat.mp3";
import gameOverFunnyClip from "./assets/voice/game-over-funny.mp3";
import baDumTssSfx from "./assets/sfx/ba-dum-tss.mp3";
import boingSfx from "./assets/sfx/boing.mp3";
import bonkSfx from "./assets/sfx/bonk.mp3";
import buzzerSfx from "./assets/sfx/buzzer.mp3";
import clownHornSfx from "./assets/sfx/clown-horn.mp3";
import correctAnswerSfx from "./assets/sfx/correct-answer.mp3";
import evilLaughSfx from "./assets/sfx/evil-laugh.mp3";
import humanLaughingSfx from "./assets/sfx/human-laughing.mp3";
import levelUpSfx from "./assets/sfx/level-up.mp3";
import punchSfx from "./assets/sfx/punch.mp3";
import sadTromboneSfx from "./assets/sfx/sad-trombone.mp3";
import slapSfx from "./assets/sfx/slap.mp3";
import slideWhistleSfx from "./assets/sfx/slide-whistle-up.mp3";
import whistleUpSfx from "./assets/sfx/whistle-up.mp3";
import trawlerEngineSfx from "./assets/sfx/trawler-engine.mp3";
import becLogo from "./assets/bec-logo.png";
import becEmblem from "./assets/bec-emblem.png";
import becCampus from "./assets/bec-campus.jpg";
import { Premium3D } from "./game3d";

// Real BEC logo, preloaded once so the canvas can paint it on the signboard
// in front of the college and on the academic building's front wall.
let becLogoImg: HTMLImageElement | null = null;
let becEmblemImg: HTMLImageElement | null = null;
function loadBecImages() {
  if (typeof Image === "undefined") return;
  if (!becLogoImg) { becLogoImg = new Image(); becLogoImg.src = becLogo; }
  if (!becEmblemImg) { becEmblemImg = new Image(); becEmblemImg.src = becEmblem; }
}
loadBecImages();

// Funny ACTUAL recorded voices (not the phone's robot voice), all in
// বরিশাল্লা ভাষা like every line the characters speak in the game: each
// clip's spoken words are exactly the dialogue line shown when it plays.
// Lines that call the player by their typed name still use device speech,
// since the name is only known at play time. Text outside the game (front
// page, buttons, instructions) stays in চলিত ভাষা.
const VOICE_CLIPS = {
  slogan: { src: sloganClip, speaker: "আন্দোলনের পোলাপান", text: "আমাদের দাবি মানতে হবে! মানতে হবে, মানতে হবে! সিটি ক্যানসেল, ক্যানসেল, ক্যানসেল!" },
  andolonStop: { src: andolonStopClip, speaker: "আন্দোলনের নেতা", text: "থামো থামো থামো! আন্দোলন চলতেছে! আগে মোগো দাবি হুনো, হেরপর সামনে যাও!" },
  gelo: { src: geloClip, speaker: "ভ্যানওয়ালা মামা", text: "গেলো রে গেলো! লাগলো লাগলো! শক্ত কইরা ধরো, রাস্তা কাঁপতেছে!" },
  rickshawFare: { src: rickshawFareClip, speaker: "রিক্সাওয়ালা", text: "আরে মামা! ভাড়া কমাইতে কমাইতে মোর প্যাডেলই খুইল্যা যাইবো!" },
  vanPolapan: { src: vanPolapanClip, speaker: "ভ্যানের পোলাপান", text: "ওডো ওডো! জায়গা নাই, তয় জায়গা আছে! গেলো রে গেলো!" },
  ct: { src: ctClip, speaker: "Campus পোলাপান", text: "কাইলকা সিটি, আইজকা আড্ডা! এইডাই ইঞ্জিনিয়ারিং লাইফ!" },
  cha: { src: chaClip, speaker: "ভ্যানের পোলাপান", text: "চা খাও, গ্যাঞ্জাম থামাও! চায়ের কাপেই বেবাক সমস্যার সমাধান!" },
  finish: { src: finishClip, speaker: "ফেরির মাঝি", text: "পৌঁছাইয়া গ্যাছো! লাহারহাট ফেরিঘাট! আইজকার হিরো তুমিই!" },
  cgFare: { src: cgFareClip, speaker: "রিক্সাওয়ালা", text: "মামা, সিজি কত? সিজি বেশি অইলে ভাড়া কম, সিজি কম অইলে ভাড়া ডাবল! মোর প্যাডেলও সিজি দেইখ্যা ঘোরে!" },
  cgVan: { src: cgVanClip, speaker: "ভ্যানওয়ালা মামা", text: "মামা, সিজি দিয়া কি ভ্যান চলে? সিজি বাসায় থুইয়া টাহা বাইর করো! ভ্যান তেল খায়, সিজি খায় না!" },
  quizFare: { src: quizFareClip, speaker: "রিক্সাওয়ালা", text: "মামা, ভাড়া কমাইতে চাইলে কুইজের উত্তর দ্যাও! কারেন্টের একক কী? ভুল অইলে ভাড়া বাড়বো, ঠিক অইলে হাসি ফ্রি!" },
  backlog: { src: backlogClip, speaker: "Campus পোলাপান", text: "ব্যাকলগ থাকলে ভাড়া ফ্রি, তয় সেমিস্টারের আগের রাইতে কান্নাও এক্কেরে ফ্রি! হা হা হা!" },
  attendance: { src: attendanceClip, speaker: "গেটের মামা", text: "অ্যাটেনডেন্স কম, আবার ভাড়াও কমাইতে চাও? মামা, দুইডা ডিসকাউন্ট একলগে অইবো না!" },
  chaBill: { src: chaBillClip, speaker: "Canteen-এর মামা", text: "মামা, চায়ের বিল বাকি তিন মাস! সিজি দিয়া বিল শোধ অইবো না, টাহা লাগবো টাহা!" },
  // Game শেষে comment box-এ যা লেখা আছে, হুবহু সেই লেখাটাই voice-এ শোনায়
  // (সংখ্যাগুলো শোনার মতো করে বলা: 2000 = দুই হাজার)।
  honeyNutSearch: { src: honeyNutSearchClip, speaker: "তুমি", text: "ওই Honey Nut কই রে! পা কাঁপতেছে, প্যাডেল কাঁপতেছে! Honey Nut না পাইলে মুই এহানেই শুইয়া পড়মু!" },
  honeyNutEat: { src: honeyNutEatClip, speaker: "তুমি", text: "Honey Nut পাইছি রে! কচকচ কইর‌্যা খাইলাম, শক্তি আইয়া পড়লো! এহন রিক্সা রকেট, পা দুইডা মোটর!" },
  tired: { src: tiredClip, speaker: "তুমি", text: "আরে বাবা, tired হইয়া গেছি রে! হাঁটতে হাঁটতে পা শেষ, রিক্সায় বইয়াও ঘুম আসে! ওই Honey Nut কই রে!" },
  campusStudents: { src: campusStudentsClip, speaker: "Campus পোলাপান", text: "Campus-এ পোলাপান বেবাকে আছে রে! কেউ class-এ দৌড়ায়, কেউ canteen-এ, কেউ মাঠে গোল দিলো! এইডাই campus life!" },
  animalHit: { src: animalHitClip, speaker: "সবাই", text: "আরে আরে! প্রাণীর গায়ে লাগলো রে! Point কাটা গেলো! ছাগল-কাকরে সাইড দিয়া যাও ভাই!" },
  // Owner: "aro kisu voice lagbe at least 20 ta whole game a jeigula repeat
  // hobe" — ei 28-ta notun human voice pura game-e ghure ghure bajbe
  // (rasta, trawler, campus, boost, near miss, finish, game over).
  // Junior-der khawanir voice ulta-palta moja: "vai khawan" meye konthe,
  // "apu khawan" chhele konthe (owner: "vai re meye konto apu re cele kontho").
  roadCgCrush: { src: roadCgCrushClip, speaker: "রিক্সাওয়ালা", text: "মামা, সিজি শুনলে মোর রিক্সার বেল নিজে নিজে বাজে! সিজি কম হইলে বেল কাঁদে, বেশি হইলে বেল হাসে!" },
  vanSeat: { src: vanSeatClip, speaker: "ভ্যানওয়ালা মামা", text: "ওডো ওডো! ভ্যানে জায়গা নাই, তয় মন বড় থাকলে জায়গা অইয়া যায়! পা গুটাইয়া বও!" },
  trawlerFish: { src: trawlerFishClip, speaker: "মাঝি ভাই", text: "নদীর মাছ জিগায়, ইঞ্জিনিয়ার ভাই, সার্কিটে কারেন্ট যায়, নদীতে স্রোত যায় — দুইডাই সামলাও!" },
  trawlerKanda: { src: trawlerKandaClip, speaker: "তুমি", text: "আরে কান্দা ফাইটা গেল, কি মনে কইরা যে বরিশালে পড়তে আইছিলাম!" },
  trafficJam: { src: trafficJamClip, speaker: "ট্রাফিক মামা", text: "জ্যাম লাগছে রে! গাড়ি থামছে, তয় মোগো মুখ থামে নাই! হর্ন বাজাও, গল্প চালাও!" },
  chaStall: { src: chaStallClip, speaker: "চায়ের দোকানদার", text: "চা খাও, মাথা ঠান্ডা করো! সিটি কাইলকা, চা আইজকা — কোনডা আগে, বুইঝ্যা লও!" },
  roadExam: { src: roadExamClip, speaker: "পথচারী ছাত্রী", text: "পরীক্ষার হলে মাথা খালি, canteen-এ মাথা ভর্তি! এই রহস্য ইঞ্জিনিয়াররাও বোঝে নাই!" },
  busWarning: { src: busWarningClip, speaker: "বাস ড্রাইভার", text: "বাস আইতেছে রে! এইডা ভাঙে না, point কাটে! lane বদলাও, হিরো সাজতে যাইও না!" },
  truckWarning: { src: truckWarningClip, speaker: "ট্রাক ড্রাইভার", text: "ট্রাকের হর্ন শুনছো? এইডা লোহার পাহাড়! সাইড দ্যাও, point বাঁচাও!" },
  potholeFunny: { src: potholeFunnyClip, speaker: "ভ্যানওয়ালা মামা", text: "গর্ত আইতেছে রে! চাকা পড়লে ঝাঁকি, মন পড়লে কবিতা! শক্ত কইর‌্যা ধরো!" },
  boostFunny: { src: boostFunnyClip, speaker: "তুমি", text: "জোরে টান! চুল উড়তেছে, রাস্তা পিছনে দৌড়াইতেছে! Honey Nut, শক্তি দ্যাও!" },
  honeyMore: { src: honeyMoreClip, speaker: "তুমি", text: "Honey Nut কই রে! পেট কয় খাও, পা কয় থামো, মন কয় লাহারহাট যাও!" },
  nearMiss: { src: nearMissClip, speaker: "সবাই", text: "উফ! এক চুলের লাইগা বাঁইচা গেলা! Near miss মানেই বুক ধড়ফড়, point ঝরঝর!" },
  juniorVaiKhawan: { src: juniorVaiKhawanClip, speaker: "জুনিয়র মেয়েরা", text: "ভাই, খাওয়ান! ভাই, খাওয়ান! campus-এ আইছেন, canteen-এ চা-সিঙ্গারা না খাওয়াইলে ছাড়মু না!" },
  juniorApuKhawan: { src: juniorApuKhawanClip, speaker: "জুনিয়র ছেলেরা", text: "আপু, খাওয়ান! আপু, খাওয়ান! campus-এ আইছেন, canteen-এ চা-সিঙ্গারা না খাওয়াইলে ছাড়মু না!" },
  juniorApuPlease: { src: juniorApuPleaseClip, speaker: "জুনিয়র ছেলেরা", text: "আজকে খাওয়াইতেই হবে, নাইলে ছাড়বো না! প্লিজ আপু, প্লিজ আপু! চা-সিঙ্গারা হইলেও চলবো!" },
  juniorVaiPlease: { src: juniorVaiPleaseClip, speaker: "জুনিয়র মেয়েরা", text: "ভাইয়ার খেররে, প্লিজ ভাইয়া! আজকে খাওয়াইতেই হবে, নাইলে ছাড়বো না! চা-সিঙ্গারা হইলেও চলবো!" },
  juniorVaiTreat: { src: juniorVaiTreatClip, speaker: "জুনিয়র মেয়েরা", text: "ভাই, treat দ্যান! জুনিয়ররা খালি পেটে, canteen-এর মামা হাসতেছে! এক কাপ চা হইলেও ইতিহাস হইবো!" },
  juniorApuTreat: { src: juniorApuTreatClip, speaker: "জুনিয়র ছেলেরা", text: "আপু, treat দ্যান! জুনিয়ররা খালি পেটে, canteen-এর মামা হাসতেছে! এক কাপ চা হইলেও ইতিহাস হইবো!" },
  juniorCanteenBill: { src: juniorCanteenBillClip, speaker: "Campus পোলাপান", text: "খাওয়ানির বিল শুইন্যা সিনিয়র পালায়, জুনিয়র হাসে! চায়ের কাপেই campus-এর শান্তি!" },
  campusCrKamla: { src: campusCrKamlaClip, speaker: "Campus পোলাপান", text: "CR মানেই বিনা পয়সায় খাটা কামলা! স্যারের কাম, পোলাপানের অভিযোগ, তয় treat চাইলে সবাই হাজির!" },
  campusAttendanceRun: { src: campusAttendanceRunClip, speaker: "Campus পোলাপান", text: "attendance-এর ডাক পড়ছে! দৌড় দ্যাও, দৌড় দ্যাও! class-এ পৌঁছাইলে হিরো, না পৌঁছাইলে গল্প!" },
  campusLabReport: { src: campusLabReportClip, speaker: "Campus পোলাপান", text: "lab report বাকি, viva সামনে! মুখে হাসি, বুকে ঢিপঢিপ! ইঞ্জিনিয়ারিং লাইফ এমনই!" },
  campusPondAdda: { src: campusPondAddaClip, speaker: "Campus পোলাপান", text: "পুকুরপাড়ে আড্ডা, মাঠে ফুটবল, canteen-এ চা! পড়া কাইলকা, গল্প আইজকা!" },
  campusGateJunior: { src: campusGateJuniorClip, speaker: "গেটের মামা", text: "গেট দিয়া ঢুকলেই জুনিয়ররা ধরবো — খাওয়ান, খাওয়ান! পকেট সামলাইয়া ঢোকো!" },
  finishTreat: { src: finishTreatClip, speaker: "জুনিয়ররা", text: "ফেরিঘাট পৌঁছাইছো, হিরো হইছো! এহন treat-এর পালা, জুনিয়ররা লাইন দিছে!" },
  gameOverFunny: { src: gameOverFunnyClip, speaker: "সবাই", text: "life শেষ, তয় হাসি শেষ না! আবার শুরু করো, এইবার কাক-ছাগলরে সাইড দিয়া যাও!" },
  commentInvite: { src: commentInviteClip, speaker: "Comment box", text: "গেমটা আরও কীভাবে ভালো করা যায়, কমেন্টে লেখো, দুই হাজার শব্দ পর্যন্ত! ক্যাম্পাসের ছবি বা ভিডিও থাকলে এই কমেন্ট বক্সের ভিতরেই আপলোড করে দাও, সরাসরি ওনারের ড্রাইভে যাবে। কমেন্ট শুধু ওনারের কাছেই যাবে, পাবলিক হবে না।" },
} as const;
type ClipId = keyof typeof VOICE_CLIPS;

// Owner-er namano copyright-free asol sound (CC0): mukhe "tus thas" kore
// banano sound hobe na — vanga, dhakka, hasi, horn sob ei download kora
// real sound diyei hobe. Dialogue voice alada, kintu sob effect ekhan theke.
const SFX_CLIPS = {
  baDumTss: baDumTssSfx,
  boing: boingSfx,
  bonk: bonkSfx,
  buzzer: buzzerSfx,
  clownHorn: clownHornSfx,
  correctAnswer: correctAnswerSfx,
  evilLaugh: evilLaughSfx,
  humanLaughing: humanLaughingSfx,
  levelUp: levelUpSfx,
  punch: punchSfx,
  sadTrombone: sadTromboneSfx,
  slap: slapSfx,
  slideWhistle: slideWhistleSfx,
  whistleUp: whistleUpSfx,
  // Trawler engine: "boat engine throaty" by kyles, Freesound 453770, CC0
  // (commercial use allowed, no attribution required) — downloaded real
  // recording, trimmed to a 12s loop. https://freesound.org/people/kyles/sounds/453770/
  trawlerEngine: trawlerEngineSfx,
} as const;
type SfxId = keyof typeof SFX_CLIPS;

// Campus-e junior-der khawanir dabi: chhele khelle "vai khawan" (meye
// konthe), meye khelle "apu khawan" (chhele konthe) — baki campus voice
// duijoner jonnoi ghure ghure bajbe.
const CAMPUS_VOICE_POOL_VAI: ClipId[] = [
  "juniorVaiKhawan", "juniorVaiPlease", "juniorVaiTreat", "juniorCanteenBill",
  "campusCrKamla", "campusAttendanceRun", "campusLabReport", "campusPondAdda",
  "campusGateJunior", "ct", "backlog", "attendance", "chaBill",
];
const CAMPUS_VOICE_POOL_APU: ClipId[] = [
  "juniorApuKhawan", "juniorApuPlease", "juniorApuTreat", "juniorCanteenBill",
  "campusCrKamla", "campusAttendanceRun", "campusLabReport", "campusPondAdda",
  "campusGateJunior", "ct", "backlog", "attendance", "chaBill",
];

// Input limits (same as the server API validation).
const FIELDS = {
  submitScore: { name: { maxLength: 40, required: true } },
  submitComment: { message: { maxLength: 20000, required: true } },
};

// Standalone (Vercel) build: no Muse shell, so the top safe-area spacer is
// a plain div using the browser's own safe-area inset.
function SafeAreaTopScrim({ backgroundColor }: { backgroundColor?: string }) {
  return <div aria-hidden style={{ height: "env(safe-area-inset-top, 0px)", backgroundColor }} />;
}

// Owner unlock for the private comment inbox: open the game once with
// ?owner=<OWNER_KEY> (the key set in Vercel env vars); it is remembered on
// this device only. The server checks the key on every inbox request.
function loadOwnerKey(): string {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("owner");
    if (fromUrl) {
      localStorage.setItem("bec-owner-key", fromUrl);
      return fromUrl;
    }
    return localStorage.getItem("bec-owner-key") ?? "";
  } catch {
    return "";
  }
}

type PlayerType = "student" | "guest" | "cr"; // cr = আমি CR, বিনা পয়সায় খাটা কামলা 😂
type Mode = "day" | "night";
// 3 ta format-ei khela jabe: Low (shohoj), Medium, Hard (kothin).
// Player-er speed sob format-e ek-i (game sesh korte kompokkhe 5 minute
// lagbei), bodlay sudhu bipod: gari/kak/chhagoler speed ar sonkhya,
// gorto koto ghono, ar score multiplier.
type Difficulty = "low" | "medium" | "hard";
const DIFFICULTY_LABEL: Record<Difficulty, string> = { low: "🟢 Low · ৩ মিনিট", medium: "🟡 Medium · ৫ মিনিট", hard: "🔴 Hard · ৭ মিনিট" };
const DIFFICULTY_CFG: Record<Difficulty, { trafficSpeed: number; obstacleGap: number; potholeEvery: number; scoreMult: number; timeMult: number; minutes: number; desc: string }> = {
  low: { trafficSpeed: 0.72, obstacleGap: 1950, potholeEvery: 12, scoreMult: 0.8, timeMult: 1.75, minutes: 3, desc: "৩ মিনিটের সহজ খেলা — গাড়ি ধীরে, গরু-ছাগল খুব কম, গর্ত প্রায় নেই" },
  medium: { trafficSpeed: 1, obstacleGap: 1500, potholeEvery: 8, scoreMult: 1, timeMult: 1.05, minutes: 5, desc: "৫ মিনিটের normal খেলা — আসল route-এর মতোই, Honey Nut খুঁজে শক্তি রাখো" },
  hard: { trafficSpeed: 1.32, obstacleGap: 1120, potholeEvery: 6, scoreMult: 1.5, timeMult: 0.75, minutes: 7, desc: "৭ মিনিটের challenge — গাড়ি জোরে আর বেশি, score দেড় গুণ!" },
};
// Sob view-ei thakbe: 3D Premium (default — chhoto character, samner rasta
// boro kore dekha jay, campus-e wide view), side, back, front.
// Button diye jekono somoy view bodlano jay.
type ViewMode = "3d" | "side" | "back" | "front";
const VIEW_LABEL: Record<ViewMode, string> = { "3d": "✨ 3D Premium", side: "↔️ Side view", back: "🎥 Back view", front: "👀 Front view" };
type CharId = "student" | "studentGirl" | "teacher" | "rickshawHero";
type Modal = "fare1" | "trawler" | "fare2" | "gate" | "calling" | "campusView" | "andolon" | "exitGate" | "saheberhat" | "finish" | "gameOver" | null;

// ---- lomba route (owner: "game sesh korte 5 min lage jano at least") ----
// Prottek leg lomba kore deoa: van-e gele-o pura game kompokkhe 5 minute,
// hete gele aro beshi. Stoppage gulo ager motoi sob ache, vitore stoppage
// shoho — prottek stoppage-e gari aste hobe ar ghoshona hobe
// "ei jaygay chole aschi, erpor oi jayga ashtese".
const LAUNCHGHAT_X = 20200;
const CHARKAUA_X = 29200;
const GATE_X = 49200; // Engineering College main gate
const EEE_X = 51200;
const ANDOLON_X = 53200; // polapan roadblock inside the campus, EEE -> CE path
const CE_X = 55200;
const TEACHER_X = 57200;
const CANTEEN_X = 58800;
const FIELD_X = 60200;
const CAMPUS_END_X = 61400;
const EXIT_X = 62460; // gate diye ber hoye abar purono route-e
const SAHEBERHAT_X = 84500;
const FINISH_X = 100940;
const inRiverZone = (x: number) => x > 19900 && x < 29500;
const inCampusZone = (x: number) => x > 48700 && x < 62900;

const W = 800;
const H = 500;
const GROUND = 418;

interface Stop { name: string; x: number; line: string; speaker: string }
const STOPS: Stop[] = [
  { name: "নথুল্লাবাদ", x: 200, speaker: "ভ্যানওয়ালা মামা", line: "লঞ্চঘাট যাইবেন? ভ্যানে ৩০ টাহা, রিক্সায় ৬০ টাহা, এক্কেরে হাওয়ার বেগে!" },
  { name: "BM College", x: 3500, speaker: "ছাত্র", line: "BM College-এ চলে আসছি! এহন জেলখানা মোড় আসতেছে!" },
  { name: "জেলখানা মোড়", x: 6800, speaker: "ট্রাফিক মামা", line: "জেলখানা মোড়ে চলে আসছি! আস্তে আস্তে, মোড়ে জ্যাম আছে, তয় মনডা ভালো আছে!" },
  { name: "নতুন বাজার", x: 10100, speaker: "দোকানদার", line: "নতুন বাজারে চলে আসছি! চা খাইয়া যান, গরম গরম!" },
  { name: "সদর রোড", x: 13400, speaker: "পথচারী", line: "সদর রোডে চলে আসছি, এইডা মানেই বরিশালের প্রাণ!" },
  { name: "কাকলীর মোড়", x: 16700, speaker: "রিক্সাওয়ালা", line: "কাকলীর মোড়ে চলে আসছি, লঞ্চঘাট এহন সামনেই!" },
  { name: "লঞ্চঘাট", x: LAUNCHGHAT_X, speaker: "মাঝি ভাই", line: "লঞ্চঘাটে চলে আসছি! ট্রলারে ওডেন, নদী পার হুদা ৫ টাহা!" },
  { name: "চরকাউয়া", x: CHARKAUA_X, speaker: "ভ্যানওয়ালা", line: "চরকাউয়ায় চলে আসছি! Engineering College-এর ভ্যান-রিক্সা এইহান থেইক্যাই!" },
  { name: "জিরো পয়েন্ট", x: 34200, speaker: "ছাত্রী", line: "জিরো পয়েন্টে চলে আসছি, তয় মোগো energy full!" },
  { name: "দিনারের পোল", x: 39200, speaker: "বৃদ্ধ চাচা", line: "দিনারের পোলে চলে আসছি! পোল পার অইলেই দুর্গাপুর হাট, সাবধানে যাইও বাবা।" },
  { name: "দুর্গাপুর হাট", x: 44200, speaker: "হাটের দোকানদার", line: "দুর্গাপুর হাটে চলে আসছি! এইহানে বেবাক পাওয়া যায়, হুদা পরীক্ষার প্রশ্ন ছাড়া!" },
  { name: "Engineering College", x: GATE_X, speaker: "গেটের মামা", line: "Engineering College-এ চলে আসছি! আহো আহো, Barishal Engineering College-এ স্বাগতম!" },
  { name: "রায়পুরা", x: 68000, speaker: "কৃষক চাচা", line: "রায়পুরায় চলে আসছি! বাতাসে ধানক্ষেতের গন্ধ!" },
  { name: "চরপত্তনিয়া", x: 73500, speaker: "ছাত্র", line: "চরপত্তনিয়ায় চলে আসছি, মোল্লারহাওলা সামনে!" },
  { name: "মোল্লারহাওলা", x: 79000, speaker: "ভ্যানওয়ালা", line: "মোল্লারহাওলায় চলে আসছি! আর একটু গেলেই সাহেবেরহাট।" },
  { name: "সাহেবেরহাট", x: SAHEBERHAT_X, speaker: "চায়ের দোকানদার", line: "সাহেবেরহাটে চলে আসছি! এইহানকার চা না খাইলে যাত্রাডাই অসম্পূর্ণ!" },
  { name: "টুঙ্গিবাড়িয়া", x: 90000, speaker: "পথচারী", line: "টুঙ্গিবাড়িয়ায় চলে আসছি, লাহারহাট এহন চোখের সামনে!" },
  { name: "লাহারহাট বাজার", x: 95500, speaker: "বাজারের মামা", line: "লাহারহাট বাজারে চলে আসছি! ফেরিঘাট আর এক দৌড়!" },
  { name: "লাহারহাট ফেরিঘাট", x: 101000, speaker: "ফেরির মাঝি", line: "লাহারহাট ফেরিঘাটে পৌঁছাইয়া গ্যাছেন! এই যাত্রা শেষ, গল্প শুরু!" },
];

const CHARACTERS: { id: CharId; name: string; desc: string; shirt: string; skin: string }[] = [
  { id: "student", name: "BEC ছাত্র", desc: "ব্যাগ কাঁধে, class-এর তাড়া", shirt: "#0e7c86", skin: "#c68642" },
  { id: "studentGirl", name: "BEC ছাত্রী", desc: "ব্যাগ কাঁধে, full confident", shirt: "#e4572e", skin: "#e0ac69" },
  { id: "teacher", name: "Teacher Special", desc: "স্যার/ম্যাডাম special character", shirt: "#283593", skin: "#c68642" },
  { id: "rickshawHero", name: "রিক্সা হিরো", desc: "গামছা মাথায়, রাস্তার রাজা", shirt: "#f2b705", skin: "#8d5524" },
];

// 3 ta lane: 0 = bam / durer lane, 1 = majher lane, 2 = dan / kacher lane.
// Konta kon lane-e ache ekhon clear bojha jabe: rastay sada lane line,
// gari lane-er majhkhane, ar bipod thakle lane-e lal warning.
const LANE_GROUND = [GROUND - 30, GROUND, GROUND + 30];
function laneGroundY(lanePos: number): number {
  const a = LANE_GROUND[0] ?? GROUND;
  const b = LANE_GROUND[1] ?? GROUND;
  const c = LANE_GROUND[2] ?? GROUND;
  return lanePos <= 1 ? a + (b - a) * Math.max(0, lanePos) : b + (c - b) * Math.min(1, lanePos - 1);
}
function laneScale(lane: number): number {
  return lane === 0 ? 0.82 : lane === 2 ? 1.14 : 1;
}

interface Obstacle { x: number; kind: "goat" | "cow" | "pothole" | "puddle"; lane: number }
interface Collectible { x: number; y: number; kind: "coin" | "cha" | "book" | "honey"; taken: boolean; lane: number }
interface Particle { x: number; y: number; vx: number; vy: number; life: number; color: string; size: number; shape?: "dot" | "shard" | "star" | "smoke" }
interface Traffic { x: number; kind: "auto" | "car" | "rickshaw" | "bus" | "truck" | "crow"; speed: number; honked: boolean; lane: number; brokenUntil: number; counted: boolean }
interface BreakFx { x: number; lane: number; kind: string; label: string; startedAt: number; until: number }
function obstacleX(o: Obstacle, now: number): number {
  // Goat/cow wander slowly across the road — but animals are rare now,
  // the road belongs to cars and rickshaws (owner).
  if (o.kind === "goat") return o.x + Math.sin(now / 900 + o.x) * 85;
  if (o.kind === "cow") return o.x + Math.sin(now / 1500 + o.x) * 55;
  return o.x;
}
const TRAFFIC_LABEL: Record<Traffic["kind"], string> = {
  auto: "অটো", car: "গাড়ি", rickshaw: "রিক্সা", bus: "বাস", truck: "ট্রাক", crow: "কাক",
};

function buildObstacles(difficulty: Difficulty): Obstacle[] {
  // Owner: "rasta te goru chhagol eto besi na ene gari ano, rickshaw ano".
  // Tai prani khub-i kom (proti 6-tar moddhe 1-ta, chhagol/goru ghure),
  // gorto aro kom, baki panir puddle. Asol bipod ekhon gari-rickshaw.
  const cfg = DIFFICULTY_CFG[difficulty];
  const out: Obstacle[] = [];
  let i = 0;
  let animalIdx = 0;
  for (let x = 2600; x < FINISH_X - 600; x += cfg.obstacleGap) {
    if (inRiverZone(x)) continue; // river + ghats
    if (inCampusZone(x)) continue; // campus
    let kind: Obstacle["kind"] = "puddle";
    if (i % cfg.potholeEvery === cfg.potholeEvery - 1) kind = "pothole";
    else if (i % 6 === 3) { kind = animalIdx % 2 === 0 ? "goat" : "cow"; animalIdx++; }
    out.push({ x: x + ((i * 137) % 320), kind, lane: [0, 2, 1][i % 3] ?? 1 });
    i++;
  }
  return out;
}

function buildCollectibles(): Collectible[] {
  // Honey Nut (owner): hatte hatte ar rickshaw-te uthe tired hoye jaba,
  // tai rastay Honey Nut khujte hobe — khele sokti (energy) asbe.
  // Proti 5-tar moddhe 1-ta Honey Nut jar, baki coin/cha/book.
  const out: Collectible[] = [];
  const kinds: Collectible["kind"][] = ["coin", "cha", "book", "coin"];
  let i = 0;
  for (let x = 1400; x < FINISH_X - 300; x += 1250) {
    const arc = i % 4;
    const lane = [1, 0, 2, 1][i % 4] ?? 1;
    const kind: Collectible["kind"] = i % 5 === 2 ? "honey" : kinds[i % 4] ?? "coin";
    out.push({ x, y: (LANE_GROUND[lane] ?? GROUND) - 54 - arc * 26, kind, taken: false, lane });
    i++;
  }
  return out;
}

interface GameState {
  x: number; y: number; vy: number; facing: 1 | -1; runPhase: number; moving: boolean;
  taka: number; points: number; time: number; stopIdx: number;
  vehicle: "none" | "van" | "rickshaw"; boostUntilX: number; boost: number;
  trawlerPaid: boolean; onBoat: boolean; fare2Paid: boolean; entered: boolean; escort: boolean;
  stamps: string[]; teacherBlessed: boolean; finished: boolean; finalScore: number;
  stumbleUntil: number; hitCooldownUntil: number; fightUntil: number; callUntil: number;
  obstacles: Obstacle[]; collectibles: Collectible[]; particles: Particle[]; traffic: Traffic[];
  combo: number; dustAt: number;
  // lane: kon lane-e acho (0/1/2), lanePos: smooth kore lane bodlanor animation,
  // dir: samne (1) na campus theke gate-e ferot (-1)
  lane: number; lanePos: number; dir: 1 | -1;
  dialogue: string; speaker: string; objective: string;
  exitedCampus: boolean; canteenDone: boolean; fieldDone: boolean;
  nextShoutAt: number; shoutText: string; shoutUntil: number;
  nextCampusTalkAt: number; campusTalkIdx: number; exitDodge: "none" | "active" | "done";
  andolonDone: boolean; voiceFlip: boolean;
  // difficulty format + stoppage-e aste howa + campus theke ber hoye
  // hete/van/rickshaw choice (van-e Saheberhat 10, Laharhat 25 taka)
  difficulty: Difficulty; stopSlowUntil: number; talkIdx: number;
  vanDest: "saheberhat" | "laharhat" | null; saheberhatDone: boolean;
  carBumps: number; badHits: number; collects: number;
  // Life lines: total 10. Garite (auto/bus/truck) 3 dhakka = 1 life sesh,
  // pakhi/kak/chhagol-vera 10 ta = 1.5 life sesh, campus-er vitore mair = 1 life.
  lives: number; carHits: number; animalHits: number; campusMair: number; gameOver: boolean;
  // Honey Nut energy: hatte/rickshaw-te tired, Honey Nut khele sokti asbe.
  energy: number; honeyCount: number; nextHoneyShoutAt: number; honeyVoiceIdx: number;
  // Notun 28 voice ghure ghure bolar counter: near miss ar gari/kak warning.
  nearMissCount: number; warningVoiceIdx: number;
  // Dhakka dile samne venge jawa animation (bus/truck bade sob kichute).
  breakFx: BreakFx | null; bumpCount: number;
  // Jore tan (owner): button chepe dhore rakhlei gati bare (boostFactor
  // 1 theke ~2.3), chharlei aste aste kome. Jore tan dile energy-o beshi
  // khay, tai Honey Nut kheye sokti rakhte hobe. Energy 0 hole tan hobe na.
  boostHeld: boolean; boostFactor: number; brakeUntil: number; boostShoutAt: number; boostCount: number;
  boatBoostUntil: number; boatVoiceDone: boolean;
}

function freshGame(difficulty: Difficulty = "low"): GameState {
  const dcfg = DIFFICULTY_CFG[difficulty];
  const sp = (base: number) => Math.round(base * dcfg.trafficSpeed);
  // Bus/truck kokhono ekloge asbe na: boro gari gulor majhe boro gap,
  // prottekta alada lane-e. Low-te gari kom ar dhire, Hard-e beshi ar jore.
  // Owner: goru-chhagol kom, gari ar rickshaw beshi. Bus/truck kom ar
  // kokhono ekloge na; chhoto gari/rickshaw/auto-te dhakka dilei point
  // ar venge jawa animation, bus/truck-e point kata.
  const mk = (x: number, kind: Traffic["kind"], speed: number, lane: number): Traffic =>
    ({ x, kind, speed: sp(speed), honked: false, lane, brokenUntil: 0, counted: false });
  const traffic: Traffic[] = [
    mk(5200, "car", 205, 1),
    mk(8400, "rickshaw", 118, 2),
    mk(11600, "auto", 175, 0),
    mk(15200, "truck", 118, 2),
    mk(38600, "car", 212, 0),
    mk(42400, "rickshaw", 122, 1),
    mk(46200, "crow", 260, 2),
    mk(66800, "auto", 185, 2),
    mk(70600, "car", 208, 1),
    mk(74800, "rickshaw", 120, 0),
    mk(79200, "bus", 128, 2),
    mk(88400, "car", 214, 2),
    mk(92600, "rickshaw", 124, 1),
    mk(96800, "auto", 188, 0),
  ];
  if (difficulty === "low") {
    // Low-te boro gari pray nai, chhoto gari-o kom ar dhire
    traffic.splice(3, 1); // truck bad
    traffic.splice(9, 1); // bus bad (index sore geche)
    traffic.splice(4, 1); // ekta rickshaw-o bad
  }
  if (difficulty === "hard") {
    traffic.push(
      mk(13200, "bus", 132, 0),
      mk(44600, "car", 220, 2),
      mk(72800, "crow", 285, 2),
      mk(90600, "truck", 124, 0),
    );
  }
  return {
    x: 200, y: GROUND, vy: 0, facing: 1, runPhase: 0, moving: false,
    taka: 200, points: 0, time: 0, stopIdx: 0,
    vehicle: "none", boostUntilX: 0, boost: 1,
    trawlerPaid: false, onBoat: false, fare2Paid: false, entered: false, escort: false,
    stamps: [], teacherBlessed: false, finished: false, finalScore: 0,
    stumbleUntil: 0, hitCooldownUntil: 0, fightUntil: 0, callUntil: 0,
    obstacles: buildObstacles(difficulty), collectibles: buildCollectibles(), particles: [],
    traffic,
    combo: 0, dustAt: 0, lane: 1, lanePos: 1, dir: 1,
    exitedCampus: false, canteenDone: false, fieldDone: false,
    nextShoutAt: 6, shoutText: "", shoutUntil: 0,
    nextCampusTalkAt: 0, campusTalkIdx: 0, exitDodge: "none",
    andolonDone: false, voiceFlip: false, carBumps: 0, badHits: 0, collects: 0,
    difficulty, stopSlowUntil: 0, talkIdx: 0,
    vanDest: null, saheberhatDone: false,
    lives: 10, carHits: 0, animalHits: 0, campusMair: 0, gameOver: false,
    energy: 100, honeyCount: 0, nextHoneyShoutAt: 0, honeyVoiceIdx: 0,
    nearMissCount: 0, warningVoiceIdx: 0,
    breakFx: null, bumpCount: 0,
    boostHeld: false, boostFactor: 1, brakeUntil: 0, boostShoutAt: 0, boostCount: 0,
    boatBoostUntil: 0, boatVoiceDone: false,
    dialogue: "লঞ্চঘাট যাইবেন? ভ্যানে ৩০ টাহা, রিক্সায় ৬০ টাহা!", speaker: "ভ্যানওয়ালা মামা",
    objective: "নথুল্লাবাদ থেকে লঞ্চঘাটের গাড়ি ঠিক করো",
  };
}

function fmtLives(v: number): string {
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
}

function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// ---- Save progress + Daily challenge + Character shop (owner 2026-12-30) ----
// সবই এই phone/browser-এ save থাকে (localStorage): মাঝপথে বের হলেও ওই
// জায়গা থেকে আবার শুরু, প্রতিদিন নতুন mission, আর point/coin দিয়ে
// rickshaw colour, bell, LED, dress unlock — কেনা জিনিস game-এ সত্যি দেখা যায়।
type ShopCat = "rickshaw" | "bell" | "led" | "dress";
interface ShopItem { id: string; cat: ShopCat; name: string; desc: string; price: number; emoji: string; color?: string; bellRate?: number; bellVolume?: number }
const SHOP_CAT_LABEL: Record<ShopCat, string> = {
  rickshaw: "🛺 Rickshaw colour",
  bell: "🔔 Bell / horn",
  led: "💡 LED light",
  dress: "👕 Dress",
};
const SHOP_ITEMS: ShopItem[] = [
  { id: "rick-red", cat: "rickshaw", name: "লাল রকেট রিক্সা", desc: "লাল রঙের রিক্সা, রাস্তায় সবাই তাকাবে", price: 150, emoji: "🛺", color: "#e4572e" },
  { id: "rick-purple", cat: "rickshaw", name: "বেগুনি রাজা রিক্সা", desc: "রাজকীয় বেগুনি, campus-এ entry হবে রাজার মতো", price: 250, emoji: "👑", color: "#7b2d8b" },
  { id: "rick-gold", cat: "rickshaw", name: "সোনালি হিরো রিক্সা", desc: "সোনার মতো ঝকঝকে, রোদে চোখ ধাঁধাবে", price: 400, emoji: "✨", color: "#f2b705" },
  { id: "rick-black", cat: "rickshaw", name: "কালো VIP রিক্সা", desc: "কালো VIP style, রাতে পুরো premium", price: 600, emoji: "🖤", color: "#263238" },
  { id: "bell-ghonta", cat: "bell", name: "ঘণ্টা বেল", desc: "টিং টিং! ছোট্ট মিষ্টি ঘণ্টার শব্দ", price: 100, emoji: "🔔", bellRate: 1.9, bellVolume: 0.5 },
  { id: "bell-clown", cat: "bell", name: "Clown horn Pro", desc: "জোরে প্যাঁ প্যাঁ, কাক-ছাগল সব পালাবে", price: 200, emoji: "📣", bellRate: 1.05, bellVolume: 0.95 },
  { id: "bell-bus", cat: "bell", name: "বাস হর্ন ভারী", desc: "ভারী বাসের হর্ন, শুনলেই রাস্তা ফাঁকা", price: 300, emoji: "🚌", bellRate: 0.55, bellVolume: 1 },
  { id: "led-blue", cat: "led", name: "নীল LED", desc: "পায়ের নিচে নীল আলোর glow, রাতে জ্বলজ্বল", price: 180, emoji: "💙", color: "#38bdf8" },
  { id: "led-pink", cat: "led", name: "গোলাপি LED", desc: "গোলাপি glow, ছবিতে পুরো hero look", price: 280, emoji: "💗", color: "#f472b6" },
  { id: "led-rainbow", cat: "led", name: "রঙধনু LED", desc: "রং বদলাতে থাকবে, পুরো disco রিক্সা!", price: 500, emoji: "🌈", color: "rainbow" },
  { id: "dress-green", cat: "dress", name: "সবুজ পাঞ্জাবি", desc: "সবুজ পাঞ্জাবি look, মাঠে মানাবে দারুণ", price: 120, emoji: "👕", color: "#2e7d32" },
  { id: "dress-red", cat: "dress", name: "লাল শার্ট", desc: "লাল শার্ট, দূর থেকেই চেনা যাবে", price: 200, emoji: "❤️", color: "#b3261e" },
  { id: "dress-purple", cat: "dress", name: "বেগুনি স্টাইল", desc: "বেগুনি style dress, campus fashion", price: 300, emoji: "💜", color: "#7b2d8b" },
  { id: "dress-gold", cat: "dress", name: "সোনালি জ্যাকেট", desc: "সোনালি জ্যাকেট, champion-এর পোশাক", price: 450, emoji: "🧥", color: "#d99a04" },
];

interface Wallet { coins: number; owned: string[]; equipped: Record<ShopCat, string | null>; dailyClaimed: string }
const WALLET_KEY = "bec-route-wallet-v1";
const SAVE_KEY = "bec-route-save-v1";
function loadWallet(): Wallet {
  try {
    const raw = localStorage.getItem(WALLET_KEY);
    if (raw) {
      const w = JSON.parse(raw) as Partial<Wallet>;
      return {
        coins: Math.max(0, Math.floor(w.coins ?? 0)),
        owned: Array.isArray(w.owned) ? w.owned.filter((id) => SHOP_ITEMS.some((i) => i.id === id)) : [],
        equipped: {
          rickshaw: w.equipped?.rickshaw ?? null,
          bell: w.equipped?.bell ?? null,
          led: w.equipped?.led ?? null,
          dress: w.equipped?.dress ?? null,
        },
        dailyClaimed: typeof w.dailyClaimed === "string" ? w.dailyClaimed : "",
      };
    }
  } catch { /* save na thakle notun wallet */ }
  return { coins: 0, owned: [], equipped: { rickshaw: null, bell: null, led: null, dress: null }, dailyClaimed: "" };
}
function equippedItem(wallet: Wallet, cat: ShopCat): ShopItem | null {
  const id = wallet.equipped[cat];
  return SHOP_ITEMS.find((i) => i.id === id && wallet.owned.includes(i.id)) ?? null;
}

// Daily challenge: Dhaka-r tarikh onujayi protidin ekta notun mission,
// ek run-e puron korte hobe, reward coin — shop-e khoroch hobe.
type DailyMetric = "honey" | "collects" | "bumps" | "points" | "nearMiss" | "finish" | "fastFinish";
interface DailyChallenge { dateKey: string; metric: DailyMetric; target: number; reward: number; title: string; desc: string }
function dhakaDateKey(): string {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}
function dailyChallenge(): DailyChallenge {
  const dateKey = dhakaDateKey();
  let seed = 0;
  for (const ch of dateKey) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const pool: Omit<DailyChallenge, "dateKey">[] = [
    { metric: "honey", target: 6, reward: 150, title: "🍯 Honey Nut শিকারি", desc: "এক run-এ ৬টা Honey Nut খাও — tired হলেই jar খোঁজো!" },
    { metric: "honey", target: 8, reward: 200, title: "🍯 Honey Nut King", desc: "এক run-এ ৮টা Honey Nut! Energy full রেখে যাত্রা শেষ করো।" },
    { metric: "collects", target: 25, reward: 150, title: "⭐ Collect master", desc: "এক run-এ coin/cha/book/Honey Nut মিলিয়ে ২৫টা collect করো।" },
    { metric: "collects", target: 35, reward: 200, title: "💰 লুটের রাজা", desc: "এক run-এ ৩৫টা জিনিস collect করো, lane বদলে বদলে ধরো!" },
    { metric: "bumps", target: 6, reward: 150, title: "💥 ধাক্কা hero", desc: "গাড়ি-রিক্সা-অটোতে ৬টা ধাক্কা দিয়ে ভেঙে ফেলো (বাস-ট্রাক বাদে)!" },
    { metric: "bumps", target: 9, reward: 220, title: "💥💥 ভাঙচুর champion", desc: "৯টা ছোট গাড়ি ভাঙো! Life-এর হিসাবও মনে রেখো — ৩ ধাক্কায় ১ life।" },
    { metric: "points", target: 900, reward: 160, title: "🏅 Point hunter", desc: "এক run-এ ৯০০ point তোলো — collect, ধাক্কা, near miss সব কাজে লাগাও।" },
    { metric: "points", target: 1300, reward: 220, title: "👑 Point-এর বাদশা", desc: "এক run-এ ১৩০০ point! Hard format-এ score দেড় গুণ, সুবিধা নাও।" },
    { metric: "nearMiss", target: 8, reward: 150, title: "😱 Near miss master", desc: "পাশের lane দিয়ে ৮টা গাড়ি ঘেঁষে যেতে দাও, ধাক্কা না খেয়ে!" },
    { metric: "finish", target: 1, reward: 180, title: "🏁 লাহারহাট পৌঁছাও", desc: "আজকের run-এ লাহারহাট ফেরিঘাট পর্যন্ত পৌঁছাও, যেভাবেই হোক!" },
    { metric: "fastFinish", target: 540, reward: 250, title: "⏱ Time challenge", desc: "৯ মিনিটের মধ্যে game শেষ করো — 🔥 জোরে টান আর রিক্সাই ভরসা!" },
  ];
  const pick = pool[seed % pool.length] ?? { metric: "finish" as DailyMetric, target: 1, reward: 180, title: "🏁 লাহারহাট পৌঁছাও", desc: "আজকের run-এ লাহারহাট ফেরিঘাট পর্যন্ত পৌঁছাও!" };
  return { ...pick, dateKey };
}
function dailyProgress(c: DailyChallenge, s: { honey: number; collects: number; bumps: number; points: number; nearMiss: number; finished: boolean; time: number }): { current: number; done: boolean } {
  switch (c.metric) {
    case "honey": return { current: s.honey, done: s.honey >= c.target };
    case "collects": return { current: s.collects, done: s.collects >= c.target };
    case "bumps": return { current: s.bumps, done: s.bumps >= c.target };
    case "points": return { current: s.points, done: s.points >= c.target };
    case "nearMiss": return { current: s.nearMiss, done: s.nearMiss >= c.target };
    case "finish": return { current: s.finished ? 1 : 0, done: s.finished };
    case "fastFinish": return { current: Math.floor(s.time), done: s.finished && s.time <= c.target };
  }
}

// Save progress: puro run-er obostha — kothay acho, taka, point, life,
// stamp, vehicle, collect kora jinis — sob.
interface SavedRun {
  v: 1; savedAt: number;
  name: string; playerType: PlayerType; batch: number; dept: "EEE" | "CE";
  mode: Mode; charId: CharId; difficulty: Difficulty; view: ViewMode; rain: boolean;
  modal: Modal; haggle: number; rickshawChosen: boolean; fare2Gejnam: boolean;
  game: Record<string, unknown>;
}
function loadSavedRun(): SavedRun | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as SavedRun;
    if (s.v !== 1 || !s.game || typeof s.game.x !== "number") return null;
    return s;
  } catch { return null; }
}
function clearSavedRun() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
}

// Owner-এর Facebook/Messenger (owner-এর request 2026-12-30: "hae hae dao"):
// game-এর ভিতরে ছবি/ভিডিও রাখা হয় না (ওই সুবিধা share আটকে দিত), তাই
// campus-এর ছবি/ভিডিও player-রা Messenger-এ সরাসরি owner-কে পাঠাবে।
// Profile link owner-এর নিজের Facebook account থেকে নেওয়া।
const OWNER_FACEBOOK_URL = "https://facebook.com/bulon.0000";
const OWNER_MESSENGER_URL = "https://m.me/bulon.0000";
// Google Drive upload form (campus-er chhobi/video pathano): Muse publish
// sync atkacchilo bole Muse version-e button-ta nai, kintu ei Vercel
// version-e feature-ta puropuri fire esheche — owner: "ami amar game er
// feature komabo na, tahole amar drive add kore ei feature ta rakho".
const OWNER_DRIVE_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSdaqVwNHKSh8v6ksfZg4ht1h1jtdTvRl6p6FgWt66GC3Dhx-w/viewform?usp=publish-editor";

function OwnerContactButtons() {
  return (
    <div className="mt-3 grid gap-2 sm:grid-cols-2">
      <a
        href={OWNER_MESSENGER_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Messenger-এ owner-কে campus-এর ছবি বা ভিডিও পাঠাও"
        className="flex min-h-11 items-center justify-center rounded-2xl bg-[linear-gradient(45deg,#00b2ff,#006aff_45%,#a033ff_78%,#ff5280)] px-4 py-3 text-center font-bold text-white shadow-[0_10px_24px_rgba(0,106,255,0.35)]"
      >
        💬 Messenger-এ ছবি/ভিডিও পাঠাও
      </a>
      <a
        href={OWNER_FACEBOOK_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Owner-এর Facebook profile দেখো"
        className="flex min-h-11 items-center justify-center rounded-2xl bg-[#1877f2] px-4 py-3 text-center font-bold text-white shadow-[0_10px_24px_rgba(24,119,242,0.35)]"
      >
        📘 Facebook profile দেখো
      </a>
      <a
        href={OWNER_DRIVE_FORM_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Google Drive form-এ campus-এর ছবি বা ভিডিও upload করো"
        className="flex min-h-11 items-center justify-center rounded-2xl bg-[linear-gradient(120deg,#0f9d58,#34a853_50%,#fbbc04_130%)] px-4 py-3 text-center font-bold text-white shadow-[0_10px_24px_rgba(15,157,88,0.35)] sm:col-span-2"
      >
        📤 Google Drive-এ campus-এর ছবি/ভিডিও upload করো
      </a>
    </div>
  );
}

export function App() {
  const queryClient = useQueryClient();
  const [screen, setScreen] = useState<"home" | "game">("home");
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");
  const [playerType, setPlayerType] = useState<PlayerType>("student");
  const [batch, setBatch] = useState(5);
  const [dept, setDept] = useState<"EEE" | "CE">("EEE");
  const [mode, setMode] = useState<Mode>("day");
  const [charId, setCharId] = useState<CharId>("student");
  const [modal, setModalState] = useState<Modal>(null);
  const [haggle, setHaggle] = useState(0);
  const [rickshawChosen, setRickshawChosen] = useState(false);
  const [fare2Gejnam, setFare2Gejnam] = useState(false);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [view, setView] = useState<ViewMode>("3d");
  const [rain, setRain] = useState(false);
  const [difficulty, setDifficulty] = useState<Difficulty>("low");
  const [submittedRank, setSubmittedRank] = useState<number | null>(null);
  const [hud, setHud] = useState({ taka: 200, time: 0, points: 0, stop: "নথুল্লাবাদ", nextStop: "BM College", objective: "", dialogue: "", speaker: "", stamps: 0, finalScore: 0, combo: 0, lives: 10, carHits: 0, animalHits: 0, progress: 0, inCampus: false, energy: 100, honeyCount: 0, breakLabel: "", boostFactor: 1, collects: 0, carBumps: 0, nearMiss: 0, finished: false, incoming: "" });
  const [ownerKey] = useState(() => { const k = loadOwnerKey(); setOwnerKey(k); return k; });
  const isOwner = ownerKey.length > 0;
  // Private play log (never shown in the game): one run id per game,
  // every notable thing the player does is reported to the owner only.
  const runIdRef = useRef("");
  const eventsRef = useRef<string[]>([]);
  const autoSubmittedRef = useRef(false);
  const rankRef = useRef<number | null>(null);
  const [commentText, setCommentText] = useState("");
  const [commentError, setCommentError] = useState("");
  const [commentSent, setCommentSent] = useState(false);
  const [commentVoicePlaying, setCommentVoicePlaying] = useState(false);
  const [commentName, setCommentName] = useState("");
  const [uploadNames, setUploadNames] = useState<string[]>([]);
  const [uploadError, setUploadError] = useState("");
  const [showDriveForm, setShowDriveForm] = useState(false);
  // Wallet + shop + daily challenge + save progress (ei device-ei thake)
  const [wallet, setWallet] = useState<Wallet>(() => loadWallet());
  const walletRef = useRef(wallet);
  walletRef.current = wallet;
  const [shopMsg, setShopMsg] = useState("");
  const [savedRun, setSavedRun] = useState<SavedRun | null>(() => loadSavedRun());
  const [earnedCoins, setEarnedCoins] = useState(0);
  const [dailyToast, setDailyToast] = useState("");
  const daily = dailyChallenge();
  const dailyClaimed = wallet.dailyClaimed === daily.dateKey;
  const dressItem = equippedItem(wallet, "dress");
  const rickshawItem = equippedItem(wallet, "rickshaw");
  const ledItem = equippedItem(wallet, "led");
  const bellItem = equippedItem(wallet, "bell");
  const bellRef = useRef<ShopItem | null>(bellItem);
  bellRef.current = bellItem;
  const updateWallet = useCallback((fn: (w: Wallet) => Wallet) => {
    setWallet((w) => {
      const next = fn(w);
      try { localStorage.setItem(WALLET_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }, []);
  const awardCoins = useCallback((amount: number) => {
    if (amount <= 0) return;
    updateWallet((w) => ({ ...w, coins: w.coins + amount }));
  }, [updateWallet]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvas3dRef = useRef<HTMLCanvasElement | null>(null);
  const premium3dRef = useRef<{ canvas: HTMLCanvasElement; engine: Premium3D } | null>(null);
  const gameRef = useRef<GameState>(freshGame());
  const modalRef = useRef<Modal>(null);
  const pausedRef = useRef(false);
  const mutedRef = useRef(false);
  const configRef = useRef({ mode, charId, playerType, name, batch, dept, view, rain, difficulty, shirt: dressItem?.color ?? null, rickshawColor: rickshawItem?.color ?? null, ledColor: ledItem?.color ?? null });
  configRef.current = { mode, charId, playerType, name, batch, dept, view, rain, difficulty, shirt: dressItem?.color ?? null, rickshawColor: rickshawItem?.color ?? null, ledColor: ledItem?.color ?? null };
  const haggleRef = useRef(0);
  haggleRef.current = haggle;
  const rickshawChosenRef = useRef(false);
  rickshawChosenRef.current = rickshawChosen;
  const fare2GejnamRef = useRef(false);
  fare2GejnamRef.current = fare2Gejnam;
  const screenRef = useRef(screen);
  screenRef.current = screen;
  const nameRef = useRef("");
  nameRef.current = name;
  const sfxRefs = useRef<Set<HTMLAudioElement>>(new Set());
  const sfxTimersRef = useRef<Set<number>>(new Set());
  const speakingRef = useRef(false);
  const clipRef = useRef<HTMLAudioElement | null>(null);
  const trawlerEngineRef = useRef<HTMLAudioElement | null>(null);
  const speakTokenRef = useRef(0);
  const hudKeyRef = useRef("");

  // Leaderboard loads itself and keeps itself fresh — playing the game is
  // enough, nobody has to load/refresh anything.
  const leaderboard = useQuery({
    queryKey: ["leaderboard"],
    queryFn: () => api.getLeaderboard({ limit: 20 }),
    refetchInterval: 8000,
    refetchOnWindowFocus: true,
  });

  const logEvent = useCallback((text: string) => {
    if (eventsRef.current.length < 80) {
      eventsRef.current.push(`[${fmtTime(gameRef.current.time)}] ${text}`);
    }
  }, []);

  // Report this run privately to the owner (not shown in the game):
  // who is playing, where they are, and everything they did.
  // Fire-and-forget; the game never waits.
  const sendLog = useCallback((status: "playing" | "finished" | "left") => {
    const runId = runIdRef.current;
    const cfg = configRef.current;
    const playerName = nameRef.current.trim();
    if (!runId || !playerName) return;
    const g = gameRef.current;
    const counterLine =
      g.carBumps + g.badHits + g.collects + g.campusMair > 0 || g.lives < 10
        ? `life line বাকি ${fmtLives(g.lives)}/10 · গাড়ি/রিক্সা/বাস/ট্রাক ধাক্কা মোট ${g.carHits}টা (৩টায় ১ life) · পাখি/কাক/গরু-ছাগল মোট ${g.animalHits}টা (১০টায় ১.৫ life) · campus-এ মার ${g.campusMair} বার · Honey Nut খেয়েছে ${g.honeyCount}টা (energy ${Math.round(g.energy)}%) · coin/cha/book/Honey Nut collect ${g.collects}টা`
        : "";
    const summary = [...eventsRef.current, ...(counterLine ? [counterLine] : [])].join(" → ").slice(0, 4000);
    const lastStop = [...STOPS].reverse().find((st) => g.x >= st.x - 40)?.name ?? "নথুল্লাবাদ";
    void api
      .logPlay({
        runId,
        name: playerName,
        playerType: cfg.playerType,
        batch: cfg.playerType !== "guest" ? cfg.batch : null,
        dept: cfg.playerType !== "guest" ? cfg.dept : null,
        charId: cfg.charId,
        mode: cfg.mode,
        status,
        score: status === "finished" ? g.finalScore : null,
        rank: rankRef.current,
        points: g.points,
        timeSeconds: Math.round(g.time),
        takaLeft: g.taka,
        stamps: g.stamps.join("+"),
        lastStop,
        summary,
        carBumps: g.carBumps,
        badHits: g.badHits,
        collects: g.collects,
      })
      .catch(() => {
        // private reporting is best-effort; the game never stops for it
      });
  }, []);

  const submit = useMutation({
    mutationFn: () => {
      const g = gameRef.current;
      return api.submitScore({
        name: name.trim(),
        playerType,
        batch: playerType !== "guest" ? batch : null,
        dept: playerType !== "guest" ? dept : null,
        mode,
        score: g.finalScore,
        timeSeconds: Math.max(1, Math.round(g.time)),
        takaLeft: g.taka,
      });
    },
    onSuccess: (res) => {
      setSubmittedRank(res.rank);
      rankRef.current = res.rank;
      void queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
      sendLog("finished");
    },
    onError: () => {},
  });

  // Owner-only private inbox (server also enforces owner-only)
  const inbox = useQuery({
    queryKey: ["comments-inbox"],
    queryFn: () => api.listComments({ limit: 50 }),
    enabled: isOwner,
  });
  const deleteComment = useMutation({
    mutationFn: (id: number) => api.deleteComment({ id }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["comments-inbox"] }),
    onError: () => {},
  });
  const sendComment = useMutation({
    mutationFn: () =>
      api.submitComment({
        name: name.trim() || "খেলোয়াড়",
        message: (commentName.trim() ? `[${commentName.trim()}] ` : "") + commentText.trim(),
        score: gameRef.current.finalScore || null,
      }),
    onSuccess: () => {
      setCommentSent(true);
      setCommentText("");
      void queryClient.invalidateQueries({ queryKey: ["comments-inbox"] });
    },
    onError: (e) => setCommentError(e instanceof Error ? e.message : "Comment পাঠানো হয়নি, আবার try করো।"),
  });

  const setModal = useCallback((m: Modal) => {
    modalRef.current = m;
    setModalState(m);
  }, []);

  // Voice-first audio: sob effect owner-er namano copyright-free asol
  // sound file theke baje (bonk/slap/punch/boing/clown horn/buzzer/
  // sad trombone/ba-dum-tss/human laugh/evil laugh...). Mukhe banano
  // "tus thas" ba oscillator-er nakol tone ekdom nai. Keu kotha bolle
  // effect-er volume kome jay, jate voice clear shona jay.
  const duckSfx = useCallback((duck: boolean) => {
    for (const audio of sfxRefs.current) {
      const base = Number(audio.dataset.baseVolume ?? "0.8");
      audio.volume = Math.max(0, Math.min(1, base * (duck ? 0.16 : 1)));
    }
  }, []);

  const playSfx = useCallback((id: SfxId, opts: { volume?: number; delayMs?: number; rate?: number } = {}) => {
    if (mutedRef.current) return;
    const start = () => {
      if (mutedRef.current) return;
      try {
        const audio = new Audio(SFX_CLIPS[id]);
        const base = opts.volume ?? 0.85;
        audio.dataset.baseVolume = String(base);
        audio.volume = base * (speakingRef.current ? 0.16 : 1);
        audio.playbackRate = opts.rate ?? 1;
        sfxRefs.current.add(audio);
        const cleanup = () => { sfxRefs.current.delete(audio); };
        audio.onended = cleanup;
        audio.onerror = cleanup;
        void audio.play().catch(cleanup);
      } catch {
        // sound is optional, game never stops for it
      }
    };
    if (opts.delayMs && opts.delayMs > 0) {
      const timer = window.setTimeout(() => {
        sfxTimersRef.current.delete(timer);
        start();
      }, opts.delayMs);
      sfxTimersRef.current.add(timer);
    } else {
      start();
    }
  }, []);

  // Trawler engine loop (downloaded CC0 real recording): crossing-er puro
  // somoy bajbe, voice bolle duck hoye kombe (sfxRefs-e thake bole).
  const startTrawlerEngine = useCallback(() => {
    if (mutedRef.current || trawlerEngineRef.current) return;
    try {
      const audio = new Audio(SFX_CLIPS.trawlerEngine);
      audio.loop = true;
      audio.dataset.baseVolume = "0.5";
      audio.volume = 0.5 * (speakingRef.current ? 0.16 : 1);
      trawlerEngineRef.current = audio;
      sfxRefs.current.add(audio);
      void audio.play().catch(() => { trawlerEngineRef.current = null; sfxRefs.current.delete(audio); });
    } catch { /* sound optional */ }
  }, []);
  const stopTrawlerEngine = useCallback(() => {
    const audio = trawlerEngineRef.current;
    if (audio) { audio.pause(); sfxRefs.current.delete(audio); trawlerEngineRef.current = null; }
  }, []);

  const stopAllSfx = useCallback(() => {
    stopTrawlerEngine();
    for (const timer of sfxTimersRef.current) window.clearTimeout(timer);
    sfxTimersRef.current.clear();
    for (const audio of sfxRefs.current) audio.pause();
    sfxRefs.current.clear();
  }, [stopTrawlerEngine]);

  // Horn/bell: namano clown horn, mukhe "pip pip" na.
  const horn = useCallback(() => { playSfx("clownHorn", { volume: 0.8, rate: 1.12 }); }, [playSfx]);
  const bell = useCallback(() => {
    const b = bellRef.current;
    playSfx("clownHorn", { volume: b?.bellVolume ?? 0.42, rate: b?.bellRate ?? 1.5 });
  }, [playSfx]);
  const carHorn = useCallback(() => { playSfx("clownHorn", { volume: 0.85, rate: 0.8 }); }, [playSfx]);

  // Vanga/dhakka: prottekbar ghure ghure bonk/slap/punch/boing, majhe
  // ba-dum-tss ar asol human laughing. Ei sound-i vangar sound.
  const crashSfx = useCallback(() => {
    const g = gameRef.current;
    const hits: SfxId[] = ["bonk", "slap", "punch", "boing"];
    const first = hits[Math.abs(g.bumpCount + g.badHits) % hits.length] ?? "bonk";
    const second = hits[Math.abs(g.bumpCount + g.badHits + 1) % hits.length] ?? "slap";
    playSfx(first, { volume: 1 });
    playSfx(second, { volume: 0.9, delayMs: 95, rate: 1.08 });
    if (g.bumpCount > 0 && g.bumpCount % 3 === 0) {
      playSfx("baDumTss", { volume: 0.72, delayMs: 300 });
      playSfx("humanLaughing", { volume: 0.62, delayMs: 1500 });
    }
  }, [playSfx]);
  const fightSfx = useCallback(() => {
    playSfx("slap", { volume: 0.95 });
    playSfx("punch", { volume: 0.95, delayMs: 180 });
    playSfx("bonk", { volume: 0.95, delayMs: 380 });
    playSfx("humanLaughing", { volume: 0.55, delayMs: 650 });
  }, [playSfx]);
  const honeySfx = useCallback(() => {
    playSfx("whistleUp", { volume: 0.7, rate: 1.05 });
    playSfx("correctAnswer", { volume: 0.72, delayMs: 220 });
  }, [playSfx]);
  const mooSfx = useCallback(() => {
    playSfx("boing", { volume: 0.85, rate: 0.62 });
    playSfx("sadTrombone", { volume: 0.5, delayMs: 360 });
  }, [playSfx]);
  const cawSfx = useCallback(() => {
    playSfx("slideWhistle", { volume: 0.55, rate: 1.45 });
  }, [playSfx]);
  const positiveSfx = useCallback(() => { playSfx("correctAnswer", { volume: 0.68 }); }, [playSfx]);
  const levelUpSound = useCallback(() => { playSfx("levelUp", { volume: 0.72, rate: 1.08 }); }, [playSfx]);
  const sadSfx = useCallback(() => { playSfx("sadTrombone", { volume: 0.78 }); }, [playSfx]);
  const buzzerSound = useCallback(() => { playSfx("buzzer", { volume: 0.72, rate: 1.25 }); }, [playSfx]);

  // Funny character voice, clarity first: moderate pitch + slightly slow rate
  // so every word is understood, and all other game sound is ducked under it
  // (see duckSfx) — horn/traffic can never cover the voice.
  const speak = useCallback((speaker: string, line: string) => {
    if (mutedRef.current || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      const voices = window.speechSynthesis.getVoices();
      const bn = voices.find((v) => v.lang.toLowerCase().startsWith("bn")) ?? voices.find((v) => v.lang.toLowerCase().startsWith("hi"));
      const u = new SpeechSynthesisUtterance(line.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, ""));
      if (bn) { u.voice = bn; u.lang = bn.lang; } else u.lang = "bn-BD";
      if (speaker.includes("রিক্সা")) { u.pitch = 0.62; u.rate = 0.92; }
      else if (speaker.includes("ভ্যান")) { u.pitch = 0.72; u.rate = 0.95; }
      else if (speaker.includes("মাঝি") || speaker.includes("ফেরি")) { u.pitch = 0.68; u.rate = 0.92; }
      else if (speaker.includes("ছাগল")) { u.pitch = 1.6; u.rate = 1.05; }
      else if (speaker.includes("Teacher") || speaker.includes("গেটের")) { u.pitch = 0.85; u.rate = 0.9; }
      else if (speaker.includes("পোলাপান")) { u.pitch = 1.35; u.rate = 1.0; }
      else if (speaker.includes("ছাত্রী")) { u.pitch = 1.35; u.rate = 1.0; }
      else if (speaker.includes("তুমি")) { u.pitch = 1.1; u.rate = 1.0; }
      else { u.pitch = 0.95; u.rate = 0.97; }
      u.volume = 1;
      const token = ++speakTokenRef.current;
      const finish = () => {
        if (speakTokenRef.current !== token) return;
        speakingRef.current = false;
        duckSfx(false);
      };
      u.onstart = () => { speakingRef.current = true; duckSfx(true); };
      u.onend = finish;
      u.onerror = finish;
      speakingRef.current = true;
      duckSfx(true);
      clipRef.current?.pause();
      setCommentVoicePlaying(false);
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
      // safety: if onend never fires, un-duck after a generous estimate
      window.setTimeout(finish, 2500 + line.length * 130);
    } catch {
      speakingRef.current = false;
      duckSfx(false);
    }
  }, [duckSfx]);

  const say = useCallback((speaker: string, line: string, ambient = false) => {
    gameRef.current.speaker = speaker;
    gameRef.current.dialogue = line;
    // ambient lines (stop signboards, combos) never cut off a voice mid-word:
    // the text still shows, the current voice finishes clearly first
    if (ambient && speakingRef.current) return;
    speak(speaker, line);
  }, [speak]);

  // Play a funny recorded voice clip: it ducks all game sound under it just
  // like device speech, and only one voice (clip or device) plays at a time.
  const playClip = useCallback((id: ClipId, onDone?: () => void) => {
    if (mutedRef.current) return;
    try {
      const clip = VOICE_CLIPS[id];
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      clipRef.current?.pause();
      if (id !== "commentInvite") setCommentVoicePlaying(false);
      const audio = new Audio(clip.src);
      audio.volume = 1;
      clipRef.current = audio;
      speakingRef.current = true;
      duckSfx(true);
      const done = () => {
        if (clipRef.current !== audio) return;
        speakingRef.current = false;
        duckSfx(false);
        onDone?.();
      };
      audio.onended = done;
      audio.onerror = done;
      void audio.play().catch(done);
    } catch {
      speakingRef.current = false;
      duckSfx(false);
    }
  }, [duckSfx]);

  const sayClip = useCallback((id: ClipId, bubble = false, onDone?: () => void) => {
    const clip = VOICE_CLIPS[id];
    const g = gameRef.current;
    g.speaker = clip.speaker;
    g.dialogue = clip.text;
    if (bubble) {
      g.shoutText = clip.text;
      g.shoutUntil = performance.now() + 3600;
    }
    playClip(id, onDone);
  }, [playClip]);

  // Game শেষে comment box-এর লেখাটা voice-এ শোনায়: finish voice শেষ হলেই
  // নিজে নিজে বাজে, আর comment box-এর button দিয়ে আবার শোনা/বন্ধ করা যায়।
  const playCommentVoice = useCallback((fromButton = false) => {
    if (mutedRef.current) {
      if (!fromButton) return; // mute থাকলে নিজে নিজে বাজবে না
      // Button চেপে শুনতে চাইলে mute তুলে দিয়েই বাজাও
      mutedRef.current = false;
      setMuted(false);
    }
    setCommentVoicePlaying(true);
    playClip("commentInvite", () => setCommentVoicePlaying(false));
  }, [playClip]);

  const stopCommentVoice = useCallback(() => {
    clipRef.current?.pause();
    speakingRef.current = false;
    duckSfx(false);
    setCommentVoicePlaying(false);
  }, [duckSfx]);

  // The player is called by the name they typed — rickshawala/vanwala shout it
  const callName = useCallback(() => {
    const full = nameRef.current.trim();
    return full.split(/\s+/)[0] || "ভাই";
  }, []);

  const shout = useCallback((speaker: string, line: string) => {
    const g = gameRef.current;
    g.shoutText = line;
    g.shoutUntil = performance.now() + 3400;
    say(speaker, line);
  }, [say]);

  // Life line katle ekhane: 10 life sesh holei game over.
  const applyLifeLoss = useCallback((amount: number, reason: string) => {
    const g = gameRef.current;
    g.lives = Math.max(0, Math.round((g.lives - amount) * 10) / 10);
    logEvent(`${reason} — ${fmtLives(amount)} life শেষ, বাকি ${fmtLives(g.lives)}/10`);
    if (g.lives <= 0 && !g.gameOver) {
      g.gameOver = true;
      g.objective = "💀 ১০টা life line-ই শেষ! এই যাত্রা এখানেই থামলো — আবার খেললে নতুন ১০টা life পাবে।";
      sayClip("gameOverFunny", true);
      // Game over holeo point onujayi kichu coin — shop-e jomte thakbe
      const consolation = Math.max(10, Math.round(g.points / 40));
      awardCoins(consolation);
      setEarnedCoins(consolation);
      clearSavedRun();
      sadSfx(); buzzerSound(); playSfx("evilLaugh", { volume: 0.6, delayMs: 1100 });
      setModal("gameOver");
      sendLog("left");
    }
    return g.lives;
  }, [sadSfx, buzzerSound, playSfx, logEvent, sendLog, setModal, sayClip, awardCoins]);

  // ---- Save progress: majhpoth-e ber holeo oi jayga thekei abar shuru ----
  const serializeRun = useCallback((): SavedRun | null => {
    const g = gameRef.current;
    const cfg = configRef.current;
    if (g.finished || g.gameOver || !nameRef.current.trim()) return null;
    return {
      v: 1, savedAt: Date.now(),
      name: nameRef.current.trim(), playerType: cfg.playerType, batch: cfg.batch, dept: cfg.dept,
      mode: cfg.mode, charId: cfg.charId, difficulty: g.difficulty, view: cfg.view, rain: cfg.rain,
      modal: modalRef.current, haggle: haggleRef.current,
      rickshawChosen: rickshawChosenRef.current, fare2Gejnam: fare2GejnamRef.current,
      game: {
        x: g.x, y: g.y, vy: 0, facing: g.facing, runPhase: g.runPhase,
        taka: g.taka, points: g.points, time: g.time, stopIdx: g.stopIdx,
        vehicle: g.vehicle, boostUntilX: g.boostUntilX, boost: g.boost,
        trawlerPaid: g.trawlerPaid, onBoat: g.onBoat, fare2Paid: g.fare2Paid,
        entered: g.entered, escort: g.escort, stamps: g.stamps,
        teacherBlessed: g.teacherBlessed, combo: g.combo,
        lane: g.lane, lanePos: g.lanePos, dir: g.dir,
        dialogue: g.dialogue, speaker: g.speaker, objective: g.objective,
        exitedCampus: g.exitedCampus, canteenDone: g.canteenDone, fieldDone: g.fieldDone,
        nextShoutAt: g.nextShoutAt, nextCampusTalkAt: g.nextCampusTalkAt,
        campusTalkIdx: g.campusTalkIdx, exitDodge: g.exitDodge,
        andolonDone: g.andolonDone, voiceFlip: g.voiceFlip, talkIdx: g.talkIdx,
        vanDest: g.vanDest, saheberhatDone: g.saheberhatDone,
        carBumps: g.carBumps, badHits: g.badHits, collects: g.collects,
        lives: g.lives, carHits: g.carHits, animalHits: g.animalHits, campusMair: g.campusMair,
        energy: g.energy, honeyCount: g.honeyCount, nextHoneyShoutAt: g.nextHoneyShoutAt,
        honeyVoiceIdx: g.honeyVoiceIdx, nearMissCount: g.nearMissCount,
        warningVoiceIdx: g.warningVoiceIdx, bumpCount: g.bumpCount,
        taken: g.collectibles.map((c, i) => (c.taken ? i : -1)).filter((i) => i >= 0),
        traffic: g.traffic.map((t) => ({ x: t.x, kind: t.kind, speed: t.speed, lane: t.lane, counted: t.counted })),
      },
    };
  }, []);
  const saveProgressNow = useCallback(() => {
    if (screenRef.current !== "game") return;
    const s = serializeRun();
    if (!s) return;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch { /* ignore */ }
  }, [serializeRun]);
  // Khelar majhe proti 2.5 second-e auto-save, ar tab bondho/lukaleo save.
  useEffect(() => {
    if (screen !== "game") return;
    const id = window.setInterval(saveProgressNow, 2500);
    const onHide = () => { if (document.visibilityState === "hidden") saveProgressNow(); };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", saveProgressNow);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", saveProgressNow);
    };
  }, [screen, saveProgressNow]);
  // Home-e firlei saved run-er card taja hobe
  useEffect(() => {
    if (screen === "home") setSavedRun(loadSavedRun());
  }, [screen]);

  const resumeGame = useCallback(() => {
    const s = loadSavedRun();
    if (!s) { setSavedRun(null); return; }
    const g = freshGame(s.difficulty);
    const saved = s.game as Partial<GameState> & { taken?: number[]; traffic?: Traffic[] };
    const { taken, traffic, ...rest } = saved;
    Object.assign(g, rest);
    g.difficulty = s.difficulty;
    g.finished = false; g.gameOver = false; g.finalScore = 0;
    g.particles = []; g.breakFx = null; g.boostHeld = false; g.boostFactor = 1;
    g.stumbleUntil = 0; g.hitCooldownUntil = 0; g.fightUntil = 0; g.callUntil = 0;
    g.stopSlowUntil = 0; g.shoutUntil = 0; g.shoutText = ""; g.boostShoutAt = 0;
    if (Array.isArray(taken)) {
      for (const i of taken) {
        const c = g.collectibles[i];
        if (c) c.taken = true;
      }
    }
    if (Array.isArray(traffic) && traffic.length > 0) {
      g.traffic = traffic.map((t) => ({ ...t, honked: false, brokenUntil: 0 }));
    }
    gameRef.current = g;
    setName(s.name);
    setPlayerType(s.playerType);
    setBatch(s.batch);
    setDept(s.dept);
    setMode(s.mode);
    setCharId(s.charId);
    setDifficulty(s.difficulty);
    setView(s.view);
    setRain(s.rain);
    setHaggle(s.haggle);
    setRickshawChosen(s.rickshawChosen);
    setFare2Gejnam(s.fare2Gejnam);
    setPaused(false);
    pausedRef.current = false;
    setSubmittedRank(null);
    rankRef.current = null;
    autoSubmittedRef.current = false;
    setEarnedCoins(0);
    setDailyToast("");
    runIdRef.current = `r-${Math.random().toString(36).slice(2, 12)}-${Date.now().toString(36)}`;
    eventsRef.current = [`Save kora jayga theke abar shuru — ${STOPS[g.stopIdx]?.name ?? ""} theke, point ${g.points}, life ${fmtLives(g.lives)}/10`];
    setCommentSent(false);
    setCommentText("");
    setCommentError("");
    stopCommentVoice();
    hudKeyRef.current = "";
    setScreen("game");
    // calling/campusView modal timer diye chole, tai gate/null-e firiye dao
    setModal(s.modal === "calling" ? "gate" : s.modal === "campusView" || s.modal === "finish" || s.modal === "gameOver" ? null : s.modal);
    sendLog("playing");
    const stopName = STOPS[g.stopIdx]?.name ?? "রাস্তা";
    window.setTimeout(() => speak("ভ্যানওয়ালা মামা", `আরে ${s.name}, ফির‌্যা আইছো! ${stopName} থেইক্যাই আবার শুরু, গেলো রে গেলো!`), 350);
  }, [setModal, speak, sendLog, stopCommentVoice]);

  const startGame = useCallback(() => {
    if (!name.trim()) {
      setNameError("আগে তোমার নাম লেখো, leaderboard-এ এই নামই উঠবে।");
      return;
    }
    setNameError("");
    clearSavedRun();
    setSavedRun(null);
    setEarnedCoins(0);
    setDailyToast("");
    gameRef.current = freshGame(difficulty);
    setHaggle(0);
    setRickshawChosen(false);
    setFare2Gejnam(false);
    setPaused(false);
    pausedRef.current = false;
    setSubmittedRank(null);
    rankRef.current = null;
    autoSubmittedRef.current = false;
    runIdRef.current = `r-${Math.random().toString(36).slice(2, 12)}-${Date.now().toString(36)}`;
    eventsRef.current = [
      `খেলা শুরু — ${playerType === "cr" ? `CR (বিনা পয়সায় খাটা কামলা) Batch ${batch} · ${dept}` : playerType === "student" ? `BEC Batch ${batch} · ${dept}` : "Guest"}, character: ${CHARACTERS.find((c) => c.id === charId)?.name ?? charId}, ${mode === "day" ? "দিনের বেলা" : "রাতের বেলা"}, format: ${difficulty}`,
    ];
    setCommentSent(false);
    setCommentText("");
    setCommentError("");
    stopCommentVoice();
    hudKeyRef.current = "";
    setScreen("game");
    setModal("fare1");
    sendLog("playing");
    window.setTimeout(() => speak("ভ্যানওয়ালা মামা", `আরে ${name.trim()}, আইয়া পড়ছো! লঞ্চঘাট যাইবা? ভ্যানে ত্রিশ, রিক্সায় ষাইট। কোনডায় উঠবা, কও তো!`), 350);
  }, [name, setModal, speak, playerType, batch, dept, charId, mode, difficulty, sendLog, stopCommentVoice]);

  const payFare1 = useCallback((vehicle: "van" | "rickshaw", fare: number) => {
    const g = gameRef.current;
    g.taka -= fare;
    g.vehicle = vehicle;
    logEvent(vehicle === "van" ? `ভ্যানে উঠল, ভাড়া ${fare} টাকা` : `রিক্সায় উঠল, ভাড়া ${fare} টাকা`);
    g.boostUntilX = LAUNCHGHAT_X;
    g.boost = 1;
    g.objective = "খুব সহজ: ◀ বামে ▶ ডানে lane বদলাও, ⬆ লাফ, ⬇ নিচে নামো/ধীরে। উপর থেকে দেখো, সামনে গাড়ি কোন lane-এ আসতেছে বুঝে সরে যাও।";
    const nm = callName();
    shout(vehicle === "van" ? "ভ্যানওয়ালা মামা" : "রিক্সাওয়ালা",
      vehicle === "van" ? `${nm} রে, ওডো ওডো, পোলাপানের লগে বও! গেলো রে গেলো, ৩০ টাহায় লঞ্চঘাট!` : fare === 50 ? `ঠিক আছে ${nm}, ৫০ টাহাতেই রাজি! পেছনে বও, গেলো রে গেলো, চুল উইড়্যা যাইবো!` : `${nm}, ৬০ টাহা পাইছি! পেছনের সিটে বও, গেলো রে গেলো, রকেটের গতিতে লঞ্চঘাট!`);
    horn();
    setModal(null);
  }, [callName, horn, shout, setModal, logEvent]);

  const doHaggle = useCallback(() => {
    const g = gameRef.current;
    const next = haggle + 1;
    setHaggle(next);
    if (next === 1) say("তুমি", "মামা, ৬০ টাহা ম্যালা বেশি! ৪০ টাহায় যান না?");
    else if (next === 2) sayClip("rickshawFare", true);
    else {
      logEvent("রিক্সা ভাড়া নিয়ে দরকষাকষি শেষে গ্যাঞ্জাম-মারামারি (উরুম ধুরুম), ৫০ টাকায় রাজি");
      shout("সবাই", `উরুম ধুরুম! ${callName()}রে লইয়া ভাড়া গ্যাঞ্জাম, ধুলা উড়লো, তয় কেউ ব্যথা পায় নাই!`);
      g.fightUntil = performance.now() + 1400;
      for (let i = 0; i < 42; i++) {
        g.particles.push({
          x: g.x + 40 + Math.random() * 90 - 45, y: GROUND - Math.random() * 70,
          vx: (Math.random() - 0.5) * 220, vy: -Math.random() * 180,
          life: 1.1, color: ["#d9c7a7", "#f2b705", "#e4572e"][i % 3] ?? "#d9c7a7", size: 5 + Math.random() * 8,
        });
      }
      fightSfx();
    }
  }, [haggle, say, shout, callName, fightSfx, sayClip, logEvent]);

  const payTrawler = useCallback(() => {
    const g = gameRef.current;
    g.taka -= 5;
    logEvent("ট্রলারে নদী পার হলো, ভাড়া ৫ টাকা");
    g.trawlerPaid = true;
    g.onBoat = true;
    g.vehicle = "none";
    g.objective = "⛵ ট্রলার তুমিই চালাও! ◀ ▶ পাশে সরাও, ⬆ জোরে, ⬇ আস্তে — coin ধরো!";
    shout("মাঝি ভাই", `${callName()} রে, ৫ টাহা পাইছি, গেলো রে গেলো! নদীর হাওয়া খাও, চরকাউয়া সামনেই।`);
    playSfx("whistleUp", { volume: 0.65 }); positiveSfx();
    startTrawlerEngine();
    // Majh nodite pouchaile chhele nijei bolbe (bn-BD Pradeep voice)
    window.setTimeout(() => {
      const gg = gameRef.current;
      if (gg.onBoat && !gg.boatVoiceDone) { gg.boatVoiceDone = true; sayClip("trawlerKanda", true); }
    }, 5200);
    setModal(null);
  }, [playSfx, positiveSfx, shout, callName, setModal, logEvent, startTrawlerEngine, sayClip]);

  const fare2Amount = playerType !== "guest" ? (mode === "day" ? 20 : 30) : 30; // CR-ও student ভাড়া, বিনা পয়সায় খাটে বলে ছাড় নাই 😂

  const doFare2Gejnam = useCallback(() => {
    const g = gameRef.current;
    setFare2Gejnam(true);
    logEvent("ভ্যান ভাড়া নিয়ে পোলাপানসহ গ্যাঞ্জাম-মারামারি, ৫ টাকা কমল");
    g.fightUntil = performance.now() + 1500;
    for (let i = 0; i < 46; i++) {
      g.particles.push({
        x: g.x + 60 + Math.random() * 120 - 60, y: GROUND - Math.random() * 80,
        vx: (Math.random() - 0.5) * 240, vy: -Math.random() * 190,
        life: 1.15, color: ["#d9c7a7", "#f2b705", "#e4572e"][i % 3] ?? "#d9c7a7", size: 5 + Math.random() * 8,
      });
    }
    shout("ভ্যানের পোলাপান", `ভাড়া লইয়া গ্যাঞ্জাম! ${callName()} কইলো কমাও, মোরাও কইলাম কমাও! উরুম ধুরুম!`);
    fightSfx();
  }, [fightSfx, shout, callName, logEvent]);

  const payFare2 = useCallback((gejnam: boolean) => {
    const g = gameRef.current;
    const fare = gejnam ? Math.max(5, fare2Amount - 5) : fare2Amount;
    g.taka -= fare;
    logEvent(`College-এর ভ্যানে উঠল, ভাড়া ${fare} টাকা${gejnam ? " (গ্যাঞ্জাম করে কমানো)" : " (গ্যাঞ্জাম ছাড়াই, +30 point)"}`);
    if (!gejnam) g.points += 30;
    g.fare2Paid = true;
    g.vehicle = "van";
    g.boostUntilX = GATE_X;
    g.boost = 1;
    g.objective = "সবাইকে নিয়ে ভ্যানে করে জিরো পয়েন্ট → দিনারের পোল → দুর্গাপুর হাট হয়ে Engineering College-এর গেটে যাও";
    const nm = callName();
    if (gejnam) {
      shout("ভ্যানওয়ালা", `অইছে অইছে ${nm}, গ্যাঞ্জামে ৫ টাহা কমলো! বেবাক পোলাপান ওডো, গেলো রে গেলো, College চলো!`);
    } else {
      shout("ভ্যানওয়ালা", playerType === "cr"
        ? `${nm} রে, তুমি তো CR! স্যারগো কাম, পোলাপানের অভিযোগ — বিনা পয়সায় খাটা কামলা! ভাড়া তয় student-এরটাই দ্যাও, গেলো রে গেলো, College চলো!`
        : playerType === "student"
        ? (mode === "day" ? `${nm} রে, student ভাড়া দিনে ২০ টাহা, পোলাপান বেবাকে উঠলো! গেলো রে গেলো, College চলো!` : `${nm} রে, রাইতে student ভাড়া ৩০ টাহা, পোলাপান উঠলো! হেডলাইট জ্বালাইয়া গেলো রে গেলো!`)
        : `${nm} রে, ৩০ টাহা, পোলাপানের লগে বও! গেলো রে গেলো, College-এর গেটে পৌঁছাইয়া দিমু!`);
    }
    horn();
    setModal(null);
  }, [fare2Amount, horn, mode, playerType, shout, callName, setModal, logEvent]);

  // Charkaua theke-o van ar rickshaw duita option-i thakbe (owner).
  const payFare2Rickshaw = useCallback(() => {
    const g = gameRef.current;
    const fare = 50;
    g.taka -= fare;
    logEvent(`চরকাউয়া থেকে রিক্সায় উঠল, ভাড়া ${fare} টাকা`);
    g.fare2Paid = true;
    g.vehicle = "rickshaw";
    g.boostUntilX = GATE_X;
    g.boost = 1;
    g.objective = "রিক্সায় করে জিরো পয়েন্ট → দিনারের পোল → দুর্গাপুর হাট হয়ে Engineering College-এর গেটে যাও";
    sayClip("cgFare", true);
    horn();
    setModal(null);
  }, [horn, shout, callName, setModal, logEvent, sayClip]);

  const enterCollege = useCallback(() => {
    const g = gameRef.current;
    g.entered = true;
    logEvent(playerType === "cr" ? "CR হিসেবে main gate দিয়ে campus-এ ঢুকল, পুরো campus view দেখল" : playerType === "student" ? "Main gate দিয়ে campus-এ ঢুকল, পুরো campus view দেখল" : "বন্ধুর সঙ্গে main gate দিয়ে campus-এ ঢুকল, পুরো campus view দেখল");
    g.vehicle = "none";
    g.dir = 1;
    g.x = Math.max(g.x, GATE_X + 220); // step through the main gate into the campus
    g.nextCampusTalkAt = g.time + 7;
    g.objective = "Campus ঘুরে দেখো: EEE + CE stamp, Teacher Special, canteen-এর চা, মাঠে football! সাবধান, মাঝরাস্তায় আন্দোলনের ছাত্ররা আটকে ধরতে পারে!";
    shout("গেটের মামা", playerType === "cr"
      ? `${callName()}, তুমি তো CR! বিনা পয়সায় খাটা কামলা, তোমারে আটকায় কেডা? ঢুইক্যা পড়ো, এই নেও পুরা campus-এর view!`
      : playerType === "student"
      ? `${callName()}, batch আর department দ্যাখছি, ঢুইক্যা পড়ো! এই নেও পুরা campus-এর view!`
      : `${callName()}, বন্ধু আইছে, এহন একলগে ঢোকো! এই নেও পুরা campus-এর view!`);
    levelUpSound();
    setModal("campusView");
  }, [levelUpSound, playerType, shout, callName, setModal, logEvent]);

  const closeCampusView = useCallback(() => {
    setModal(null);
    const g = gameRef.current;
    // Campus-e dhuklei junior-ra dhorbe (owner): chhele khelle meye konthe
    // "vai khawan", meye khelle chhele konthe "apu khawan". Tarpor campus
    // student-der adda. Porer campus voice theke "please vaiya/apu" asbe.
    g.campusTalkIdx = Math.max(g.campusTalkIdx, 2);
    g.nextCampusTalkAt = Math.max(g.nextCampusTalkAt, g.time + 11);
    sayClip(charId === "studentGirl" ? "juniorApuKhawan" : "juniorVaiKhawan", true, () => {
      if (gameRef.current.entered && !gameRef.current.exitedCampus && !modalRef.current) {
        sayClip("campusStudents", true);
      }
    });
  }, [charId, sayClip, setModal]);

  // Campus theke ber hoye tin-ta option-i thakbe (owner): hete jawa,
  // van (Saheberhat 10 taka, Laharhat 25 taka), ar rickshaw.
  const exitCollege = useCallback((choice: "walk" | "vanSaheberhat" | "vanLaharhat" | "rickshaw") => {
    const g = gameRef.current;
    g.exitedCampus = true;
    g.dir = 1;
    g.x = EXIT_X; // out of the same gate, back on the old route past the college
    const nm = callName();
    if (choice === "walk") {
      g.vehicle = "none";
      g.vanDest = null;
      g.points += 40;
      logEvent("Campus থেকে বের হয়ে হেঁটে যাওয়ার option নিল (ভাড়া ফ্রি, +40 point)");
      g.objective = "হেঁটে রায়পুরা → চরপত্তনিয়া → মোল্লারহাওলা → সাহেবেরহাট হয়ে লাহারহাট যাও — ভাড়া ফ্রি, +40 point!";
      shout("গেটের মামা", `${nm} রে, হাইটা যাইবা! পা দুইডাই ভ্যান, ভাড়া এক্কেরে ফ্রি! সামনে গাড়ি আইতেছে — ধাক্কা দ্যাও, +50 point! Bus/truck-এ তয় লাগাইও না!`);
    } else if (choice === "vanSaheberhat" || choice === "vanLaharhat") {
      const fare = choice === "vanSaheberhat" ? 10 : 25;
      g.taka -= fare;
      g.vehicle = "van";
      g.vanDest = choice === "vanSaheberhat" ? "saheberhat" : "laharhat";
      logEvent(`Campus থেকে বের হয়ে ভ্যানে উঠল — ${choice === "vanSaheberhat" ? "সাহেবেরহাট পর্যন্ত ১০ টাকা" : "লাহারহাট পর্যন্ত ২৫ টাকা"}`);
      g.objective = choice === "vanSaheberhat"
        ? "ভ্যানে রায়পুরা → চরপত্তনিয়া → মোল্লারহাওলা হয়ে সাহেবেরহাট যাও (১০ টাকা) — ওইহানে আবার হাঁটা/ভ্যান/রিক্সা বাছতে পারবে"
        : "ভ্যানে রায়পুরা → সাহেবেরহাট → টুঙ্গিবাড়িয়া হয়ে লাহারহাট ফেরিঘাট যাও (২৫ টাকা)";
      shout("ভ্যানওয়ালা মামা", choice === "vanSaheberhat"
        ? `${nm} রে, সাহেবেরহাট ১০ টাহা! ওডো ওডো, পোলাপানের লগে বও! গেলো রে গেলো!`
        : `${nm} রে, লাহারহাট ২৫ টাহা! ওডো ওডো, এক্কেরে ফেরিঘাট পর্যন্ত! গেলো রে গেলো!`);
    } else {
      const fare = 60;
      g.taka -= fare;
      g.vehicle = "rickshaw";
      g.vanDest = null;
      logEvent(`Campus থেকে বের হয়ে রিক্সায় উঠল, ভাড়া ${fare} টাকা`);
      g.objective = "রিক্সায় রায়পুরা → সাহেবেরহাট → টুঙ্গিবাড়িয়া হয়ে লাহারহাট ফেরিঘাট যাও";
      shout("রিক্সাওয়ালা", `${nm} রে, ৬০ টাহা পাইছি! মামা, সিজি কত? সিজি বেশি অইলে ভাড়া কম, কম অইলে ডাবল! গেলো রে গেলো, লাহারহাট চলো!`);
    }
    // a gari (auto) comes at you the moment you step out — dhakka dilei point!
    g.exitDodge = "active";
    const gari = g.traffic.find((t) => t.kind === "car") ?? g.traffic.find((t) => t.kind === "auto") ?? g.traffic[0];
    if (gari) { gari.x = EXIT_X + 980; gari.speed = Math.round(205 * DIFFICULTY_CFG[g.difficulty].trafficSpeed); gari.honked = false; gari.brokenUntil = 0; gari.counted = false; }
    for (const t of g.traffic) {
      if (t !== gari && t.x > EXIT_X - 200 && t.x < EXIT_X + 2200) t.x = EXIT_X + 2600 + Math.random() * 900;
    }
    positiveSfx();
    horn();
    setModal(null);
  }, [positiveSfx, callName, shout, setModal, logEvent, horn]);

  // Saheberhat-e van thamle abar choice: hete (free), van-e baki 15 taka
  // (mot 25), na rickshaw.
  const chooseSaheberhat = useCallback((choice: "walk" | "van" | "rickshaw") => {
    const g = gameRef.current;
    g.saheberhatDone = true;
    g.vanDest = null;
    const nm = callName();
    if (choice === "walk") {
      g.vehicle = "none";
      g.points += 30;
      logEvent("সাহেবেরহাট থেকে হেঁটে লাহারহাট যাওয়ার option নিল (ভাড়া ফ্রি, +30 point)");
      g.objective = "সাহেবেরহাট থেকে হেঁটে টুঙ্গিবাড়িয়া → লাহারহাট বাজার হয়ে ফেরিঘাট যাও — ভাড়া ফ্রি, +30 point!";
      shout("চায়ের দোকানদার", `${nm} রে, চা খাইয়া হাইটা যাও! পা দুইডাই সেরা ভ্যান, ভাড়া ফ্রি!`);
    } else if (choice === "van") {
      g.taka -= 15;
      g.vehicle = "van";
      logEvent("সাহেবেরহাট থেকে ভ্যানে লাহারহাট, বাকি ভাড়া ১৫ টাকা (মোট ২৫ টাকা)");
      g.objective = "ভ্যানে টুঙ্গিবাড়িয়া → লাহারহাট বাজার হয়ে ফেরিঘাট যাও (বাকি ১৫ টাকা, মোট ২৫)";
      shout("ভ্যানওয়ালা মামা", `${nm} রে, বাকি ১৫ টাহা দ্যাও, মোট ২৫ অইলো! ওডো ওডো, গেলো রে গেলো, লাহারহাট চলো!`);
    } else {
      g.taka -= 40;
      g.vehicle = "rickshaw";
      logEvent("সাহেবেরহাট থেকে রিক্সায় লাহারহাট, ভাড়া ৪০ টাকা");
      g.objective = "রিক্সায় টুঙ্গিবাড়িয়া → লাহারহাট বাজার হয়ে ফেরিঘাট যাও";
      shout("রিক্সাওয়ালা", `${nm} রে, ৪০ টাহা পাইছি! মামা, সিজি কত কও তো? গেলো রে গেলো, ফেরিঘাট চলো!`);
    }
    horn();
    setModal(null);
  }, [callName, shout, setModal, logEvent, horn]);

  const resolveAndolon = useCallback((choice: "join" | "cha" | "palao") => {
    const g = gameRef.current;
    g.andolonDone = true;
    const nm = callName();
    for (let i = 0; i < 36; i++) {
      g.particles.push({
        x: ANDOLON_X + Math.random() * 220 - 110, y: GROUND - 60 - Math.random() * 90,
        vx: (Math.random() - 0.5) * 180, vy: -Math.random() * 150,
        life: 1.2, color: ["#e4572e", "#f2b705", "#0e7c86", "#ffffff"][i % 4] ?? "#f2b705", size: 4 + Math.random() * 5,
      });
    }
    logEvent(choice === "join" ? "আন্দোলনে স্লোগানে যোগ দিল (+40 point)" : choice === "cha" ? "আন্দোলনকারীদের চা খাইয়ে ম্যানেজ করল (-20 টাকা, +20 point)" : "আন্দোলন থেকে লাফ দিয়ে পালাতে গিয়ে campus-এর ভেতরে পোলাপানের মার খেল (-১ life)");
    if (choice === "join") {
      g.points += 40;
      g.objective = "স্লোগান দিয়ে ছাত্ররা খুশি, রাস্তা ছাড়ল! এবার CE stamp নিয়ে এগিয়ে যাও (+40 point)";
      sayClip("slogan", true);
    } else if (choice === "cha") {
      g.taka = Math.max(0, g.taka - 20);
      g.points += 20;
      g.objective = "চা খেয়ে আন্দোলন ঠান্ডা, রাস্তা ছাড়ল! এবার CE stamp নিয়ে এগিয়ে যাও (+20 point, -20 টাকা)";
      sayClip("cha", true);
    } else {
      // Campus-er vitore mair khaile lifeline sesh: palale polapan dhore mare, 1 life sesh!
      g.campusMair += 1;
      g.x = ANDOLON_X + 190;
      g.vy = -720;
      g.stumbleUntil = performance.now() + 700;
      const left = applyLifeLoss(1, "Campus-এর ভেতরে আন্দোলনের পোলাপানের মার");
      g.objective = `Campus-এর ভেতরে মার খেয়ে ১টা life শেষ! বাকি life ${fmtLives(left)}/10 — এবার CE stamp নিয়ে এগিয়ে যাও`;
      shout("আন্দোলনের নেতা", `ধর ধর ধর! ${nm}রে ধরছি, উরুম ধুরুম মার! Campus-এর ভিতরে মাইর খাইলে life line শেষ — ১টা life গেলো, বাকি ${fmtLives(left)}টা!`);
      for (let i = 0; i < 22; i++) {
        g.particles.push({
          x: g.x + Math.random() * 120 - 60, y: GROUND - Math.random() * 90,
          vx: (Math.random() - 0.5) * 260, vy: -Math.random() * 200,
          life: 1.0, color: ["#d9c7a7", "#e4572e", "#f2b705"][i % 3] ?? "#d9c7a7", size: 5 + Math.random() * 7,
        });
      }
    }
    if (choice === "palao") { fightSfx(); playSfx("evilLaugh", { volume: 0.55, delayMs: 700 }); } else positiveSfx();
    if (!g.gameOver) setModal(null);
  }, [applyLifeLoss, fightSfx, playSfx, positiveSfx, callName, sayClip, setModal, shout, logEvent]);

  const callFriend = useCallback(() => {
    const g = gameRef.current;
    logEvent("Guest বলে গেটে বন্ধুকে call করে ডাকল");
    g.callUntil = performance.now() + 2600;
    say("তুমি", `হ্যালো বন্ধু! মুই ${callName()}, গেটে দাঁড়াইয়া আছি, একটু আইয়া লইয়া যা না!`);
    playSfx("whistleUp", { volume: 0.6, rate: 1.3 }); playSfx("whistleUp", { volume: 0.6, rate: 1.3, delayMs: 320 });
    setModal("calling");
  }, [playSfx, say, callName, setModal, logEvent]);

  // Boro left/right button: lane bodlao. Bus/truck/laaf diye par na kore
  // lane bodliye sore jao — lafalafi kom, lane-i asol bacha.
  const changeLane = useCallback((delta: -1 | 1) => {
    const g = gameRef.current;
    if (modalRef.current || pausedRef.current || g.finished || g.gameOver) return;
    const next = Math.max(0, Math.min(2, g.lane + delta));
    if (next === g.lane) {
      playSfx("buzzer", { volume: 0.32, rate: 1.7 });
      return;
    }
    g.lane = next;
    // Trawler-e lane bodlano mane trawler pashe sorano: panir splash particle
    if (g.onBoat) {
      for (let i = 0; i < 14; i++) {
        g.particles.push({ x: g.x - 70 + Math.random() * 140, y: GROUND + 16 + (g.lanePos - 1) * 22, vx: -delta * (80 + Math.random() * 120), vy: -Math.random() * 90, life: 0.6, color: "#bfeaf7", size: 3 + Math.random() * 4.5 });
      }
    }
    playSfx("whistleUp", { volume: 0.34, rate: delta < 0 ? 0.9 : 1.35 });
    for (let i = 0; i < 7; i++) {
      g.particles.push({ x: g.x - 40 + Math.random() * 80, y: g.y + 12, vx: -delta * (60 + Math.random() * 90), vy: -Math.random() * 50, life: 0.5, color: "#d9c7a7", size: 3.5 + Math.random() * 4 });
    }
  }, [playSfx]);

  const cycleView = useCallback(() => {
    setView((v) => (v === "3d" ? "back" : v === "back" ? "front" : v === "front" ? "side" : "3d"));
    playSfx("correctAnswer", { volume: 0.42, rate: 1.35 });
  }, [playSfx]);

  const jump = useCallback(() => {
    const g = gameRef.current;
    if (g.onBoat && !modalRef.current && !pausedRef.current) {
      // Trawler-e up mane engine jore: kichukkhon speed bere jabe
      g.boatBoostUntil = performance.now() + 1400;
      if (trawlerEngineRef.current) trawlerEngineRef.current.playbackRate = 1.25;
      window.setTimeout(() => { if (trawlerEngineRef.current) trawlerEngineRef.current.playbackRate = 1; }, 1400);
    }
    const floor = g.onBoat ? GROUND - 26 + (g.lanePos - 1) * 22 : laneGroundY(g.lanePos);
    if (g.y >= floor - 1 && !modalRef.current && !pausedRef.current) {
      g.vy = -555; // chhoto laaf: chhagol/gorto par hotei jothesto, lafalafi kom
      playSfx("boing", { volume: 0.55, rate: 1.25 });
      for (let i = 0; i < 10; i++) {
        g.particles.push({ x: g.x - 30 + Math.random() * 60, y: floor + 8, vx: -60 - Math.random() * 120, vy: -Math.random() * 60, life: 0.55, color: "#d9c7a7", size: 4 + Math.random() * 5 });
      }
    }
  }, [playSfx]);

  // Down button: laf theke taratari niche namo, matite thakle ektu dhire
  // (brake) — bus/gari dekhle lane bodlanor somoy paowa jay, easy lage.
  const pressDown = useCallback(() => {
    const g = gameRef.current;
    if (modalRef.current || pausedRef.current) return;
    const floor = g.onBoat ? GROUND - 26 + (g.lanePos - 1) * 22 : laneGroundY(g.lanePos);
    if (g.onBoat) {
      // Trawler-e down mane engine aste: speed kome jabe kichukkhon
      g.brakeUntil = performance.now() + 1100;
      if (trawlerEngineRef.current) trawlerEngineRef.current.playbackRate = 0.78;
      window.setTimeout(() => { if (trawlerEngineRef.current) trawlerEngineRef.current.playbackRate = 1; }, 1100);
    }
    if (g.y < floor - 1) { g.vy = Math.max(g.vy, 620); }
    else { g.boostHeld = false; if (!g.onBoat) g.brakeUntil = performance.now() + 650; }
    playSfx("bonk", { volume: 0.35, rate: 1.3 });
  }, [playSfx]);

  // Jore tan (owner): button chepe dhore rakhlei gari/hete jawa jore
  // tanbe, chharlei gati aste aste kome asbe. Energy beshi khabe, tai
  // Honey Nut na khele tired hoye tan bondho hoye jabe.
  const setBoost = useCallback((held: boolean) => {
    const g = gameRef.current;
    if (!held) { g.boostHeld = false; return; }
    if (modalRef.current || pausedRef.current || g.finished || g.gameOver || g.onBoat) return;
    if (g.boostHeld) return;
    g.boostHeld = true;
    g.boostCount += 1;
    playSfx("slideWhistle", { volume: 0.78 }); playSfx("whistleUp", { volume: 0.55, delayMs: 260 });
    if (g.time >= g.boostShoutAt) {
      g.boostShoutAt = g.time + 14;
      logEvent("🔥 জোরে টান দিলো (button চেপে ধরে গতি বাড়াল)");
      const nm = callName();
      if (g.energy <= 0) {
        sayClip("honeyMore", true);
      } else if (g.boostCount % 2 === 0) {
        sayClip("boostFunny", true);
      } else if (g.entered && !g.exitedCampus) {
        say("তুমি", `জোরে টান ${nm}! Campus-এর ভিতরে দৌড়, আন্দোলন থেইকা পালাইতে অইবো!`, true);
      } else if (g.vehicle === "rickshaw") {
        say("তুমি", `ওই মামা, জোরে টান দ্যাও! ${nm}র চুল উইড়্যা যাক, আগে পৌঁছাইতে অইবো!`, true);
      } else if (g.vehicle === "van") {
        say("তুমি", `ভ্যানওয়ালা মামা, জোরে টান দ্যাও! পোলাপান সব ধইর‌্যা বও, ${nm} যাইতেছে রকেটে!`, true);
      } else {
        say("তুমি", `জোরে টান ${nm}! দৌড় দিলাম রে, পা দুইডা রকেট অইয়া গেছে!`, true);
      }
    }
  }, [playSfx, say, callName, logEvent, sayClip]);

  const actionBtn = useCallback(() => {
    const g = gameRef.current;
    if (modalRef.current || pausedRef.current) return;
    // Down button nai, tai kak ashle horn bajiyei tarano jay (+20 point),
    // na hole lane bodliye sore gelei hobe.
    const crow = g.traffic.find((t) => t.kind === "crow" && t.lane === g.lane && t.x - g.x > 0 && t.x - g.x < 480 && !inCampusZone(g.x));
    if (crow) {
      horn();
      g.points += 20;
      logEvent("হর্ন বাজিয়ে কাক তাড়াল (+20 point)");
      shout("তুমি", `কাক পালাইলো ${callName()}! Clown horn-এই কাম অইলো, +20 point!`);
      crow.x = g.x + 2300;
      crow.lane = (g.lane + 1) % 3;
      crow.honked = false;
      for (let i = 0; i < 10; i++) g.particles.push({ x: crow.x - 2200, y: g.y - 110, vx: (Math.random() - 0.5) * 200, vy: -Math.random() * 160, life: 0.8, color: "#263238", size: 4 });
      return;
    }
    if (g.entered && !g.exitedCampus && !g.teacherBlessed && Math.abs(g.x - TEACHER_X) < 420) {
      g.teacherBlessed = true;
      logEvent("Teacher Special-এর আশীর্বাদ নিল (+50 point)");
      g.points += 50;
      say("Teacher Special", `${callName()}, ভালো কইর‌্যা পড়াশোনা করো, জীবনে বড় হও। এই নেও আশীর্বাদ, +50 point!`);
      levelUpSound();
      return;
    }
    if (g.entered && !g.exitedCampus && !g.fieldDone && Math.abs(g.x - FIELD_X) < 420) {
      g.fieldDone = true;
      logEvent("মাঠে football-এ goal দিল (+40 point)");
      g.points += 40;
      for (let i = 0; i < 18; i++) {
        g.particles.push({ x: g.x + 30, y: GROUND - 20, vx: 120 + Math.random() * 220, vy: -160 - Math.random() * 160, life: 0.9, color: ["#7bc950", "#f2b705", "#ffffff"][i % 3] ?? "#7bc950", size: 4 });
      }
      shout("ভ্যানের পোলাপান", `গোওওল! ${callName()} মাঠে এমনে kick দিলো, বল পুকুরে! +40 point!`);
      positiveSfx(); playSfx("humanLaughing", { volume: 0.55, delayMs: 450 });
      return;
    }
    horn();
    // horn is ducked under any voice already speaking; don't cut it off either
    if (speakingRef.current) return;
    g.voiceFlip = !g.voiceFlip;
    const nm = callName();
    const quips = [
      `রাস্তা ছাড়ো, ${nm}রে লাহারহাট যাইতে অইবো!`,
      "ওই মামা, আস্তে! মুই তয় সিটে বইয়া আছি, উইড়্যা যামু!",
      "হর্ন হুনছো? এইডা বরিশালের জাতীয় সংগীত!",
      `সাইড দ্যাও সাইড দ্যাও, ${nm} যাইতেছে, Engineering College-এর লোক!`,
    ];
    say("তুমি", quips[Math.floor(Math.random() * quips.length)] ?? quips[0] ?? "সাইড দ্যাও!");
  }, [levelUpSound, positiveSfx, playSfx, horn, say, shout, callName, sayClip, logEvent]);

  // Game শেষ হলেই score নিজে নিজে leaderboard-এ উঠবে আর owner-এর কাছে private-ভাবে
  // জমা হবে — button চাপা বা load করা লাগবে না।
  const onFinishRef = useRef<() => void>(() => {});
  onFinishRef.current = () => {
    if (autoSubmittedRef.current) return;
    autoSubmittedRef.current = true;
    logEvent(`লাহারহাট ফেরিঘাটে পৌঁছাল! মোট score ${gameRef.current.finalScore}`);
    // Finish reward coin — shop theke rickshaw colour/bell/LED/dress kena jabe
    const reward = Math.max(50, Math.round(gameRef.current.finalScore / 20));
    awardCoins(reward);
    setEarnedCoins(reward);
    clearSavedRun();
    sendLog("finished");
    submit.mutate();
  };

  // Daily challenge puron holei sathe sathe coin reward (dine ekbar)
  const dailyState = dailyProgress(daily, {
    honey: hud.honeyCount, collects: hud.collects, bumps: hud.carBumps,
    points: hud.points, nearMiss: hud.nearMiss, finished: hud.finished, time: hud.time,
  });
  useEffect(() => {
    if (screen !== "game" || dailyClaimed || !dailyState.done) return;
    updateWallet((w) => (w.dailyClaimed === daily.dateKey ? w : { ...w, coins: w.coins + daily.reward, dailyClaimed: daily.dateKey }));
    setDailyToast(`🎉 Daily challenge শেষ! ${daily.title} — +${daily.reward} coin পেলে! Shop-এ গিয়ে খরচ করো 🛍`);
    logEvent(`Daily challenge puron: ${daily.title} (+${daily.reward} coin)`);
    levelUpSound();
    playSfx("baDumTss", { volume: 0.6, delayMs: 500 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, dailyClaimed, dailyState.done]);

  // While playing, keep the owner's private log up to date with where this
  // player is and what they have done so far.
  useEffect(() => {
    if (screen !== "game") return;
    const id = window.setInterval(() => {
      if (!gameRef.current.finished && !gameRef.current.gameOver) sendLog("playing");
    }, 15000);
    return () => window.clearInterval(id);
  }, [screen, sendLog]);

  // ---- game loop ----
  useEffect(() => {
    if (screen !== "game") return;
    let raf = 0;
    let last = performance.now();

    const kd = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key === "ArrowLeft" || e.key === "a") { e.preventDefault(); changeLane(-1); }
      if (e.key === "ArrowRight" || e.key === "d") { e.preventDefault(); changeLane(1); }
      if (e.key === "ArrowUp" || e.key === "w" || e.key === " ") { e.preventDefault(); jump(); }
      if (e.key === "ArrowDown" || e.key === "s") { e.preventDefault(); pressDown(); }
      if (e.key === "Enter" || e.key === "e") actionBtn();
      if (e.key === "Shift" || e.key === "f" || e.key === "F") { e.preventDefault(); setBoost(true); }
      if (e.key === "v" || e.key === "V") cycleView();
      if (e.key === "1") setView("side");
      if (e.key === "2") setView("back");
      if (e.key === "3") setView("front");
      if (e.key === "4") setView("3d");
    };
    const ku = (e: KeyboardEvent) => {
      if (e.key === "Shift" || e.key === "f" || e.key === "F") setBoost(false);
    };
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      const g = gameRef.current;
      const canvas = canvasRef.current;
      if (!canvas && !canvas3dRef.current) return;
      const ctx = canvas?.getContext("2d") ?? null;

      if (!pausedRef.current && !g.finished && !g.gameOver) {
        g.time += dt;
        if (modalRef.current) g.boostHeld = false; // modal khulle jore tan bondho
        // calling friend timer
        if (modalRef.current === "calling" && now >= g.callUntil) {
          g.escort = true;
          enterCollege();
        }
        if (!modalRef.current) {
          // lane smooth kore bodlay, jate hothat laf diye na sore
          g.lanePos += (g.lane - g.lanePos) * Math.min(1, dt * 9);
          if (Math.abs(g.lane - g.lanePos) < 0.01) g.lanePos = g.lane;
          const floor = g.onBoat ? GROUND - 26 + (g.lanePos - 1) * 22 : laneGroundY(g.lanePos);
          let vx = 0;
          if (g.onBoat) {
            g.energy = Math.max(0, g.energy - 0.22 * dt); // trawler-e boshe rest, energy kom kome
            const boatSpeed = now < g.brakeUntil ? 0.5 : now < g.boatBoostUntil ? 1.65 : 1;
            vx = 360 * DIFFICULTY_CFG[g.difficulty].timeMult * boatSpeed;
            g.facing = 1;
            if (g.x >= CHARKAUA_X - 100) {
              g.onBoat = false;
              stopTrawlerEngine();
              g.objective = "চরকাউয়া পৌঁছেছ — College-এর ভ্যান বা রিক্সা, যেটায় খুশি ওঠো";
              shout("মাঝি ভাই", `${callName()} রে, চরকাউয়ায় চলে আসছি! সাবধানে নামো, ভ্যান-রিক্সার পোলাপান ডাকতেছে!`);
            }
          } else {
            // Gari nije nije samne jay; tumi sudhu lane bodlao, chhoto laaf
            // dao ar horn bajao. Route lomba, tai van/rickshaw/hete jawa —
            // jeta-tei jao, game sesh korte kompokkhe 5 minute lagbe.
            // Stoppage-e gari aste hoye daray, ghoshona hoy, tarpor abar chole.
            const stumble = now < g.stumbleUntil ? 0.4 : 1;
            const stopSlow = now < g.stopSlowUntil ? 0.16 : 1;
            const inCampus = g.entered && !g.exitedCampus;
            // Honey Nut energy (owner): hatte hatte ar rickshaw-te uthe
            // tired hoye jaba — energy komte thake, Honey Nut khele sokti
            // asbe. Energy sesh hole gati ordhek, tokhon "oi Honey Nut koi re!"
            // Jore tan: chepe dhore rakhle gati ~2.3 gun (campus-e ~1.9
            // gun dour), chharlei aste aste kome. Tan dile energy-o beshi
            // khay — Honey Nut na khele tired hoye tan bondho.
            const boostTarget = performance.now() < g.brakeUntil ? 0.45 : g.boostHeld && g.energy > 0 ? (inCampus ? 1.9 : 2.3) : 1;
            const boostRate = boostTarget > g.boostFactor ? 2.4 : 3.2;
            g.boostFactor += Math.max(-boostRate * dt, Math.min(boostRate * dt, boostTarget - g.boostFactor));
            const drain = inCampus ? 0.85 : g.vehicle === "rickshaw" ? 0.72 : g.vehicle === "van" ? 0.5 : 1.05;
            g.energy = Math.max(0, g.energy - (drain + Math.max(0, g.boostFactor - 1) * 3.4) * dt);
            const tiredFactor = g.energy <= 0 ? 0.48 : g.energy < 25 ? 0.78 : 1;
            if (g.energy < 38 && g.time >= g.nextHoneyShoutAt && !speakingRef.current) {
              g.nextHoneyShoutAt = g.time + 17;
              const honeyClips: ClipId[] = ["honeyNutSearch", "tired", "honeyMore"];
              g.objective = "🍯 Energy কমে গেছে, tired লাগতেছে! রাস্তায় Honey Nut খোঁজো — lane বদলে jar-টা ধরলেই শক্তি ফিরবে!";
              sayClip(honeyClips[g.honeyVoiceIdx % honeyClips.length] ?? "honeyNutSearch", true);
              g.honeyVoiceIdx += 1;
            }
            const base = (inCampus ? 262 : g.vehicle === "rickshaw" ? 445 : g.vehicle === "van" ? 345 : 255) * DIFFICULTY_CFG[g.difficulty].timeMult;
            vx = base * g.boostFactor * stumble * stopSlow * tiredFactor * g.dir;
            g.facing = g.dir;
          }
          g.moving = vx !== 0;
          if (g.moving && g.y >= floor - 1 && now > g.dustAt) {
            g.dustAt = now + 70;
            g.particles.push({ x: g.x - 52 * g.facing, y: floor + 10, vx: -vx * 0.35, vy: -20 - Math.random() * 40, life: 0.6, color: "#d9c7a7", size: 4 + Math.random() * 6 });
            if (Math.abs(vx) > 430) {
              g.particles.push({ x: g.x + 90, y: g.y - 30 - Math.random() * 70, vx: -620, vy: 0, life: 0.28, color: "rgba(255,255,255,0.85)", size: 2.4 });
            }
          }
          g.x = Math.max(60, Math.min(FINISH_X + 60, g.x + vx * dt));
          if (g.moving && g.y >= floor - 1) g.runPhase += dt * (g.onBoat ? 4 : 11 * Math.min(2.2, g.boostFactor));
          // gravity
          g.vy += 1650 * dt;
          g.y += g.vy * dt;
          if (g.y >= floor) { g.y = floor; g.vy = 0; }

          // Stoppage ghoshona (owner): prottek vitore stoppage-e gari aste
          // hoye darabe, bolbe "ei jaygay chole aschi", tarpor bolbe erpor
          // kon jayga ashtese. Ghoshona kokhono bad jabe na.
          if (g.entered && !g.exitedCampus) {
            g.stopIdx = 11; // Engineering College, even while walking back to the gate
          } else {
            let idx = 0;
            STOPS.forEach((s, i) => { if (g.x >= s.x - 40) idx = i; });
            if (idx !== g.stopIdx && idx > g.stopIdx) {
              g.stopIdx = idx;
              const s = STOPS[idx];
              const next = STOPS[idx + 1];
              if (s && !g.onBoat) {
                g.stopSlowUntil = now + 2600; // stoppage-e darano
                logEvent(`Stoppage: ${s.name}-এ পৌঁছাল${next ? `, এরপর ${next.name}` : ""}`);
                shout(s.speaker, `📍 ${callName()} রে, ${s.name}-এ চলে আসছি! ${s.line}${next ? ` এরপর ${next.name} আসতেছে, ready থাকো!` : ""}`);
                playSfx("whistleUp", { volume: 0.58 });
              }
            } else if (idx !== g.stopIdx) {
              g.stopIdx = idx;
            }
          }

          // triggers
          if (!g.trawlerPaid && g.x >= LAUNCHGHAT_X - 80) { g.x = LAUNCHGHAT_X - 80; setModal("trawler"); }
          else if (g.trawlerPaid && !g.fare2Paid && !g.onBoat && g.x >= CHARKAUA_X - 40) { g.x = CHARKAUA_X - 40; setModal("fare2"); }
          else if (g.fare2Paid && !g.entered && g.x >= GATE_X - 80) { g.x = GATE_X - 80; setModal("gate"); }
          else if (g.exitedCampus && g.vanDest === "saheberhat" && !g.saheberhatDone && g.x >= SAHEBERHAT_X - 40) {
            g.x = SAHEBERHAT_X - 40;
            setModal("saheberhat");
          }
          else if (g.entered && !g.exitedCampus && !g.andolonDone && g.x >= ANDOLON_X - 80) {
            // ANDOLON! polapan block the campus road and grab hold of you
            g.x = ANDOLON_X - 80;
            g.objective = "✊ আন্দোলনে আটকে ধরেছে! স্লোগানে যোগ দাও, চা খাইয়ে ম্যানেজ করো, অথবা লাফ দিয়ে পালাও!";
            sayClip("andolonStop", true);
            setModal("andolon");
          }
          else if (g.entered && !g.exitedCampus && g.stamps.length === 2 && g.x <= GATE_X + 340) {
            g.x = GATE_X + 340;
            setModal("exitGate");
          } else if (g.entered && !g.exitedCampus && g.stamps.length < 2 && g.x <= GATE_X + 340) {
            g.x = GATE_X + 340;
            if (now > g.hitCooldownUntil) {
              g.hitCooldownUntil = now + 6000;
              say("গেটের মামা", `${callName()}, আগে EEE আর CE stamp নেও, হেরপর এই gate দিয়াই বাইর অইবা!`);
            }
          } else if (g.entered && !g.exitedCampus && g.dir === 1 && g.x >= CAMPUS_END_X) {
            // Campus-er sesh matha: ekhon ulta dike hete oi ek-i main gate-e ferot
            g.x = CAMPUS_END_X;
            g.dir = -1;
            g.objective = "দুই stamp পেয়েছ! এখন উল্টো দিকে হেঁটে ওই একই main gate দিয়ে বের হবে — lane বদলে ছাত্রছাত্রীদের পাশ কাটাও";
            shout("গেটের মামা", `${callName()}, এই দিক দিয়া না! বাইর অইতে অইবো ওই একই main gate দিয়া, ফির‌্যা আহো!`);
          } else if (g.x >= FINISH_X && !g.finished) {
            g.finished = true;
            const timeBonus = Math.max(0, 1800 - Math.round(g.time) * 2);
            g.finalScore = Math.round((g.points + g.taka * 3 + timeBonus + g.stamps.length * 100) * DIFFICULTY_CFG[g.difficulty].scoreMult);
            // Finish voice শেষ হলেই comment box-এর লেখাটা voice-এ শোনাবে
            // (এর মধ্যে Home/আবার খেলো চাপলে আর বাজবে না)।
            sayClip("finish", true, () => {
              if (gameRef.current.finished && modalRef.current === "finish") {
                sayClip("finishTreat", true, () => {
                  if (gameRef.current.finished && modalRef.current === "finish") playCommentVoice();
                });
              }
            });
            for (let i = 0; i < 70; i++) {
              g.particles.push({
                x: g.x + Math.random() * 240 - 120, y: GROUND - 160 - Math.random() * 80,
                vx: (Math.random() - 0.5) * 160, vy: Math.random() * 60,
                life: 1.8, color: ["#e4572e", "#f2b705", "#0e7c86", "#7bc950"][i % 4] ?? "#f2b705", size: 4 + Math.random() * 5,
              });
            }
            levelUpSound(); playSfx("baDumTss", { volume: 0.62, delayMs: 650 }); playSfx("humanLaughing", { volume: 0.58, delayMs: 1900 });
            setModal("finish");
            onFinishRef.current();
          }

          // campus stamps + canteen cha adda
          if (g.entered && !g.exitedCampus) {
            if (!g.stamps.includes("EEE") && Math.abs(g.x - EEE_X) < 260) {
              g.stamps.push("EEE"); g.points += 40;
              logEvent("EEE department-এর stamp নিল (+40 point)");
              shout("EEE Department", `${callName()}, EEE stamp পাইলা! Circuit, motor, robot — বেবাক এইহানে!`);
              levelUpSound();
            }
            if (!g.stamps.includes("CE") && Math.abs(g.x - CE_X) < 260) {
              g.stamps.push("CE"); g.points += 40;
              logEvent("CE department-এর stamp নিল (+40 point)");
              shout("CE Department", `${callName()}, CE stamp পাইলা! AutoCAD-এ campus-এর plan, bridge আর building-এর কারিগর এইহানে!`);
              levelUpSound();
            }
            if (!g.canteenDone && Math.abs(g.x - CANTEEN_X) < 240) {
              g.canteenDone = true;
              g.points += 30;
              logEvent("Canteen-এ চা খেল (+30 point)");
              sayClip(Math.random() < 0.5 ? "cha" : "chaBill", true);
              positiveSfx();
            }
            if (g.stamps.length === 2) {
              g.objective = "দুই stamp পেয়েছ! মাঠ পর্যন্ত গিয়ে উল্টো দিকে হেঁটে ওই একই main gate দিয়ে বের হবে";
            }
          }

          // campus polapan adda: junior-der khawanir dabi (vai/apu onujayi),
          // CT, quiz, semester exam — no bus/gari inside! Recorded human
          // voice ar nam-daka voice por por ghure ghure bajbe.
          if (g.entered && !g.exitedCampus && g.time >= g.nextCampusTalkAt) {
            if (speakingRef.current) {
              g.nextCampusTalkAt = g.time + 3;
            } else {
              g.nextCampusTalkAt = g.time + 8 + Math.random() * 3;
              const nm = callName();
              const talks = [
                `${nm} রে, কাইলকা CT-2! এক রাইতেই পুরা syllabus শেষ করতে অইবো!`,
                "Quiz-এ আবার surprise! Sir কইলো পড়া থেইক্যাই আসবে, তয় কোন পড়া?",
                "Semester final সামনে, lab report এহনো বাকি! Viva-তে কী জিগাইবো কে জানে!",
                `${nm}, attendance কম! ৭৫ percent না অইলে semester exam-এ বইতে দিবো না!`,
                "Assignment-এর deadline আইজ রাইত ১২টা! Canteen-এর চা খাইয়া লিখতে বও বেবাকে!",
                "CT-তে ২০-তে ১৮ পাইছি! Semester-এ এইবার CGPA উঠবেই উঠবো!",
                `${nm} রে, AutoCAD lab-এ campus-এর plan আঁকতে দিছে, CE-র পোলাপান বেবাকে ব্যস্ত!`,
                "Semester break-এ বাড়ি যামু, তয় আগে final-এর যুদ্ধ শেষ হোক!",
                `${nm} রে, মোর CG হুইন্যা রিক্সাওয়ালা ভাড়া ডাবল চাইলো!`,
                "ব্যাকলগের পোলাপান canteen-এ রাজা, পরীক্ষার হলে প্রজা!",
              ];
              const talkIdxNow = g.campusTalkIdx;
              g.campusTalkIdx += 1;
              if (talkIdxNow % 2 === 0) {
                const campusClips = configRef.current.charId === "studentGirl" ? CAMPUS_VOICE_POOL_APU : CAMPUS_VOICE_POOL_VAI;
                sayClip(campusClips[Math.floor(talkIdxNow / 2) % campusClips.length] ?? "ct", true);
              } else {
                const line = talks[Math.floor(talkIdxNow / 2) % talks.length] ?? talks[0] ?? "CT কাইলকা!";
                shout("Campus পোলাপান", line);
              }
            }
          }

          // Campus-e jawar age CG niye ar funny kotha (owner: "oigula ano"):
          // driver/majhi/pothchari nam dhore dakbe, CG-vara niye teasing,
          // quiz, backlog, attendance, cha-bill — sob-i ghure ghure asbe,
          // recorded funny voice ar nam-daka voice por por.
          if (!inCampusZone(g.x) && g.moving && g.time >= g.nextShoutAt) {
            if (speakingRef.current) {
              g.nextShoutAt = g.time + 3;
            } else {
              g.nextShoutAt = g.time + 8.5 + Math.random() * 3.5;
              g.talkIdx += 1;
              const nm = callName();
              const nextStop = STOPS[g.stopIdx + 1];
              if (g.talkIdx % 2 === 1) {
                const pool: ClipId[] = g.onBoat
                  ? ["trawlerFish", "cha", "chaStall", "roadExam", "backlog", "attendance"]
                  : g.vehicle === "van"
                  ? ["cgVan", "vanSeat", "vanPolapan", "trafficJam", "gelo", "potholeFunny", "chaBill", "roadExam"]
                  : g.vehicle === "rickshaw"
                  ? ["cgFare", "roadCgCrush", "quizFare", "trafficJam", "gelo", "chaStall", "rickshawFare", "roadExam"]
                  : ["chaStall", "roadExam", "trafficJam", "potholeFunny", "cgFare", "cha", "backlog", "attendance"];
                sayClip(pool[Math.floor(g.talkIdx / 2) % pool.length] ?? "gelo", true);
              } else {
                const driver = g.onBoat ? "মাঝি ভাই" : g.vehicle === "van" ? "ভ্যানওয়ালা মামা" : g.vehicle === "rickshaw" ? "রিক্সাওয়ালা" : "পথচারী";
                const lines = g.onBoat
                  ? [
                      `${nm} রে, নদীর হাওয়া খাও! CG-র টেনশন নদীতে ফালাইয়া দ্যাও, চরকাউয়া সামনেই!`,
                      `মাঝি কয়, ${nm}, সিজি বেশি অইলে ট্রলার জোরে চলে, কম অইলে ঢেউয়ে দোলে!`,
                      `${nm}, মাছেরা জিগায়, তোমার CG কত? মাছের CG তয় পুরা ৪!`,
                    ]
                  : g.vehicle === "van"
                  ? [
                      `${nm} রে, গেলো রে গেলো! পোলাপান বেবাকে শক্ত কইর‌্যা ধরো!`,
                      `${nm}, মামা, সিজি কত? সিজি বেশি অইলে ভাড়া কমাইতাম, তয় ভ্যান তেল খায়, সিজি খায় না!`,
                      `${nm}, সাইড সাইড! ভ্যান ভর্তি পোলাপান যাইতেছে!`,
                      `গেলো রে গেলো ${nm}! হাওয়া খাও, গান ধরো পোলাপান!`,
                      `${nm} রে, CT-র আগের রাইতে পড়া, ভ্যানে বইয়া ঘুম — এইডাই ইঞ্জিনিয়ারিং লাইফ!`,
                      `${nm}, attendance কম, আবার ভাড়াও কমাইতে চাও? দুইডা ডিসকাউন্ট একলগে অইবো না!`,
                    ]
                  : g.vehicle === "rickshaw"
                  ? [
                      `${nm} রে, গেলো রে গেলো! শক্ত কইর‌্যা ধইর‌্যা বও!`,
                      `${nm}, মামা, সিজি কত কও তো? সিজি বেশি অইলে ভাড়া কম, কম অইলে ডাবল!`,
                      `${nm}, ভাড়া কমাইতে চাইলে কুইজের উত্তর দ্যাও! কারেন্টের একক কী?`,
                      `গেলো রে গেলো ${nm}! রিক্সা উড়তেছে, চুল সামলাও!`,
                      `${nm} রে, ব্যাকলগ থাকলে ভাড়া ফ্রি, তয় সেমিস্টারের আগের রাইতে কান্নাও ফ্রি!`,
                      `${nm}, মোর প্যাডেলও সিজি দেইখ্যা ঘোরে! সিজি উঠলেই গতি বাড়বো!`,
                    ]
                  : [
                      `${nm} রে, হাইটা যাইতেছো! পা দুইডাই ভ্যান, ভাড়া ফ্রি, সিজি দিয়া চা খাওয়া যাইবো না!`,
                      `${nm}, রিক্সাওয়ালা জিগাইলো সিজি কত — তুমি কইলা হাইটা যামু, হে অবাক!`,
                      `${nm} রে, হাঁটতে হাঁটতে CT-র পড়া মুখস্থ করো, দুই কাম একলগে!`,
                    ];
                const line = lines[Math.floor(g.talkIdx / 2) % lines.length] ?? lines[0] ?? `${nm} রে, গেলো রে গেলো!`;
                shout(driver, nextStop && g.talkIdx % 4 === 0 ? `${line} সামনে ${nextStop.name} আসতেছে!` : line);
              }
            }
          }

          // oncoming traffic + swooping crows — bus/gari/truck ONLY outside the
          // campus; inside there are cycles, polapan, pond and field instead
          if (!g.onBoat) {
            // Bus/truck ekloge asbe na: notun gari bosanor somoy onno garir
            // theke boro gap rakha hoy, boro garir majhe aro boro gap.
            const placeTraffic = (t: Traffic) => {
              t.honked = false;
              t.brokenUntil = 0;
              t.counted = false;
              t.lane = Math.floor(Math.random() * 3);
              let nx = g.x + 1650 + Math.random() * 800;
              for (let guard = 0; guard < 24; guard++) {
                if (inRiverZone(nx)) { nx = CHARKAUA_X + 500 + Math.random() * 500; continue; }
                if (inCampusZone(nx)) { nx = EXIT_X + 500 + Math.random() * 500; continue; }
                const clash = g.traffic.some((o) => o !== t && Math.abs(o.x - nx) < ((t.kind === "bus" || t.kind === "truck") && (o.kind === "bus" || o.kind === "truck") ? 1500 : 680));
                if (!clash) break;
                nx += 720;
              }
              t.x = nx;
              t.speed = ((t.kind === "crow" ? 255 : t.kind === "bus" ? 126 : t.kind === "truck" ? 118 : t.kind === "car" ? 208 : t.kind === "rickshaw" ? 120 : 178) + Math.random() * 30) * DIFFICULTY_CFG[g.difficulty].trafficSpeed;
            };
            for (const t of g.traffic) {
              t.x -= t.speed * dt;
              if (t.kind !== "crow" && inCampusZone(t.x)) placeTraffic(t);
              // gate-exit gari passed without a dhakka: no bonus, route continues
              if (g.exitDodge === "active" && (t.kind === "car" || t.kind === "auto" || t.kind === "rickshaw") && t.x < g.x - 110) {
                g.exitDodge = "done";
                g.objective = "গাড়িটা পার হয়ে গেল, ধাক্কার point মিস! এবার রায়পুরা, সাহেবেরহাট হয়ে লাহারহাট যাও";
                shout("গেটের মামা", `${callName()} রে, গাড়ি পার অইয়া গেলো! পরের গাড়িতে ধাক্কা দিলেই point, bus/truck বাদে!`);
              }
              // Near-miss bonus: pasher lane diye gari/rickshaw ghese gele +10
              if (!t.counted && t.x < g.x - 90 && t.kind !== "crow" && t.kind !== "bus" && t.kind !== "truck" && Math.abs(t.lane - g.lane) === 1 && g.x > 500 && !inCampusZone(g.x)) {
                t.counted = true;
                g.points += 10;
                g.nearMissCount += 1;
                g.objective = `😱 Near miss! ${TRAFFIC_LABEL[t.kind]} পাশের lane দিয়ে ঘেঁষে গেল, +10 point!`;
                playSfx("slideWhistle", { volume: 0.72, rate: 1.15 }); if (g.nearMissCount % 3 === 0) playSfx("humanLaughing", { volume: 0.5, delayMs: 500 });
                if (g.nearMissCount % 2 === 1 && !speakingRef.current) sayClip("nearMiss", true);
              }
              if (!t.honked && t.x - g.x < 780 && t.x > g.x && t.kind !== "crow") {
                t.honked = true;
                // Funny sound: rickshaw bell, car horn, bus/truck bhari horn
                if (t.kind === "rickshaw") bell();
                else if (t.kind === "car") carHorn();
                else if (t.kind === "auto") { playSfx("clownHorn", { volume: 0.62, rate: 1.3 }); }
                else { playSfx("clownHorn", { volume: 0.95, rate: 0.58 }); }
                if (!speakingRef.current && g.x > 500 && !inCampusZone(g.x)) {
                  const driver = g.vehicle === "van" ? "ভ্যানওয়ালা মামা" : g.vehicle === "rickshaw" ? "রিক্সাওয়ালা" : "তুমি";
                  const small = t.kind === "auto" || t.kind === "car" || t.kind === "rickshaw";
                  g.warningVoiceIdx += 1;
                  if (t.lane === g.lane && g.warningVoiceIdx % 2 === 1 && !small) {
                    sayClip(t.kind === "bus" ? "busWarning" : "truckWarning", true);
                  } else if (t.lane === g.lane && g.warningVoiceIdx % 2 === 1 && small) {
                    // Chhoto gari/rickshaw/auto: mukhe "pip pip / ting
                    // ting" voice na — upore namano clown horn bajlo,
                    // ekhane sudhu lekha bubble-e warning dekhabe.
                    g.speaker = t.kind === "car" ? "গাড়ির ড্রাইভার" : t.kind === "rickshaw" ? "রিক্সাওয়ালা" : "অটো ড্রাইভার";
                    g.dialogue = t.kind === "car"
                      ? "গাড়ি আইতেছে রে! ধাক্কা দিলে point, তয় মোর গাড়িডা ভাইঙ্গা দিও না ভাই!"
                      : t.kind === "rickshaw"
                      ? "রিক্সা আইতেছে! মামা, সিজি কত? ধাক্কা দিলে point পাইবা!"
                      : "অটো আইতেছে! ধাক্কা দিলে point, তয় মোর অটোডা আস্তে ভাঙো ভাই!";
                    g.shoutText = g.dialogue;
                    g.shoutUntil = now + 3400;
                  } else {
                    shout(driver,
                      small
                        ? t.lane === g.lane
                          ? `${callName()} রে, এই lane-এই সামনে ${TRAFFIC_LABEL[t.kind]}! ${g.vehicle === "rickshaw" ? "রিক্সায় আছো, ধাক্কা দিলেই point, ভাইঙ্গা যাইবো!" : "ধাক্কা দিলেই point, ভাইঙ্গা যাইবো!"} লাগাও লাগাও!`
                          : `${callName()} রে, পাশের lane-এ ${TRAFFIC_LABEL[t.kind]}! ধাক্কার point চাইলে ওই lane-এ যাও, না হলে near miss-এ +10!`
                        : t.lane === g.lane
                          ? `লাগলো লাগলো ${callName()}! এই lane-এই ${t.kind === "bus" ? "বাস" : "ট্রাক"} আইতেছে — এইডায় ধাক্কা দিলে point কাটবো, লাফে পার অইবা না, lane বদলাও!`
                          : `${callName()} রে, পাশের lane-এ ${t.kind === "bus" ? "বাস" : "ট্রাক"}! এই lane-এই থাকো, নিরাপদ!`);
                  }
                }
              }
              if (t.kind === "crow" && !t.honked && t.x - g.x < 700 && t.x > g.x) {
                t.honked = true;
                cawSfx();
                g.warningVoiceIdx += 1;
                if (t.lane === g.lane && g.warningVoiceIdx % 2 === 0 && !speakingRef.current && g.x > 500 && !inCampusZone(g.x)) {
                  // Kak-er mukhe banano dak na: slide-whistle bajlo,
                  // warning sudhu lekha bubble-e.
                  g.speaker = "কাক";
                  g.dialogue = "মাথার উপরে কাক, পকেটে Honey Nut! হর্ন বাজাইলে পালামু, নাইলে ঠোকর!";
                  g.shoutText = g.dialogue;
                  g.shoutUntil = now + 3400;
                }
              }
              if (t.x < g.x - 420) placeTraffic(t);
              // Dhakka sudhu eki lane-e lagbe. Bus/truck chhoto laafe par
              // howa jabe na (lane bodlatei hobe), auto chhoto laafe par
              // howa jay, kak lane bodle ba horn-e tarate hoy.
              const sameLane = t.lane === g.lane;
              const floorY = laneGroundY(g.lanePos);
              const hit = !sameLane ? false
                : t.kind === "crow" ? Math.abs(g.x - t.x) < 42
                : t.kind === "bus" || t.kind === "truck" ? Math.abs(g.x - t.x) < 66 && g.y > floorY - 118
                : Math.abs(g.x - t.x) < 62 && g.y > floorY - 64;
              if (hit && now > g.hitCooldownUntil && g.x > 500 && g.x < FINISH_X - 200 && !inCampusZone(g.x)) {
                g.hitCooldownUntil = now + 1600;
                const vehName = t.kind === "bus" ? "বাসের" : t.kind === "truck" ? "ট্রাকের" : "গাড়ির";
                // Life line hisab: garite (auto/bus/truck) 3 dhakka = 1 life sesh,
                // pakhi/kak 10 ta = 1.5 life sesh (chhagol-vera shoho, obstacle-e).
                let lifeNote = "";
                if (t.kind === "crow") {
                  g.animalHits += 1;
                  if (g.animalHits % 10 === 0) {
                    const left = applyLifeLoss(1.5, "পাখি/কাক/ছাগল-ভেড়ার ১০টা ঠোকর/ধাক্কা");
                    lifeNote = ` দশটা অইলো, দেড় life শেষ! বাকি ${fmtLives(left)}টা life!`;
                  } else {
                    lifeNote = ` পাখি/কাক/ছাগল ${g.animalHits % 10}/১০ — দশটায় দেড় life যাইবো!`;
                  }
                } else {
                  g.carHits += 1;
                  if (g.carHits % 3 === 0) {
                    const left = applyLifeLoss(1, "গাড়ি/বাস/ট্রাকে ৩টা ধাক্কা");
                    lifeNote = ` তিনডা ধাক্কা অইলো, ১টা life শেষ! বাকি ${fmtLives(left)}টা life!`;
                  } else {
                    lifeNote = ` গাড়ির ধাক্কা ${g.carHits % 3}/৩ — তিনডায় ১টা life যাইবো!`;
                  }
                }
                if (t.kind === "auto" || t.kind === "car" || t.kind === "rickshaw") {
                  // Owner: "rickshaw te utle dhakka dilei point, bus ar truck
                  // bade" + "onno kisu te dhakka dile venge jacce animation
                  // samne asbe". Chhoto gari/rickshaw/auto venge jay, point
                  // paowa jay; rickshaw-te thakle bonus aro beshi.
                  const baseBonus = g.exitDodge === "active" ? 50 : t.kind === "car" ? 40 : t.kind === "rickshaw" ? 35 : 30;
                  const bonus = baseBonus + (g.vehicle === "rickshaw" ? 15 : g.vehicle === "van" ? 8 : 0);
                  if (g.exitDodge === "active") {
                    g.exitDodge = "done";
                    g.objective = `Gate-এর বাইরে ${TRAFFIC_LABEL[t.kind]}-তে ধাক্কা, ভেঙে গেল! +${bonus} point! এবার রায়পুরা, সাহেবেরহাট হয়ে লাহারহাট যাও`;
                  } else {
                    g.objective = `💥 ${TRAFFIC_LABEL[t.kind]} ভেঙে গেল! ধাক্কায় +${bonus} point! Bus/truck-এ কিন্তু point কাটবে!`;
                  }
                  g.points += bonus;
                  g.carBumps += 1;
                  g.bumpCount += 1;
                  g.stumbleUntil = now + 450;
                  t.brokenUntil = now + 1500;
                  t.counted = true;
                  g.breakFx = { x: t.x, lane: t.lane, kind: t.kind, label: `💥 ভেঙে গেল! +${bonus} point`, startedAt: now, until: now + 1400 };
                  logEvent(`${TRAFFIC_LABEL[t.kind]}-তে ধাক্কা দিয়ে ভেঙে ফেলল (+${bonus} point)${g.vehicle === "rickshaw" ? " — রিক্সায় ছিল বলে bonus বেশি" : ""}`);
                  // vanga tukra + dhowa + tara samne chhitke jay
                  const shardColors = t.kind === "car" ? ["#d32f2f", "#37474f", "#bfe6e9", "#ffd93b"] : t.kind === "rickshaw" ? ["#f2b705", "#e4572e", "#7b2d8b", "#6d4c2f"] : ["#2e9e4f", "#37474f", "#bfe6e9", "#ffd93b"];
                  for (let i = 0; i < 30; i++) {
                    g.particles.push({
                      x: t.x + (Math.random() - 0.5) * 70, y: g.y - 30 - Math.random() * 70,
                      vx: (Math.random() - 0.35) * 420, vy: -Math.random() * 320,
                      life: 0.9 + Math.random() * 0.5, color: shardColors[i % shardColors.length] ?? "#ffd93b",
                      size: 4 + Math.random() * 7, shape: i % 5 === 0 ? "star" : "shard",
                    });
                  }
                  for (let i = 0; i < 8; i++) {
                    g.particles.push({
                      x: t.x + (Math.random() - 0.5) * 50, y: g.y - 60 - Math.random() * 40,
                      vx: (Math.random() - 0.5) * 90, vy: -50 - Math.random() * 70,
                      life: 1.1, color: "rgba(120,130,140,0.55)", size: 9 + Math.random() * 8, shape: "smoke",
                    });
                  }
                  // Vangar sound hobe namano asol bonk/slap/punch/boing
                  // (+ ba-dum-tss/human laugh) — mukhe "tus thas" bola
                  // voice ekdom hobe na, lekha bubble-ei point dekhabe.
                  crashSfx();
                  g.speaker = g.vehicle === "van" ? "ভ্যানওয়ালা মামা" : g.vehicle === "rickshaw" ? "রিক্সাওয়ালা" : "গেটের মামা";
                  g.dialogue = `${callName()}! ${TRAFFIC_LABEL[t.kind]} ভাইঙ্গা গেলো, +${bonus} point! গেলো রে গেলো!${lifeNote}`;
                  g.shoutText = g.dialogue;
                  g.shoutUntil = now + 3400;
                } else {
                  // bus/truck/crow: dhakka lagle point kate, point pawa jay na
                  g.badHits += 1;
                  g.stumbleUntil = now + 1100;
                  g.combo = 0;
                  g.points = Math.max(0, g.points - 35);
                  if (t.kind === "crow") { shout("তুমি", `আরে কাক! ${callName()}র মাথায় ঠোকর দিলো! প্রাণীর গায়ে লাগলেই point কাটা, -35 point! lane বদলাও, নাইলে হর্নে তাড়াও!${lifeNote}`); playSfx("bonk", { volume: 1 }); playSfx("evilLaugh", { volume: 0.58, delayMs: 420 }); }
                  else if (g.vehicle !== "none") { shout(g.vehicle === "van" ? "ভ্যানওয়ালা মামা" : "রিক্সাওয়ালা", `লাগলো রে ${callName()}! ${vehName} লগে ধাক্কা, এইডা ভাঙে না, point পাইবা না, -35 point! lane বদলাইয়া সইর‌্যা যাও!${lifeNote}`); playSfx("punch", { volume: 1 }); buzzerSound(); sadSfx(); }
                  else { shout("তুমি", `${vehName} লগে ধাক্কা ${callName()}! এইডায় point নাই, -35 point! lane বদলাইয়া সইর‌্যা যাও!${lifeNote}`); playSfx("punch", { volume: 1 }); buzzerSound(); sadSfx(); }
                  g.breakFx = { x: g.x + 60, lane: g.lane, kind: t.kind, label: t.kind === "crow" ? "🐦 কাকের ঠোকর! -35 point" : `💥 ${TRAFFIC_LABEL[t.kind]}-তে লাগলো! -35 point`, startedAt: now, until: now + 1200 };
                }
                for (let i = 0; i < 16; i++) g.particles.push({ x: g.x, y: g.y - 50, vx: (Math.random() - 0.5) * 320, vy: -Math.random() * 220, life: 0.8, color: "#f2b705", size: 4 });
              }
            }
          }

          // obstacles: goru-chhagol kom, kintu prani-r gaye laglei point
          // kata (owner). Gorto/paniteo vanga/splash animation samne asbe.
          if (!g.onBoat && now > g.hitCooldownUntil) {
            for (const o of g.obstacles) {
              const ox = obstacleX(o, now);
              if (o.lane === g.lane && Math.abs(g.x - ox) < (o.kind === "cow" ? 48 : 38) && g.y > laneGroundY(g.lanePos) - 38) {
                g.badHits += 1;
                g.hitCooldownUntil = now + 1500;
                g.stumbleUntil = now + 1000;
                g.combo = 0;
                const animal = o.kind === "goat" || o.kind === "cow";
                const cut = animal ? 40 : 30;
                g.points = Math.max(0, g.points - cut);
                if (animal) {
                  // Prani: point kata + life counter (10-tay 1.5 life)
                  g.animalHits += 1;
                  logEvent(`${o.kind === "cow" ? "গরু" : "ছাগল"}-এর গায়ে লাগল (-${cut} point)`);
                  if (g.animalHits % 10 === 0) {
                    const left = applyLifeLoss(1.5, "পাখি/কাক/গরু-ছাগলের ১০টা ঠোকর/ধাক্কা");
                    shout(o.kind === "cow" ? "গরু" : "ছাগল", `${o.kind === "cow" ? "হাম্বা আ আ!" : "ম্যা এ এ!"} ${callName()} রে, প্রাণী মিলাইয়া দশটা অইলো, দেড় life শেষ! বাকি ${fmtLives(left)}টা life, সাইড দিয়া যাও!`);
                  } else if (o.kind === "cow") {
                    mooSfx();
                    shout("গরু", `হাম্বা আ আ! ${callName()} রে, গরুর গায়ে লাগলো, point কাটা -${cut}! গরু-ছাগল কমই আসে, তয় সাইড দিয়া যাইতে অইবো!`);
                  } else if (g.animalHits % 2 === 0) {
                    sayClip("animalHit", true);
                  } else {
                    g.speaker = "ছাগল";
                    g.dialogue = "রাস্তা মোর! তুমি লাফ দিয়া যাও, নাইলে point কাটা!";
                    g.shoutText = g.dialogue;
                    g.shoutUntil = now + 3400;
                  }
                  g.breakFx = { x: ox, lane: o.lane, kind: o.kind, label: `${o.kind === "cow" ? "🐄 হাম্বা!" : "🐐 ম্যা এ এ!"} point কাটা -${cut}`, startedAt: now, until: now + 1300 };
                  // dizzy tara ghore, prani bhoye laf dey
                  for (let i = 0; i < 14; i++) {
                    g.particles.push({
                      x: ox + (Math.random() - 0.5) * 80, y: g.y - 60 - Math.random() * 50,
                      vx: (Math.random() - 0.5) * 240, vy: -Math.random() * 200,
                      life: 0.9, color: "#ffd93b", size: 4.5 + Math.random() * 4, shape: "star",
                    });
                  }
                } else {
                  logEvent(o.kind === "pothole" ? "গর্তে চাকা পড়ল (-30 point)" : "পানিতে ছপাং (-30 point)");
                  if (g.badHits % 2 === 1) sayClip("potholeFunny", true);
                  else if (g.vehicle !== "none") shout(g.vehicle === "van" ? "ভ্যানওয়ালা মামা" : "রিক্সাওয়ালা", `লাগলো রে ${callName()}! ${o.kind === "pothole" ? "গর্তে চাকা পড়লো, ঝাঁকি খাইয়া ভাইঙ্গা যাওয়ার জোগাড়" : "পানিতে ছপাং, জামা ভিজলো"}, -30 point!`);
                  else say("তুমি", o.kind === "pothole" ? "উফ! গর্তে চাকা পড়লো, -30 point!" : "পানিতে ছপাং! জামা ভিজলো, -30 point!");
                  g.breakFx = { x: ox, lane: o.lane, kind: o.kind, label: o.kind === "pothole" ? "💥 গর্তে ঝাঁকি! -30 point" : "💦 ছপাং! -30 point", startedAt: now, until: now + 1200 };
                  for (let i = 0; i < 18; i++) {
                    g.particles.push({
                      x: ox + (Math.random() - 0.5) * 60, y: g.y - 10 - Math.random() * 30,
                      vx: (Math.random() - 0.5) * 300, vy: -120 - Math.random() * 200,
                      life: 0.8, color: o.kind === "puddle" ? "#57c4e5" : "#8d6e63",
                      size: 3.5 + Math.random() * 5, shape: "shard",
                    });
                  }
                  crashSfx();
                }
                if (o.kind === "goat") { playSfx("boing", { volume: 0.9, rate: 1.15 }); playSfx("sadTrombone", { volume: 0.48, delayMs: 330 }); }
                else if (o.kind === "cow") mooSfx();
                else playSfx("bonk", { volume: 0.9, rate: 0.85 });
                break;
              }
            }
          }
          // Honey Nut samne thakle hint: energy kom thakle lane dekhiye dao
          if (!g.onBoat && g.energy < 55) {
            const honeyAhead = g.collectibles.find((c) => !c.taken && c.kind === "honey" && c.x - g.x > 120 && c.x - g.x < 1500);
            if (honeyAhead && honeyAhead.lane !== g.lane && !g.objective.includes("Honey Nut ওই")) {
              g.objective = `🍯 Honey Nut ওই ${honeyAhead.lane < g.lane ? "বাম" : "ডান"} lane-এ! ◀ ▶ দিয়ে ওই lane-এ যাও, খেলেই শক্তি আসবে!`;
            }
          }
          // collectibles: Honey Nut khele energy + point, cha-teo ektu sokti
          for (const c of g.collectibles) {
            if (!c.taken && c.lane === g.lane && Math.abs(g.x - c.x) < 46 && Math.abs((g.y - 46) - c.y) < 62) {
              c.taken = true;
              g.collects += 1;
              g.combo += 1;
              if (c.kind === "honey") {
                g.honeyCount += 1;
                g.energy = Math.min(100, g.energy + 48);
                g.points += 60 + Math.min(40, g.combo * 5);
                g.objective = `🍯 Honey Nut খেলে! Energy এখন ${Math.round(g.energy)}% — শক্তি ফিরে আসলো, +60 point!`;
                logEvent(`Honey Nut খেল (energy ${Math.round(g.energy)}%, মোট ${g.honeyCount}টা)`);
                honeySfx();
                sayClip("honeyNutEat", true);
                for (let i = 0; i < 26; i++) {
                  g.particles.push({
                    x: c.x + (Math.random() - 0.5) * 70, y: c.y + (Math.random() - 0.5) * 40,
                    vx: (Math.random() - 0.5) * 220, vy: -80 - Math.random() * 180,
                    life: 1.0, color: ["#f2b705", "#ff8f00", "#ffe082", "#8d5524"][i % 4] ?? "#f2b705",
                    size: 4 + Math.random() * 5, shape: i % 3 === 0 ? "star" : "dot",
                  });
                }
                continue;
              }
              if (c.kind === "cha") g.energy = Math.min(100, g.energy + 8);
              g.points += (c.kind === "coin" ? 30 : 50) + Math.min(40, g.combo * 5);
              if (g.combo > 0 && g.combo % 5 === 0) say("তুমি", `Combo x${g.combo}! ${callName()} এমনে চললে লাহারহাটে রাজা!`, true);
              playSfx("correctAnswer", { volume: 0.46, rate: 1.25 + Math.min(0.35, g.combo * 0.03) });
              for (let i = 0; i < 8; i++) {
                g.particles.push({ x: c.x, y: c.y, vx: (Math.random() - 0.5) * 160, vy: -Math.random() * 140, life: 0.6, color: "#f2b705", size: 3.5 });
              }
            }
          }
        }
        // particles always update
        for (const p of g.particles) {
          p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt; p.life -= dt;
        }
        g.particles = g.particles.filter((p) => p.life > 0);
      }

      if (configRef.current.view === "3d") {
        const c3 = canvas3dRef.current;
        if (c3) {
          try {
            if (!premium3dRef.current || premium3dRef.current.canvas !== c3) {
              premium3dRef.current?.engine.dispose();
              premium3dRef.current = { canvas: c3, engine: new Premium3D(c3, becEmblem) };
            }
            const ch3 = CHARACTERS.find((c) => c.id === configRef.current.charId) ?? CHARACTERS[0];
            premium3dRef.current.engine.render(g, {
              mode: configRef.current.mode, charId: configRef.current.charId,
              name: configRef.current.name, rain: configRef.current.rain,
              shirt: configRef.current.shirt ?? ch3?.shirt ?? "#0e7c86", skin: ch3?.skin ?? "#c68642",
              rickshawColor: configRef.current.rickshawColor,
              ledColor: configRef.current.ledColor,
            }, now);
          } catch {
            // WebGL na cholle purono back view-te fire jao, game thambe na
            premium3dRef.current = null;
            setView("back");
          }
        }
      } else if (ctx) {
        draw(ctx, g, configRef.current, now);
      }

      const stopName = STOPS[g.stopIdx]?.name ?? "";
      const nextStopName = g.entered && !g.exitedCampus ? "একই main gate" : STOPS[g.stopIdx + 1]?.name ?? "লাহারহাট ফেরিঘাট";
      const breakLabel = g.breakFx && now < g.breakFx.until ? g.breakFx.label : "";
      const key = [g.taka, Math.floor(g.time), g.points, stopName, nextStopName, g.objective, g.dialogue, g.stamps.length, g.finalScore, g.combo, g.lives, g.carHits, g.animalHits, Math.floor(g.x / 120), g.entered && !g.exitedCampus, Math.round(g.energy), g.honeyCount, breakLabel, Math.round(g.boostFactor * 10), g.collects, g.carBumps, g.nearMissCount, g.finished].join("|");
      if (key !== hudKeyRef.current) {
        hudKeyRef.current = key;
        const inc = g.traffic.filter((t) => t.kind !== "crow" && t.x - g.x > 80 && t.x - g.x < 1700 && !inCampusZone(g.x)).sort((a, b) => a.x - b.x)[0];
        const incoming = inc ? `${inc.kind === "bus" ? "🚌" : inc.kind === "truck" ? "🚚" : inc.kind === "car" ? "🚗" : inc.kind === "rickshaw" ? "🛺" : "🛵"} সামনে ${TRAFFIC_LABEL[inc.kind]} — ${inc.lane === g.lane ? "⚠️ তোমার lane-এই! lane বদলাও" : inc.lane < g.lane ? "বাম lane-এ আসতেছে" : "ডান lane-এ আসতেছে"}` : "";
        setHud({ incoming, taka: g.taka, time: g.time, points: g.points, stop: stopName, nextStop: nextStopName, objective: g.objective, dialogue: g.dialogue, speaker: g.speaker, stamps: g.stamps.length, finalScore: g.finalScore, combo: g.combo, lives: g.lives, carHits: g.carHits, animalHits: g.animalHits, progress: Math.max(0, Math.min(1, g.x / FINISH_X)), inCampus: g.entered && !g.exitedCampus, energy: Math.round(g.energy), honeyCount: g.honeyCount, breakLabel, boostFactor: Math.round(g.boostFactor * 10) / 10, collects: g.collects, carBumps: g.carBumps, nearMiss: g.nearMissCount, finished: g.finished });
      }
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
      gameRef.current.boostHeld = false;
    };
  }, [screen, jump, pressDown, actionBtn, enterCollege, say, shout, callName, playSfx, positiveSfx, levelUpSound, buzzerSound, sadSfx, setModal, sayClip, logEvent, applyLifeLoss, playCommentVoice, changeLane, cycleView, bell, carHorn, crashSfx, honeySfx, mooSfx, cawSfx, setBoost]);

  const togglePause = () => {
    setPaused((p) => { pausedRef.current = !p; return !p; });
  };
  const toggleMute = () => {
    setMuted((m) => {
      mutedRef.current = !m;
      if (!m) {
        stopAllSfx();
        clipRef.current?.pause();
        if ("speechSynthesis" in window) window.speechSynthesis.cancel();
        speakingRef.current = false;
        speakTokenRef.current++;
        duckSfx(false);
        setCommentVoicePlaying(false);
      } else if (gameRef.current.onBoat) {
        window.setTimeout(() => startTrawlerEngine(), 60);
      }
      return !m;
    });
  };

  // Canvas-e swipe koreo lane bodlano jay, upore swipe = chhoto laaf.
  const swipeRef = useRef<{ x: number; y: number } | null>(null);
  const canvasSwipe = {
    onPointerDown: (e: React.PointerEvent) => { swipeRef.current = { x: e.clientX, y: e.clientY }; },
    onPointerUp: (e: React.PointerEvent) => {
      const s = swipeRef.current;
      swipeRef.current = null;
      if (!s) return;
      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) changeLane(dx < 0 ? -1 : 1);
      else if (dy < -36) jump();
      else if (dy > 36) pressDown();
    },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  };

  if (screen === "game") {
    return (
      <div className="premium-shell flex h-dvh flex-col text-white">
        <SafeAreaTopScrim backgroundColor="#071a24" />
        <div className="flex flex-wrap items-center gap-1.5 px-3 pt-2 text-xs font-semibold sm:gap-2 sm:text-sm">
          <span className="premium-chip rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1">৳ {hud.taka} টাকা</span>
          <span className="premium-chip rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1">⏱ {fmtTime(hud.time)}</span>
          <span className="premium-chip rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1">⭐ {hud.points} point</span>
          <span className="rounded-full bg-[#0e7c86] px-3 py-1 text-white shadow-sm">📍 {hud.stop} → এরপর {hud.nextStop}</span>
          <span className="premium-chip rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1">{DIFFICULTY_LABEL[difficulty]} format</span>
          <span className="premium-chip rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1">🎓 stamp {hud.stamps}/2</span>
          <span className={`rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1 shadow-sm ${hud.lives <= 2 ? "bg-[#e4572e] text-white" : "bg-[#ffe3d6] text-[#7a2d12]"}`} aria-label={`Life line বাকি ${fmtLives(hud.lives)}টা, মোট ১০টা`}>
            <span aria-hidden className="text-[10px] tracking-tighter">{"❤️".repeat(Math.max(0, Math.floor(hud.lives)))}{hud.lives % 1 >= 0.5 ? "💔" : ""}{"🖤".repeat(Math.max(0, 10 - Math.ceil(hud.lives)))}</span> life {fmtLives(hud.lives)}/10
          </span>
          <span className="premium-chip rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1" aria-label={`গাড়ির ধাক্কা ${hud.carHits % 3}টা, ৩টায় ১টা life শেষ`}>🚗 ধাক্কা {hud.carHits % 3}/3</span>
          <span className="premium-chip rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1" aria-label={`পাখি কাক গরু ছাগল ${hud.animalHits % 10}টা, ১০টায় দেড় life শেষ`}>🐦🐄 {hud.animalHits % 10}/10</span>
          <span
            className={`flex items-center gap-1.5 rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1 shadow-sm ${hud.energy < 25 ? "animate-pulse bg-[#b3261e] text-white" : hud.energy < 50 ? "bg-[#fff3d6] text-[#6b4e00]" : "bg-[#e3f6e8] text-[#14632e]"}`}
            aria-label={`Energy ${hud.energy} percent, Honey Nut খেয়েছ ${hud.honeyCount}টা। Energy কমলে Honey Nut খোঁজো`}
          >
            🍯⚡ {hud.energy}%
            <span aria-hidden className="h-2 w-12 overflow-hidden rounded-full bg-black/25 sm:w-16">
              <span className={`block h-full rounded-full ${hud.energy < 25 ? "bg-[#ffd93b]" : "bg-[#f2b705]"}`} style={{ width: `${hud.energy}%` }} />
            </span>
            <span className="hidden sm:inline">Honey Nut ×{hud.honeyCount}</span>
          </span>
          {hud.combo >= 2 && <span className="rounded-full bg-[#f2b705] px-3 py-1 text-[#4a3500] shadow-sm">🔥 combo x{hud.combo}</span>}
          {hud.boostFactor > 1.15 && <span className="animate-pulse rounded-full bg-[#e4572e] px-3 py-1 font-bold text-white shadow-sm" aria-live="polite">🚀 জোরে টান ×{hud.boostFactor.toFixed(1)}</span>}
          <span className={`rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1 shadow-sm ${dailyClaimed ? "bg-[#2e7d32] text-white" : "bg-[#7b2d8b] text-white"}`} aria-label={dailyClaimed ? `আজকের daily challenge শেষ, ${daily.reward} coin পেয়েছ` : `আজকের daily challenge: ${daily.title}, ${daily.desc} পুরস্কার ${daily.reward} coin`}>
            {dailyClaimed ? `✅ Daily শেষ! +${daily.reward} 🪙` : daily.metric === "fastFinish" ? `🎯 Daily: ${daily.title} · ⏱ ${fmtTime(hud.time)}/${fmtTime(daily.target)} · +${daily.reward} 🪙` : `🎯 Daily: ${daily.title} · ${Math.min(dailyState.current, daily.target)}/${daily.target} · +${daily.reward} 🪙`}
          </span>
          <span className="premium-chip rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1" aria-label={`তোমার coin ${wallet.coins}টা, shop-এ খরচ করা যাবে`}>🪙 {wallet.coins} coin</span>
          <span className="premium-chip hidden rounded-full px-3 py-1 sm:inline" aria-label="Progress নিজে নিজে save হচ্ছে, মাঝপথে বের হলেও এখান থেকে আবার শুরু হবে">💾 auto-save চালু</span>
          <span className="ml-auto flex gap-2">
            <button type="button" aria-label={`View বদলাও, এখন ${VIEW_LABEL[view]}`} onClick={cycleView} className="premium-view-btn rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1 font-bold text-[#2a1c00]">{VIEW_LABEL[view]}</button>
            <button type="button" aria-label={rain ? "বৃষ্টি বন্ধ করো" : "বৃষ্টি চালু করো, ভেজা রাস্তায় reflection দেখবে"} aria-pressed={rain} onClick={() => setRain((r) => !r)} className={`rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1 ${rain ? "bg-[#1d4e79] text-white ring-1 ring-sky-300/70" : "premium-chip"}`}>🌧 বৃষ্টি</button>
            <button type="button" aria-label={muted ? "শব্দ চালু করো" : "শব্দ বন্ধ করো"} onClick={toggleMute} className="premium-chip rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1">{muted ? "🔇" : "🔊"}</button>
            <button type="button" aria-label={paused ? "খেলা চালু করো" : "খেলা থামাও"} onClick={togglePause} className="premium-chip rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1">{paused ? "▶ চালু" : "⏸ থামাও"}</button>
            <button type="button" aria-label="Progress save করে Home-এ যাও, পরে ওই জায়গা থেকে আবার শুরু হবে" onClick={() => { saveProgressNow(); stopCommentVoice(); setModal(null); setScreen("home"); }} className="premium-chip rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1">💾🏠 Home</button>
          </span>
        </div>
        <p className="line-clamp-2 px-3 pt-1 text-xs font-semibold text-amber-100/90 sm:text-sm">🎯 {hud.objective}</p>
        {hud.incoming && <p className="mx-3 mt-1 rounded-full bg-[#b3261e]/90 px-3 py-1 text-center text-sm font-extrabold text-white sm:text-base" aria-live="polite">{hud.incoming}</p>}
        {dailyToast && (
          <p aria-live="polite" className="font-display mx-3 mt-1 rounded-2xl bg-[linear-gradient(115deg,#ffe9a8,#f2b705_55%,#f2762e)] px-4 py-2 text-center text-sm font-extrabold text-[#2a1c00] shadow-lg sm:text-base">
            {dailyToast}
          </p>
        )}

        <div className="relative mx-auto flex min-h-0 w-full max-w-5xl flex-1 items-center justify-center px-2 py-1">
          <div
            {...canvasSwipe}
            className="premium-stage relative max-h-full w-full touch-none overflow-hidden rounded-[1.6rem]"
            style={{ aspectRatio: `${W}/${H}`, maxWidth: "min(100%, calc((100dvh - 238px) * 1.6))" }}
          >
            <canvas
              ref={canvas3dRef}
              aria-label="Route to Barishal Engineering College 3D Premium game screen, swipe করে lane বদলাও"
              className={`absolute inset-0 h-full w-full ${view === "3d" ? "" : "invisible"}`}
            />
            <canvas
              ref={canvasRef}
              width={W}
              height={H}
              aria-label="Route to Barishal Engineering College game screen, swipe করে lane বদলাও"
              className={`absolute inset-0 h-full w-full ${view === "3d" ? "invisible" : ""}`}
            />
            <div aria-hidden className="premium-vignette pointer-events-none absolute inset-0" />
            {hud.breakLabel && (
              <p aria-live="polite" className="break-pop font-display pointer-events-none absolute top-[16%] left-1/2 z-10 -translate-x-1/2 rounded-full bg-[#b3261e]/92 px-5 py-2 text-center text-lg font-extrabold whitespace-nowrap text-white shadow-2xl ring-2 ring-[#ffd93b] sm:text-2xl">
                {hud.breakLabel}
              </p>
            )}
            {hud.energy < 25 && !modal && (
              <p className="font-display pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 animate-bounce rounded-full bg-black/65 px-4 py-1.5 text-sm font-bold whitespace-nowrap text-amber-200 ring-1 ring-amber-300/70 sm:text-base">
                😩 Tired! ওই Honey Nut কই রে? 🍯
              </p>
            )}
            {view === "3d" && (
              <>
                <div className="pointer-events-none absolute inset-x-3 top-2.5 flex items-center gap-2" aria-hidden>
                  <span className="text-sm drop-shadow">🛺</span>
                  <div className="relative h-2.5 flex-1 overflow-visible rounded-full bg-black/45 ring-1 ring-white/35">
                    <div className="h-full rounded-full bg-gradient-to-r from-[#0e7c86] via-[#f2b705] to-[#e4572e]" style={{ width: `${Math.round(hud.progress * 100)}%` }} />
                    {STOPS.map((s) => (
                      <span
                        key={s.name}
                        title={s.name}
                        aria-hidden
                        className={`absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-1 ring-black/40 ${s.x / FINISH_X <= hud.progress ? "bg-[#ffd93b]" : "bg-white/85"}`}
                        style={{ left: `${Math.min(100, (s.x / FINISH_X) * 100)}%` }}
                      />
                    ))}
                  </div>
                  <span className="text-sm drop-shadow">🏁</span>
                </div>
                {hud.inCampus && (
                  <p className="font-display pointer-events-none absolute top-9 left-3 rounded-full bg-black/55 px-3 py-1 text-xs font-bold text-amber-200 ring-1 ring-amber-300/60">
                    🏫 Campus wide view — পুরো campus একসঙ্গে!
                  </p>
                )}
              </>
            )}
          </div>
          {paused && (
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="font-display rounded-2xl bg-black/60 px-6 py-3 text-2xl font-bold text-white">⏸ বিরতি — চা খেয়ে নাও</p>
            </div>
          )}
          {modal && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/35 p-3">
              <div className={`glass-card max-h-full w-full overflow-y-auto rounded-[2rem] p-4 text-[var(--text)] sm:p-5 ${modal === "campusView" ? "max-w-3xl" : "max-w-md"}`}>
                {modal === "fare1" && (
                  <>
                    <h2 className="font-display text-2xl font-bold">নথুল্লাবাদ → লঞ্চঘাট</h2>
                    <p className="mt-1 text-[var(--dim)]">কোন গাড়িতে যাবে? ভ্যান ধীরে কিন্তু সস্তা, রিক্সা জোরে কিন্তু দাম বেশি।</p>
                    <p className="mt-3 rounded-2xl bg-[#ffe3d6] p-3 font-semibold text-[#7a2d12]">
                      ❤️ মোট ১০টা life line — এই ১০টা life দিয়েই game শেষ করতে হবে! 🚗 গাড়ি/রিক্সা/অটোতে ধাক্কা দিলেই point, ওইটা ভেঙে যাবে 💥 — কিন্তু বাস/ট্রাকে লাগলে point কাটবে! 🐄 গরু-ছাগল-কাকের গায়ে লাগলেও point কাটা। 🍯 হাঁটতে হাঁটতে আর রিক্সায় উঠে tired হয়ে যাবে — রাস্তায় Honey Nut খুঁজে খেলেই শক্তি আসবে!
                    </p>
                    {!rickshawChosen ? (
                      <div className="mt-4 grid gap-3">
                        <button type="button" onClick={() => payFare1("van", 30)} className="rounded-2xl bg-[#0e7c86] px-4 py-3 text-left font-bold text-white">
                          🛺 ভ্যান — ৩০ টাকা <span className="block text-sm font-medium opacity-85">একসঙ্গে অনেকে উঠবে, হাওয়া খেতে খেতে যাবে</span>
                        </button>
                        <button type="button" onClick={() => { setRickshawChosen(true); sayClip("cgFare", true); }} className="rounded-2xl bg-[#e4572e] px-4 py-3 text-left font-bold text-white">
                          🚲 রিক্সা — ৬০ টাকা <span className="block text-sm font-medium opacity-85">রকেট গতি, কিন্তু ভাড়া শুনলেই মাথা ঘুরবে</span>
                        </button>
                      </div>
                    ) : (
                      <div className="mt-4 grid gap-3">
                        <p className="rounded-2xl bg-[#fff3d6] p-3 font-medium text-[#6b4e00]">
                          {haggle === 0 && "রিক্সাওয়ালা: “মামা, সিজি কত? সিজি বেশি অইলে ভাড়া কম, সিজি কম অইলে ভাড়া ডাবল! লঞ্চঘাট ৬০ টাহা!”"}
                          {haggle === 1 && "তুমি: “মামা, ৪০ টাহায় যান না?” — রিক্সাওয়ালা: “৫৫ দ্যাও!”"}
                          {haggle === 2 && "তুমি: “৪৫ টাহা ফাইনাল!” — রিক্সাওয়ালা: “না না, অইবো না!”"}
                          {haggle >= 3 && "উরুম ধুরুম ধুলা উড়ল! রিক্সাওয়ালা হাঁপিয়ে বলল: “ঠিক আছে ভাই, ৫০ টাহাতেই রাজি!”"}
                        </p>
                        {haggle < 3 ? (
                          <>
                            <button type="button" onClick={doHaggle} className="rounded-2xl bg-[#f2b705] px-4 py-3 font-bold text-[#4a3500]">🗣 দরকষাকষি করো ({haggle}/৩)</button>
                            <button type="button" onClick={() => payFare1("rickshaw", 60)} className="rounded-2xl bg-[#e4572e] px-4 py-3 font-bold text-white">৬০ টাকাই দিয়ে দাও</button>
                            <button type="button" onClick={() => { setRickshawChosen(false); setHaggle(0); }} className="rounded-2xl border-2 border-[var(--border)] px-4 py-3 font-bold">না, ভ্যানেই যাব (৩০ টাকা)</button>
                          </>
                        ) : (
                          <button type="button" onClick={() => payFare1("rickshaw", 50)} className="rounded-2xl bg-[#e4572e] px-4 py-3 font-bold text-white">🤝 ৫০ টাকায় রাজি — রিক্সায় ওঠো!</button>
                        )}
                      </div>
                    )}
                  </>
                )}
                {modal === "trawler" && (
                  <>
                    <h2 className="font-display text-2xl font-bold">⛵ লঞ্চঘাট — নদী পার</h2>
                    <p className="mt-1 text-[var(--dim)]">মাঝি ভাই ট্রলার নিয়ে ready। নদী পার হতে ভাড়া মাত্র ৫ টাকা।</p>
                    <button type="button" onClick={payTrawler} className="mt-4 w-full rounded-2xl bg-[#0e7c86] px-4 py-3 font-bold text-white">৫ টাকা দিয়ে ট্রলারে ওঠো</button>
                  </>
                )}
                {modal === "fare2" && (
                  <>
                    <h2 className="font-display text-2xl font-bold">চরকাউয়া → Engineering College</h2>
                    <p className="mt-1 text-[var(--dim)]">
                      {playerType === "cr"
                        ? `তুমি CR — বিনা পয়সায় খাটা কামলা 😂 তবু ভাড়ায় ছাড় নেই, student ভাড়াই ${fare2Amount} টাকা!`
                        : playerType === "student"
                        ? mode === "day" ? "তুমি BEC student, দিনের বেলা student ভাড়া মাত্র ২০ টাকা!" : "রাত হয়ে গেছে, student ভাড়া এখন ৩০ টাকা।"
                        : "Guest ভাড়া ৩০ টাকা। College-এর গেট পর্যন্ত যাবে।"}
                    </p>
                    <p className="mt-3 rounded-2xl bg-[#fff3d6] p-3 font-medium text-[#6b4e00]">
                      🛺 ভ্যানে আগেই ৪ জন ছাত্রছাত্রী বসে আছে — “{callName()} রে, ওডো ওডো, জায়গা আছে!” পাশে রিক্সাও দাঁড়িয়ে — “মামা, সিজি কত? সিজি বেশি হলে ভাড়া কম!” ভ্যান, না রিক্সা?
                    </p>
                    {!fare2Gejnam ? (
                      <div className="mt-4 grid gap-3">
                        <button type="button" onClick={() => payFare2(false)} className="rounded-2xl bg-[#0e7c86] px-4 py-3 font-bold text-white">
                          🤝 শান্তিতে ভাড়া দিয়ে সবার সঙ্গে ওঠো — {fare2Amount} টাকা <span className="block text-sm font-medium opacity-85">সবাই খুশি, +30 point</span>
                        </button>
                        <button type="button" onClick={doFare2Gejnam} className="rounded-2xl bg-[#f2b705] px-4 py-3 font-bold text-[#4a3500]">
                          🗣 ভ্যানের ভাড়া নিয়ে গ্যাঞ্জাম করো <span className="block text-sm font-medium opacity-80">উরুম ধুরুম হতে পারে, ৫ টাকা কমতেও পারে!</span>
                        </button>
                        <button type="button" onClick={payFare2Rickshaw} className="rounded-2xl bg-[#e4572e] px-4 py-3 font-bold text-white">
                          🚲 রিক্সায় ওঠো — ৫০ টাকা <span className="block text-sm font-medium opacity-85">জোরে যাবে, রিক্সাওয়ালা CG জিজ্ঞেস করবেই! 😂</span>
                        </button>
                      </div>
                    ) : (
                      <div className="mt-4 grid gap-3">
                        <p className="rounded-2xl bg-[#ffe3d6] p-3 font-medium text-[#7a2d12]">
                          উরুম ধুরুম ধুলা উড়ল! ভ্যানওয়ালা হাঁপিয়ে বলল: “অইছে {callName()}, ৫ টাহা কম, এহন বেবাকে ওডো!”
                        </p>
                        <button type="button" onClick={() => payFare2(true)} className="rounded-2xl bg-[#e4572e] px-4 py-3 font-bold text-white">
                          🛺 {Math.max(5, fare2Amount - 5)} টাকায় সবার সঙ্গে ভ্যানে ওঠো!
                        </button>
                      </div>
                    )}
                  </>
                )}
                {modal === "gate" && (
                  <>
                    <h2 className="font-display text-2xl font-bold">🎓 College-এর গেট</h2>
                    {playerType !== "guest" ? (
                      <>
                        <p className="mt-1 text-[var(--dim)]">{playerType === "cr" ? `তুমি CR — বিনা পয়সায় খাটা কামলা 😂 Batch ${batch}, ${dept} department। গেটের মামা বলল, CR-রে আটকানো যায় না!` : `তুমি BEC-এর student — Batch ${batch}, ${dept} department। গেটের মামা হাসিমুখে ঢুকতে দিল!`}</p>
                        <button type="button" onClick={enterCollege} className="mt-4 w-full rounded-2xl bg-[#0e7c86] px-4 py-3 font-bold text-white">College-এ ঢুকো</button>
                      </>
                    ) : (
                      <>
                        <p className="mt-1 text-[var(--dim)]">তুমি guest, একা একা College-এ ঢোকা যাবে না। ভেতরের কোনো বন্ধুকে call করে ডাকো, সে এসে নিয়ে যাবে।</p>
                        <button type="button" onClick={callFriend} className="mt-4 w-full rounded-2xl bg-[#e4572e] px-4 py-3 font-bold text-white">📞 BEC বন্ধুকে call করো</button>
                      </>
                    )}
                  </>
                )}
                {modal === "calling" && (
                  <div className="text-center">
                    <p className="text-5xl">📞</p>
                    <h2 className="font-display mt-2 text-2xl font-bold">বন্ধুকে call চলছে…</h2>
                    <p className="mt-1 text-[var(--dim)]">“হ্যালো বন্ধু! মুই {callName()}, গেটে দাঁড়াইয়া আছি, একটু আইয়া লইয়া যা!”</p>
                  </div>
                )}
                {modal === "campusView" && (
                  <>
                    <div className="flex items-center gap-3">
                      <img src={becEmblem} alt="Barishal Engineering College (BEC) logo" className="h-14 w-14 shrink-0 rounded-full bg-white object-contain p-1 ring-2 ring-[#7a1220]/30" />
                      <h2 className="font-display text-2xl font-bold">🎓 Campus-এ ঢুকলে, {callName()}!</h2>
                    </div>
                    <div className="mt-3 rounded-2xl bg-white px-3 py-2 shadow-sm ring-1 ring-black/10">
                      <img src={becLogo} alt="বরিশাল ইঞ্জিনিয়ারিং কলেজ — Barishal Engineering College logo" className="mx-auto w-full max-w-md object-contain" />
                    </div>
                    <p className="mt-1 text-[var(--dim)]">Civil department-এর AutoCAD plan style-এ 😂 পুরো campus-এর view — gate দিয়ে ঢুকেছ, ঘুরে আবার এই একই gate দিয়েই বের হবে, তারপর আগের route।</p>
                    <svg viewBox="0 0 360 238" role="img" aria-label="Barishal Engineering College campus plan view" className="mt-3 w-full rounded-2xl">
                      <rect x="0" y="0" width="360" height="238" fill="#0b2a4a" />
                      {Array.from({ length: 17 }, (_, i) => (
                        <line key={`v${i}`} x1={i * 22.5} y1="0" x2={i * 22.5} y2="238" stroke="#1d4e79" strokeWidth="0.7" />
                      ))}
                      {Array.from({ length: 11 }, (_, i) => (
                        <line key={`h${i}`} x1="0" y1={i * 23.8} x2="360" y2={i * 23.8} stroke="#1d4e79" strokeWidth="0.7" />
                      ))}
                      <rect x="12" y="12" width="336" height="214" fill="none" stroke="#7fd4e8" strokeWidth="2" strokeDasharray="7 4" />
                      <rect x="118" y="26" width="150" height="42" fill="#123f68" stroke="#aee6f5" strokeWidth="1.8" />
                      <text x="193" y="45" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">Academic Building</text>
                      <text x="193" y="60" textAnchor="middle" fill="#aee6f5" fontSize="9">EEE · CE · Library</text>
                      <rect x="30" y="84" width="86" height="40" fill="#0e5a63" stroke="#7fd4e8" strokeWidth="1.8" />
                      <text x="73" y="102" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">⚡ EEE Dept</text>
                      <text x="73" y="116" textAnchor="middle" fill="#c9f2f7" fontSize="9">stamp নাও</text>
                      <rect x="132" y="84" width="86" height="40" fill="#7a3418" stroke="#ffb59a" strokeWidth="1.8" />
                      <text x="175" y="102" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">🏗 CE Dept</text>
                      <text x="175" y="116" textAnchor="middle" fill="#ffd9c9" fontSize="9">AutoCAD plan · stamp</text>
                      <rect x="234" y="84" width="96" height="40" fill="#4a2560" stroke="#d9b3f0" strokeWidth="1.8" />
                      <text x="282" y="102" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">📚 Library</text>
                      <text x="282" y="116" textAnchor="middle" fill="#ecd9fa" fontSize="9">☕ Canteen পাশে</text>
                      <ellipse cx="76" cy="168" rx="52" ry="26" fill="#146b8a" stroke="#7fd4e8" strokeWidth="1.8" />
                      <text x="76" y="172" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">🌊 পুকুর</text>
                      <rect x="146" y="142" width="104" height="52" fill="#14532d" stroke="#8fe3ae" strokeWidth="1.8" />
                      <text x="198" y="165" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">⚽ খেলার মাঠ</text>
                      <text x="198" y="180" textAnchor="middle" fill="#c9f2d7" fontSize="9">📣 হর্ন = kick!</text>
                      <rect x="266" y="142" width="64" height="52" fill="#123f68" stroke="#aee6f5" strokeWidth="1.8" />
                      <text x="298" y="165" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">🏠 Hall</text>
                      <text x="298" y="180" textAnchor="middle" fill="#aee6f5" fontSize="9">ছাত্রাবাস</text>
                      <g stroke="#ffffff" strokeWidth="3">
                        <line x1="292" y1="52" x2="292" y2="26" />
                        <line x1="304" y1="52" x2="304" y2="20" />
                        <line x1="316" y1="52" x2="316" y2="26" />
                      </g>
                      <text x="304" y="66" textAnchor="middle" fill="#ffffff" fontSize="9">শহীদ মিনার</text>
                      <path d="M52 226 L52 196 Q52 182 76 180 L150 176 Q250 172 292 168" fill="none" stroke="#ffd93b" strokeWidth="3" strokeDasharray="6 5" />
                      <path d="M292 176 Q200 206 96 208 L58 216" fill="none" stroke="#ff9d5c" strokeWidth="3" strokeDasharray="6 5" />
                      <rect x="34" y="214" width="38" height="14" fill="#f2b705" stroke="#ffffff" strokeWidth="1.5" />
                      <text x="53" y="224" textAnchor="middle" fill="#4a3500" fontSize="9" fontWeight="800">MAIN GATE</text>
                      <text x="120" y="222" fill="#ffd93b" fontSize="10" fontWeight="700">ঢোকা → ঘোরা → একই gate দিয়ে বের হওয়া → আগের route</text>
                    </svg>
                    <ul className="mt-3 grid gap-1.5 text-sm font-medium sm:grid-cols-2">
                      <li>⚡ EEE + 🏗 CE — দুই stamp নাও</li>
                      <li>👨‍🏫 Teacher Special — কাছে গিয়ে 📣 হর্ন</li>
                      <li>☕ Canteen-এর চা — সবার আড্ডা</li>
                      <li>⚽ মাঠে বল — 📣 হর্নে kick, +40</li>
                      <li>🚲 ভেতরে bus/গাড়ি নেই — cycle আর সব জায়গায় ছাত্রছাত্রী: pathway, canteen, library, মাঠ, hall-এর সামনে</li>
                      <li>🏛 Video mapping: Multipurpose, Naval Architecture &amp; Marine, Girls Hall, Boys Hall, guardhouse, fence</li>
                      <li>📋 সবাই CT, quiz আর semester exam নিয়ে কথা বলবে</li>
                      <li>✊ মাঝরাস্তায় আন্দোলন — পালাতে গিয়ে মার খেলে ১টা life শেষ!</li>
                    </ul>
                    <button type="button" onClick={closeCampusView} className="font-display mt-4 w-full rounded-2xl bg-[#0e7c86] px-4 py-3 text-xl font-bold text-white">
                      🚶 Campus ঘুরতে চলো, {callName()}!
                    </button>
                  </>
                )}
                {modal === "andolon" && (
                  <>
                    <h2 className="font-display text-2xl font-bold">✊ আন্দোলন! ছাত্ররা আটকে ধরেছে!</h2>
                    <p className="mt-1 text-[var(--dim)]">
                      {callName()}, campus-এর রাস্তা বন্ধ! ব্যানার-প্ল্যাকার্ড নিয়ে ছাত্ররা স্লোগান দিচ্ছে — “সিটি ক্যানসেল! ভাড়া কমাও! চা ফ্রি চাই!” নেতা তোমার হাত ধরে বলল, দাবি না শুনে যাওয়া যাবে না!
                    </p>
                    <p className="mt-2 rounded-2xl bg-[#ffe3d6] p-3 font-semibold text-[#7a2d12]">
                      ⚠️ সাবধান! Campus-এর ভেতরে মার খেলে life line শেষ হবে — পালাতে গিয়ে ধরা পড়লেই ১টা life শেষ! এখন বাকি life {fmtLives(hud.lives)}/10।
                    </p>
                    <div className="mt-4 grid gap-3">
                      <button type="button" onClick={() => resolveAndolon("join")} className="rounded-2xl bg-[#e4572e] px-4 py-3 text-left font-bold text-white">
                        ✊ স্লোগানে যোগ দাও <span className="block text-sm font-medium opacity-85">“আমাদের দাবি মানতে হবে!” ছাত্ররা খুশি হয়ে রাস্তা ছাড়বে, +40 point, life-ও বাঁচবে</span>
                      </button>
                      <button type="button" onClick={() => resolveAndolon("cha")} className="rounded-2xl bg-[#0e7c86] px-4 py-3 text-left font-bold text-white">
                        ☕ সবাইকে চা খাইয়ে ম্যানেজ করো — ২০ টাকা <span className="block text-sm font-medium opacity-85">চায়ের কাপে আন্দোলন ঠান্ডা, +20 point</span>
                      </button>
                      <button type="button" onClick={() => resolveAndolon("palao")} className="rounded-2xl bg-[#f2b705] px-4 py-3 text-left font-bold text-[#4a3500]">
                        🏃 লাফ দিয়ে পালাও <span className="block text-sm font-medium opacity-80">পোলাপান ধরে মারবে — campus-এর ভেতরে মার খেলেই ১টা life শেষ! point-ও নেই!</span>
                      </button>
                    </div>
                  </>
                )}
                {modal === "exitGate" && (
                  <>
                    <h2 className="font-display text-2xl font-bold">🚪 একই main gate দিয়ে বের হচ্ছ</h2>
                    <p className="mt-1 text-[var(--dim)]">
                      {callName()}, দুই stamp-ই পেয়েছ! এখন লাহারহাট যাবে কীভাবে — হেঁটে, ভ্যানে, না রিক্সায়? Route: রায়পুরা → চরপত্তনিয়া → মোল্লারহাওলা → সাহেবেরহাট → টুঙ্গিবাড়িয়া → লাহারহাট বাজার → ফেরিঘাট। বের হলেই গাড়ি আসবে, গাড়িতে ধাক্কা দিলেই +50 point — কিন্তু গাড়ি/বাস/ট্রাকে মোট ৩টা ধাক্কা খেলেই ১টা life শেষ (বাকি life {fmtLives(hud.lives)}/10)!
                    </p>
                    <div className="mt-4 grid gap-3">
                      <button type="button" onClick={() => exitCollege("walk")} className="rounded-2xl bg-[#2e7d32] px-4 py-3 text-left font-bold text-white">
                        🚶 হেঁটে যাও — ভাড়া ফ্রি! <span className="block text-sm font-medium opacity-85">ধীরে যাবে, কিন্তু +40 point আর পকেটের টাকা বাঁচবে</span>
                      </button>
                      <button type="button" onClick={() => exitCollege("vanSaheberhat")} className="rounded-2xl bg-[#0e7c86] px-4 py-3 text-left font-bold text-white">
                        🛺 ভ্যানে সাহেবেরহাট — ১০ টাকা <span className="block text-sm font-medium opacity-85">সাহেবেরহাটে নেমে আবার হাঁটা/ভ্যান/রিক্সা বাছতে পারবে</span>
                      </button>
                      <button type="button" onClick={() => exitCollege("vanLaharhat")} className="rounded-2xl bg-[#0a5d64] px-4 py-3 text-left font-bold text-white">
                        🛺 ভ্যানে লাহারহাট — ২৫ টাকা <span className="block text-sm font-medium opacity-85">এক ভ্যানেই এক্কেরে ফেরিঘাট পর্যন্ত</span>
                      </button>
                      <button type="button" onClick={() => exitCollege("rickshaw")} className="rounded-2xl bg-[#e4572e] px-4 py-3 text-left font-bold text-white">
                        🚲 রিক্সায় লাহারহাট — ৬০ টাকা <span className="block text-sm font-medium opacity-85">সবচেয়ে জোরে, রিক্সাওয়ালা CG জিজ্ঞেস করবেই! 😂</span>
                      </button>
                    </div>
                  </>
                )}
                {modal === "saheberhat" && (
                  <>
                    <h2 className="font-display text-2xl font-bold">📍 সাহেবেরহাটে চলে এসেছ!</h2>
                    <p className="mt-1 text-[var(--dim)]">
                      {callName()}, ভ্যানের ১০ টাকার যাত্রা শেষ। বাকি route: টুঙ্গিবাড়িয়া → লাহারহাট বাজার → ফেরিঘাট। এখন কীভাবে যাবে?
                    </p>
                    <div className="mt-4 grid gap-3">
                      <button type="button" onClick={() => chooseSaheberhat("walk")} className="rounded-2xl bg-[#2e7d32] px-4 py-3 text-left font-bold text-white">
                        🚶 হেঁটে যাও — ভাড়া ফ্রি! <span className="block text-sm font-medium opacity-85">+30 point, চা খেয়ে হাঁটা শুরু করো</span>
                      </button>
                      <button type="button" onClick={() => chooseSaheberhat("van")} className="rounded-2xl bg-[#0e7c86] px-4 py-3 text-left font-bold text-white">
                        🛺 ভ্যানেই থাকো — বাকি ১৫ টাকা <span className="block text-sm font-medium opacity-85">মোট ভাড়া ২৫ টাকা, এক্কেরে ফেরিঘাট</span>
                      </button>
                      <button type="button" onClick={() => chooseSaheberhat("rickshaw")} className="rounded-2xl bg-[#e4572e] px-4 py-3 text-left font-bold text-white">
                        🚲 রিক্সায় ওঠো — ৪০ টাকা <span className="block text-sm font-medium opacity-85">জোরে যাবে, CG-র প্রশ্ন ফ্রি! 😂</span>
                      </button>
                    </div>
                  </>
                )}
                {modal === "finish" && (
                  <>
                    <h2 className="font-display text-center text-3xl font-bold">🏆 লাহারহাট পৌঁছেছ!</h2>
                    <div className="mt-3 grid grid-cols-2 gap-2 text-center font-semibold">
                      <div className="rounded-2xl bg-[var(--bg)] p-3">সময়<span className="font-display block text-2xl">{fmtTime(hud.time)}</span></div>
                      <div className="rounded-2xl bg-[var(--bg)] p-3">বাকি টাকা<span className="font-display block text-2xl">৳{hud.taka}</span></div>
                      <div className="rounded-2xl bg-[var(--bg)] p-3">Collect point<span className="font-display block text-2xl">{hud.points}</span></div>
                      <div className="rounded-2xl bg-[#fff3d6] p-3 text-[#6b4e00]">মোট score<span className="font-display block text-2xl">{hud.finalScore}</span></div>
                      <div className="rounded-2xl bg-[#ffe3d6] p-3 text-[#7a2d12]">❤️ বাকি life line<span className="font-display block text-2xl">{fmtLives(hud.lives)}/10</span><span className="text-sm font-semibold">১০টা life-এর মধ্যেই game শেষ করেছ, হিরো!</span></div>
                      <div className="rounded-2xl bg-[#fff3d6] p-3 text-[#6b4e00]">🍯 Honey Nut খেয়েছ<span className="font-display block text-2xl">{hud.honeyCount}টা</span><span className="text-sm font-semibold">Energy বাকি {hud.energy}% — শক্তি নিয়েই পৌঁছেছ!</span></div>
                    </div>
                    {earnedCoins > 0 && (
                      <p className="font-display mt-4 rounded-2xl bg-[linear-gradient(115deg,#ffe9a8,#f2b705_55%,#f2762e)] p-3 text-center text-lg font-extrabold text-[#2a1c00]">
                        🪙 +{earnedCoins} coin পেলে! মোট coin এখন {wallet.coins}টা
                        <span className="block text-sm font-bold">Home-এর shop থেকে rickshaw colour, bell, LED, dress কিনতে পারবে 🛍</span>
                      </p>
                    )}
                    {submittedRank !== null ? (
                      <p className="mt-4 rounded-2xl bg-[#e3f6e8] p-3 text-center font-bold text-[#14632e]">
                        🏅 Leaderboard-এ তোমার rank #{submittedRank}! 🎉
                        <span className="block text-sm font-semibold">Score automatic উঠে গেছে — load করা লাগল না!</span>
                      </p>
                    ) : submit.isError ? (
                      <div className="mt-4 rounded-2xl bg-[#fdecea] p-3 text-center">
                        <p className="font-bold text-[#b3261e]">Score automatic উঠতে পারেনি, net-এর সমস্যা হতে পারে।</p>
                        <button type="button" disabled={submit.isPending} onClick={() => submit.mutate()} className="mt-2 w-full rounded-2xl bg-[#0e7c86] px-4 py-3 font-bold text-white disabled:opacity-60">
                          {submit.isPending ? "Save হচ্ছে…" : "🏅 আবার score পাঠাও"}
                        </button>
                      </div>
                    ) : (
                      <p className="mt-4 animate-pulse rounded-2xl bg-[#e3f2f6] p-3 text-center font-bold text-[#084a51]">
                        🏅 Score automatic leaderboard-এ উঠছে… load করা লাগবে না!
                      </p>
                    )}
                    <div className="mt-4 rounded-2xl bg-[var(--bg)] p-4 text-left">
                      <h3 className="font-display text-lg font-bold">💬 Game-টা আরও কীভাবে improve করা যেতে পারে?</h3>
                      <button
                        type="button"
                        aria-label={commentVoicePlaying ? "Comment box-এর voice বন্ধ করো" : "Comment box-এর লেখাটা voice-এ শোনো"}
                        onClick={() => (commentVoicePlaying ? stopCommentVoice() : playCommentVoice(true))}
                        className="mt-2 w-full rounded-2xl bg-[#0e7c86] px-4 py-2.5 font-bold text-white"
                      >
                        {commentVoicePlaying ? "⏹ Voice বন্ধ করো" : "🔊 এই লেখাটা voice-এ শোনো"}
                      </button>
                      <p className="mt-2 font-medium">
                        আরও কীভাবে improve করা যেতে পারে game-টা, comment-এ লেখো — up to 2000 words! 🏫 Campus-এর কোনো জায়গা game-এ আরও সুন্দরভাবে ফুটিয়ে তুলতে চাইলে সেটাও comment-এ লিখে জানাও।
                      </p>
                      <p className="mt-1 text-sm text-[var(--dim)]">Comment শুধু game-এর owner-এর কাছেই যাবে, public হবে না।</p>
                      {commentSent ? (
                        <p className="mt-3 rounded-2xl bg-[#e3f6e8] p-3 text-center font-bold text-[#14632e]">✅ Comment owner-এর কাছে পৌঁছেছে! ধন্যবাদ {callName()}!</p>
                      ) : (
                        <>
                          <label className="mt-3 block font-semibold" htmlFor="comment-name">
                            তোমার নাম
                            <input id="comment-name" value={commentName} onChange={(e) => setCommentName(e.target.value)} placeholder="নাম লেখো…" className="mt-1 w-full rounded-xl border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-normal" />
                          </label>
                          <label className="mt-3 block font-semibold" htmlFor="comment-message">
                            তোমার comment (up to 2000 words)
                            <textarea
                              id="comment-message"
                              {...FIELDS.submitComment.message}
                              value={commentText}
                              onChange={(e) => setCommentText(e.target.value)}
                              placeholder="Game-টা আরও কীভাবে improve করা যায় লেখো…"
                              rows={5}
                              className="mt-1 w-full rounded-xl border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-normal"
                            />
                          </label>
                          <p className="mt-1 text-right text-sm font-medium text-[var(--dim)]">
                            {commentText.trim() ? commentText.trim().split(/\s+/).filter(Boolean).length : 0} / 2000 words
                          </p>
                          {commentError && <p role="alert" className="mt-1 font-medium text-[#b3261e]">{commentError}</p>}
                          <button
                            type="button"
                            disabled={sendComment.isPending}
                            onClick={() => {
                              if (!commentText.trim()) {
                                setCommentError("আগে comment লেখো, তারপর পাঠাও।");
                                return;
                              }
                              const words = commentText.trim() ? commentText.trim().split(/\s+/).filter(Boolean).length : 0;
                              if (words > 2000) {
                                setCommentError("Comment 2000 words-এর বেশি হয়ে গেছে! একটু ছোট করে লেখো।");
                                return;
                              }
                              setCommentError("");
                              sendComment.mutate();
                            }}
                            className="mt-3 w-full rounded-2xl bg-[#7b2d8b] px-4 py-3 font-bold text-white disabled:opacity-60"
                          >
                            {sendComment.isPending ? "পাঠানো হচ্ছে…" : "🔒 Owner-এর কাছে comment পাঠাও"}
                          </button>
                        </>
                      )}
                      <div className="mt-4 rounded-2xl bg-[var(--surface)] p-3 ring-1 ring-[var(--border)]">
                        <h4 className="font-display text-base font-bold">📸 Campus-এর ছবি/ভিডিও upload করো (এই comment box-এর ভিতরেই)</h4>
                        <p className="mt-1 text-sm font-medium">ছবি/ভিডিও select করো (সর্বোচ্চ 100MB), তারপর নিচের Drive form-টা এই box-এর ভিতরেই খুলবে — ওখানে একই file select করে submit করলেই সরাসরি owner-এর Google Drive-এ যাবে। Google-এর security-র জন্য file-টা form-এ আরেকবার select করতে হয়।</p>
                        <label className="mt-3 flex min-h-11 cursor-pointer items-center justify-center rounded-2xl border-2 border-dashed border-[#0f9d58] bg-[#e6f4ea] px-4 py-3 text-center font-bold text-[#14632e]">
                          📤 ছবি/ভিডিও select করো (image/video, max 100MB)
                          <input type="file" accept="image/*,video/*" multiple className="hidden" onChange={(e) => {
                            const files = Array.from(e.target.files ?? []);
                            const bad = files.find((f) => f.size > 100 * 1024 * 1024 || !(f.type.startsWith("image/") || f.type.startsWith("video/")));
                            if (bad) { setUploadError(`"${bad.name}" চলবে না — শুধু image/video, সর্বোচ্চ 100MB।`); setUploadNames([]); return; }
                            setUploadError(""); setUploadNames(files.map((f) => `${f.name} (${(f.size / 1024 / 1024).toFixed(1)} MB)`));
                            if (files.length) setShowDriveForm(true);
                          }} />
                        </label>
                        {uploadNames.length > 0 && <ul className="mt-2 grid gap-1 text-sm font-semibold">{uploadNames.map((n) => <li key={n}>✅ {n}</li>)}</ul>}
                        {uploadError && <p role="alert" className="mt-2 font-medium text-[#b3261e]">{uploadError}</p>}
                        <button type="button" onClick={() => setShowDriveForm((v) => !v)} className="mt-3 w-full rounded-2xl bg-[linear-gradient(120deg,#0f9d58,#34a853_50%,#fbbc04_130%)] px-4 py-3 font-bold text-white">
                          {showDriveForm ? "📤 Drive upload form বন্ধ করো" : "📤 এই box-এর ভিতরে Drive upload form খোলো"}
                        </button>
                        {showDriveForm && (
                          <iframe title="Campus ছবি/ভিডিও upload — Google Drive form" src={OWNER_DRIVE_FORM_URL} className="mt-3 h-[560px] w-full rounded-2xl border-2 border-[var(--border)] bg-white" loading="lazy" />
                        )}
                        <OwnerContactButtons />
                      </div>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <button type="button" onClick={startGame} className="rounded-2xl bg-[#f2b705] px-4 py-3 font-bold text-[#4a3500]">🔁 আবার খেলো</button>
                      <button type="button" onClick={() => { stopCommentVoice(); setScreen("home"); setModal(null); }} className="rounded-2xl border-2 border-[var(--border)] px-4 py-3 font-bold">🏠 Home</button>
                    </div>
                  </>
                )}
                {modal === "gameOver" && (
                  <>
                    <h2 className="font-display text-center text-3xl font-bold">💀 Life line শেষ, {callName()}!</h2>
                    <p className="mt-2 text-center font-medium text-[var(--dim)]">
                      মোট ১০টা life line দিয়েই game শেষ করতে হতো — সবগুলো শেষ হয়ে গেলো! গাড়ির ধাক্কা, পাখি/কাক/ছাগলের ঠোকর আর campus-এর মার মিলিয়ে হিরো কাইত!
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-2 text-center font-semibold">
                      <div className="rounded-2xl bg-[var(--bg)] p-3">যেখানে থামলে<span className="font-display block text-2xl">📍 {hud.stop}</span></div>
                      <div className="rounded-2xl bg-[var(--bg)] p-3">সময়<span className="font-display block text-2xl">{fmtTime(hud.time)}</span></div>
                      <div className="rounded-2xl bg-[var(--bg)] p-3">Point<span className="font-display block text-2xl">⭐ {hud.points}</span></div>
                      <div className="rounded-2xl bg-[#ffe3d6] p-3 text-[#7a2d12]">বাকি life<span className="font-display block text-2xl">❤️ 0/10</span></div>
                    </div>
                    {earnedCoins > 0 && (
                      <p className="font-display mt-3 rounded-2xl bg-[linear-gradient(115deg,#ffe9a8,#f2b705_55%,#f2762e)] p-3 text-center font-extrabold text-[#2a1c00]">
                        🪙 তবু +{earnedCoins} coin পেলে! মোট {wallet.coins} coin — shop-এ জমতেছে 🛍
                      </p>
                    )}
                    <ul className="mt-3 grid gap-1.5 rounded-2xl bg-[var(--bg)] p-3 text-sm font-semibold">
                      <li>🚗 গাড়ি/রিক্সা/বাস/ট্রাকে ৩টা ধাক্কা = ১টা life শেষ (গাড়ি-রিক্সা ভাঙলে point, বাস-ট্রাকে point কাটা)</li>
                      <li>🐦 পাখি/কাক/গরু-ছাগলে ১০টা = ১.৫ life শেষ, প্রাণীর গায়ে লাগলেই point কাটা</li>
                      <li>🏫 Campus-এর ভেতরে মার খেলে = ১টা life শেষ</li>
                    </ul>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <button type="button" onClick={startGame} className="rounded-2xl bg-[#f2b705] px-4 py-3 font-bold text-[#4a3500]">🔁 নতুন ১০ life নিয়ে আবার খেলো</button>
                      <button type="button" onClick={() => { setScreen("home"); setModal(null); }} className="rounded-2xl border-2 border-[var(--border)] px-4 py-3 font-bold">🏠 Home</button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="mx-auto w-full max-w-5xl px-3">
          <p className="premium-dialogue rounded-2xl px-4 py-1.5 text-base leading-snug font-semibold sm:text-lg">
            <strong className="text-amber-300">{hud.speaker}:</strong> {hud.dialogue}
          </p>
        </div>

        <div className="pb-safe mx-auto flex w-full max-w-5xl items-end justify-between gap-2 px-3 py-2 select-none sm:px-4">
          {/* Easy D-pad: bame/dane boro, upore laf, niche namo/dhire — sob thumb-e */}
          <div className="grid grid-cols-3 items-center gap-1.5 sm:gap-2" aria-label="খেলার control">
            <span />
            <button type="button" aria-label="উপরে লাফ দাও" onPointerDown={(e) => { e.preventDefault(); jump(); }} onContextMenu={(e) => e.preventDefault()} className="premium-control premium-control-fire font-display h-14 w-14 touch-none rounded-full text-2xl font-bold text-white sm:h-16 sm:w-16">⬆<span className="block text-[0.65rem] leading-none">লাফ</span></button>
            <span />
            <button type="button" aria-label="বাম lane-এ যাও" onPointerDown={(e) => { e.preventDefault(); changeLane(-1); }} onContextMenu={(e) => e.preventDefault()} className="premium-control font-display h-[4.2rem] w-[4.2rem] touch-none rounded-full text-3xl font-bold text-white sm:h-20 sm:w-20 sm:text-4xl">◀<span className="block text-xs">বামে</span></button>
            <button type="button" aria-label="নিচে নামো বা ধীরে যাও" onPointerDown={(e) => { e.preventDefault(); pressDown(); }} onContextMenu={(e) => e.preventDefault()} className="premium-control font-display h-14 w-14 touch-none rounded-full text-2xl font-bold text-white sm:h-16 sm:w-16">⬇<span className="block text-[0.65rem] leading-none">নিচে</span></button>
            <button type="button" aria-label="ডান lane-এ যাও" onPointerDown={(e) => { e.preventDefault(); changeLane(1); }} onContextMenu={(e) => e.preventDefault()} className="premium-control premium-control-main font-display h-[4.2rem] w-[4.2rem] touch-none rounded-full text-3xl font-bold text-white sm:h-20 sm:w-20 sm:text-4xl">▶<span className="block text-xs">ডানে</span></button>
          </div>
          <div className="flex flex-col items-center gap-2">
            <button type="button" aria-label="হর্ন বাজাও, কাক তাড়াও বা কথা বলো" onClick={actionBtn} className="premium-control premium-control-gold font-display h-14 w-14 rounded-full text-sm font-bold text-[#4a3500] sm:h-16 sm:w-16">📣<span className="block text-xs">হর্ন</span></button>
            <button
              type="button"
              aria-label="জোরে টান দাও — button চেপে ধরে রাখলে গতি বাড়বে, ছেড়ে দিলে কমবে। Energy বেশি খাবে, Honey Nut খেয়ে শক্তি রাখো"
              aria-pressed={hud.boostFactor > 1.15}
              onPointerDown={(e) => { e.preventDefault(); setBoost(true); try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* capture na holeo tan cholbe */ } }}
              onPointerUp={() => setBoost(false)}
              onPointerCancel={() => setBoost(false)}
              onLostPointerCapture={() => setBoost(false)}
              onContextMenu={(e) => e.preventDefault()}
              className={`premium-control premium-control-fire font-display h-16 w-24 touch-none rounded-full text-sm sm:h-20 sm:text-base font-extrabold text-white select-none sm:w-32 ${hud.boostFactor > 1.15 ? "scale-95 ring-4 ring-[#ffd93b]" : ""}`}
            >
              🔥 জোরে টান
              <span className="block text-xs font-bold">{hud.boostFactor > 1.15 ? `🚀 ×${hud.boostFactor.toFixed(1)} গতি!` : "চেপে ধরো"}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const scores = leaderboard.data?.scores ?? [];
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <main className="mx-auto max-w-3xl px-4 pb-10">
        <header className="hero-banner relative mt-5 overflow-hidden rounded-[2.2rem] px-5 pt-7 pb-6 text-white">
          {/* College-এর আসল ছবি watermark হিসাবে পেছনে */}
          <img
            src={becCampus}
            alt=""
            aria-hidden
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0a5d64]/55 via-transparent to-[#7a2d12]/45" />
          <div className="relative">
          {/* BEC logo আর title পাশাপাশি */}
          <div className="flex items-center gap-4 sm:gap-6">
            <img
              src={becEmblem}
              alt="Barishal Engineering College (BEC) logo"
              className="floaty-slow h-20 w-20 shrink-0 rounded-full bg-white object-contain p-1.5 shadow-lg ring-4 ring-white/60 sm:h-36 sm:w-36"
            />
            <div className="min-w-0 flex-1 text-left">
              <p className="font-display premium-badge inline-block rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1 text-xs font-extrabold tracking-wide text-[#2a1c00] sm:text-base">
                ✨ PREMIUM 3D EDITION · 😂 totally funny game!
              </p>
              <h1 className="font-display title-shine mt-2 text-[1.7rem] leading-tight font-extrabold sm:text-5xl">
                BEC Survival Mission<span className="mt-1 block text-lg font-bold text-white/90 sm:text-2xl">মামা, সিজি কত? · Route to Barishal Engineering College</span>
              </h1>
              <p className="mt-2 text-3xl" aria-hidden>
                <span className="floaty inline-block">🛺</span>{" "}
                <span className="floaty-slow inline-block">⛵</span>{" "}
                <span className="floaty inline-block">🎓</span>{" "}
                <span className="floaty-slow inline-block">✊</span>
              </p>
            </div>
          </div>
          <div className="road-strip mx-auto mt-5 max-w-md" aria-hidden />
          <p className="font-display mx-auto mt-4 max-w-xl text-lg leading-relaxed font-bold text-white sm:text-xl">
            নথুল্লাবাদ থেকে লাহারহাট! 🛺
            <span className="mt-1 block text-base font-semibold text-white/90 sm:text-lg">
              রিক্সাওয়ালা জিজ্ঞেস করবে — “মামা, সিজি কত? সিজি বেশি হলে ভাড়া কম!” 😂
              রাস্তায় গাড়ি-রিক্সা বেশি, গরু-ছাগল কম! গাড়িতে ধাক্কা দিলেই ভেঙে যাবে আর point পাবে 💥
              Tired হলে চিৎকার করবে — “ওই Honey Nut কই রে!” 🍯
              ❤️ ১০টা life নিয়ে পৌঁছাতে পারলেই তুমি champion! 🏆
            </span>
          </p>
          </div>
        </header>

        {savedRun && (
          <section aria-label="Save করা game আবার শুরু করো" className="mt-6 rounded-[2rem] bg-[linear-gradient(128deg,#0a5d64,#0e7c86_45%,#7b2d8b)] p-5 text-white shadow-[0_18px_44px_rgba(8,74,81,0.35)]">
            <h2 className="font-display text-2xl font-bold">💾 মাঝপথে থামা game আছে!</h2>
            <p className="mt-1 font-semibold text-white/90">
              {savedRun.name} · 📍 {STOPS[Number(savedRun.game.stopIdx ?? 0)]?.name ?? "রাস্তা"} পর্যন্ত গিয়েছিলে · ⭐ {Number(savedRun.game.points ?? 0)} point · ❤️ life {fmtLives(Number(savedRun.game.lives ?? 10))}/10 · ⏱ {fmtTime(Number(savedRun.game.time ?? 0))}
              <span className="block text-sm font-medium text-white/75">Save হয়েছে {new Date(savedRun.savedAt).toLocaleString()} — ওই জায়গা থেকেই আবার শুরু হবে!</span>
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
              <button type="button" onClick={resumeGame} className="font-display btn-gorgeous rounded-[1.2rem] px-6 py-3.5 text-xl font-extrabold text-white">
                ▶ ওই জায়গা থেকে আবার শুরু করো
              </button>
              <button
                type="button"
                aria-label="Save করা game মুছে ফেলো"
                onClick={() => { clearSavedRun(); setSavedRun(null); }}
                className="rounded-[1.2rem] border-2 border-white/50 px-4 py-3 font-bold text-white"
              >
                🗑 Save মুছে ফেলো
              </button>
            </div>
          </section>
        )}

        <section aria-label="আজকের daily challenge" className="glass-card mt-6 rounded-[2rem] p-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-4xl" aria-hidden>🎯</span>
            <div className="min-w-[220px] flex-1">
              <h2 className="font-display text-2xl font-bold break-normal">আজকের Daily Challenge</h2>
              <p className="font-semibold">{daily.title} — {daily.desc}</p>
              <p className="text-sm font-medium text-[var(--dim)]">প্রতিদিন নতুন mission (ঢাকার তারিখ অনুযায়ী) · এক run-এ পুরন করতে হবে · খেলার মাঝে HUD-তে progress দেখবে</p>
            </div>
            <span className={`font-display shrink-0 rounded-full px-4 py-2 text-lg font-extrabold whitespace-nowrap ${dailyClaimed ? "bg-[#2e7d32] text-white" : "premium-badge text-[#2a1c00]"}`}>
              {dailyClaimed ? `✅ শেষ! +${daily.reward} 🪙` : `পুরস্কার +${daily.reward} 🪙`}
            </span>
          </div>
          <p className="mt-3 rounded-2xl bg-[var(--bg)] p-3 font-semibold">
            🪙 তোমার coin: <strong className="font-display text-xl">{wallet.coins}</strong> — game শেষ করলেও coin পাবে, daily challenge-এও পাবে। নিচের shop থেকে rickshaw colour, bell, LED আর dress কিনে game-এ সত্যি সত্যি ব্যবহার করো! 🛍
          </p>
        </section>

        <section aria-label="খেলোয়াড়ের তথ্য" className="glass-card mt-6 rounded-[2rem] p-5">
          <h2 className="font-display text-2xl font-bold">খেলা শুরুর আগে বলো তো</h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button type="button" aria-pressed={playerType !== "guest"} onClick={() => setPlayerType("student")} className={`rounded-2xl px-4 py-3 font-bold ${playerType !== "guest" ? "bg-[#0e7c86] text-white" : "border-2 border-[var(--border)]"}`}>
              🎓 আমি BEC student{playerType === "cr" ? " + CR 📋" : ""}
            </button>
            <button type="button" aria-pressed={playerType === "guest"} onClick={() => setPlayerType("guest")} className={`rounded-2xl px-4 py-3 font-bold ${playerType === "guest" ? "bg-[#e4572e] text-white" : "border-2 border-[var(--border)]"}`}>
              👋 আমি guest
            </button>
            <button type="button" aria-pressed={playerType === "cr"} onClick={() => setPlayerType("cr")} className={`col-span-2 rounded-2xl px-4 py-3 font-bold ${playerType === "cr" ? "bg-[#7b2d8b] text-white" : "border-2 border-[var(--border)]"}`}>
              📋 আমি CR — বিনা পয়সায় খাটা কামলা 😂
              <span className={`block text-sm font-medium ${playerType === "cr" ? "text-white/85" : "text-[var(--dim)]"}`}>{playerType === "cr" ? "✅ BEC student-এর ভিতরে চলে এসেছ — CR চালু! 📋" : "Tap করলেই BEC student-এর ভিতরে — স্যারদের কাজ, পোলাপানের অভিযোগ, পয়সা শূন্য! 😂"}</span>
            </button>
          </div>

          {playerType !== "guest" ? (
            <>
            {playerType === "cr" && (
              <p className="mt-4 rounded-2xl bg-[#7b2d8b] p-3 font-bold text-white">
                📋 CR চালু! বিনা পয়সায় খাটা কামলা 😂 এখন Batch আর Department দাও।
              </p>
            )}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <label className="font-semibold">
                Batch
                <select aria-label="Batch বাছাই করো" value={batch} onChange={(e) => setBatch(Number(e.target.value))} className="mt-1 w-full rounded-xl border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((b) => (
                    <option key={b} value={b}>Batch {b}</option>
                  ))}
                </select>
              </label>
              <label className="font-semibold">
                Department
                <select aria-label="Department বাছাই করো" value={dept} onChange={(e) => setDept(e.target.value as "EEE" | "CE")} className="mt-1 w-full rounded-xl border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-2">
                  <option value="EEE">EEE</option>
                  <option value="CE">CE</option>
                </select>
              </label>
            </div>
            </>
          ) : (
            <p className="mt-4 rounded-2xl bg-[#fff3d6] p-3 font-medium text-[#6b4e00]">
              Guest? গেটে একা ঢোকা যাবে না — ভেতরের বন্ধুকে call দাও, সে এসে নিয়ে যাবে! 📞😂
            </p>
          )}

          <label className="mt-4 block font-semibold" htmlFor="player-name">
            তোমার নাম
            <input
              id="player-name"
              {...FIELDS.submitScore.name}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Leaderboard-এ এই নামই উঠবে 🏆"
              className="mt-1 w-full rounded-xl border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-normal"
            />
          </label>
          {nameError && <p role="alert" className="mt-1 font-medium text-[#b3261e]">{nameError}</p>}

          <p className="mt-5 font-semibold">Character বাছাই করো</p>
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {CHARACTERS.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={charId === c.id}
                aria-label={`Character: ${c.name}`}
                onClick={() => setCharId(c.id)}
                className={`rounded-2xl p-3 text-left ${charId === c.id ? "bg-[#0e7c86] text-white" : "border-2 border-[var(--border)]"}`}
              >
                <span className="block h-9 w-9 rounded-full border-4" style={{ backgroundColor: c.skin, borderColor: c.shirt }} aria-hidden />
                <span className="font-display mt-2 block font-bold">{c.name}</span>
                <span className={`block text-sm ${charId === c.id ? "text-white/85" : "text-[var(--dim)]"}`}>{c.desc}</span>
              </button>
            ))}
          </div>

          <p className="mt-5 font-semibold">দিন না রাত?</p>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <button type="button" aria-pressed={mode === "day"} onClick={() => setMode("day")} className={`rounded-2xl px-4 py-3 font-bold ${mode === "day" ? "bg-[#f2b705] text-[#4a3500]" : "border-2 border-[var(--border)]"}`}>
              ☀️ দিনের বেলা <span className="block text-sm font-medium opacity-80">student ভাড়া চরকাউয়া থেকে ২০ টাকা</span>
            </button>
            <button type="button" aria-pressed={mode === "night"} onClick={() => setMode("night")} className={`rounded-2xl px-4 py-3 font-bold ${mode === "night" ? "bg-[#1b2340] text-white" : "border-2 border-[var(--border)]"}`}>
              🌙 রাতের বেলা <span className="block text-sm font-medium opacity-80">student ভাড়া চরকাউয়া থেকে ৩০ টাকা</span>
            </button>
          </div>

          <div className="mt-5 rounded-2xl border-2 border-[var(--border)] p-4">
            <p className="font-display text-lg font-bold">📜 খেলার rules — খুব সহজ!</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm font-medium">
              <li>◀ ▶ lane বদলাও, ⬆ লাফ, ⬇ ধীরে নামো/brake</li>
              <li>Car/CNG/rickshaw-তে bump = point 💥, bus/truck-এ লাগলে life যাবে ❤️</li>
              <li>ছাগল/কাকের গায়ে লাগলে point কাটবে — সাইড দিয়ে যাও</li>
              <li>Honey Nut খেলে energy বাড়বে 🍯, 🔥 জোরে টান দিলে energy কমবে</li>
              <li>সব stoppage পার হয়ে Laharhat পৌঁছালে finish 🏁 — বেশি point = leaderboard-এ উপরে!</li>
            </ul>
          </div>
          <p className="mt-5 font-semibold">কতক্ষণ খেলবে? ⏱ Low ৩ মিনিট (default, সহজ), Medium ৫ মিনিট, Hard ৭ মিনিট challenge!</p>
          <div className="mt-2 grid grid-cols-3 gap-2 sm:gap-3" role="group" aria-label="Game format বাছাই করো">
            {(Object.keys(DIFFICULTY_LABEL) as Difficulty[]).map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={difficulty === d}
                aria-label={`${DIFFICULTY_LABEL[d]} format বাছাই করো`}
                onClick={() => setDifficulty(d)}
                className={`rounded-2xl px-2 py-3 font-bold ${difficulty === d ? (d === "hard" ? "bg-[#b3261e] text-white" : d === "medium" ? "bg-[#f2b705] text-[#4a3500]" : "bg-[#2e7d32] text-white") : "border-2 border-[var(--border)]"}`}
              >
                {DIFFICULTY_LABEL[d]}
                <span className={`block text-xs font-medium ${difficulty === d ? "opacity-85" : "text-[var(--dim)]"}`}>{DIFFICULTY_CFG[d].desc}</span>
              </button>
            ))}
          </div>

          <p className="mt-5 font-semibold">কোন view-তে খেলবে? ✨ 3D Premium-এ character ছোট, সামনের রাস্তা পুরো clear, campus-এ বড় wide view! খেলার মাঝেও বদলানো যাবে।</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
            {(Object.keys(VIEW_LABEL) as ViewMode[]).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                aria-label={`${VIEW_LABEL[v]} বাছাই করো`}
                onClick={() => setView(v)}
                className={`rounded-2xl px-2 py-3 font-bold ${view === v ? (v === "3d" ? "premium-badge text-[#2a1c00]" : "bg-[#7b2d8b] text-white") : "border-2 border-[var(--border)]"}`}
              >
                {VIEW_LABEL[v]}
                <span className={`block text-xs font-medium ${view === v ? (v === "3d" ? "text-[#5c4300]" : "text-white/85") : "text-[var(--dim)]"}`}>
                  {v === "3d" ? "আসল 3D, সামনে পুরো clear" : v === "back" ? "পেছন থেকে, রাস্তা সামনে" : v === "front" ? "সামনে থেকে মুখ দেখা যাবে" : "পাশ থেকে পুরো scene"}
                </span>
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-pressed={rain}
            aria-label={rain ? "বৃষ্টি বন্ধ করো" : "বৃষ্টি চালু করো, ভেজা রাস্তায় reflection দেখবে"}
            onClick={() => setRain((r) => !r)}
            className={`mt-3 w-full rounded-2xl px-4 py-3 font-bold ${rain ? "bg-[#1d4e79] text-white" : "border-2 border-[var(--border)]"}`}
          >
            🌧 বৃষ্টি {rain ? "চালু — ভেজা রাস্তায় গাড়ি আর আলোর reflection!" : "বন্ধ — চাইলে চালু করো, ভেজা রাস্তা আয়নার মতো চকচক করবে!"}
          </button>

          <button type="button" onClick={startGame} className="font-display btn-gorgeous mt-6 w-full rounded-[1.4rem] px-6 py-4 text-2xl font-extrabold text-white">
            ✨ Premium 3D-তে খেলা শুরু করো!
          </button>
          <p className="mt-2 text-center text-sm font-medium text-[var(--dim)]">পকেটে ২০০ টাকা 💸 গাড়ি নিজে সামনে যাবে — বড় ◀ ▶ button-এ lane বদলাও, ছোট লাফ ⬆, হর্ন 📣<br />🔥 <strong>জোরে টান</strong> button চেপে ধরে রাখলেই গতি দ্বিগুণের বেশি! ছেড়ে দিলে আবার স্বাভাবিক। জোরে টান দিলে energy বেশি খাবে — Honey Nut খেয়ে শক্তি রাখো! 🍯<br />বাস-ট্রাক একসঙ্গে আসবে না, lane বদলেই বাঁচো! গাড়ি-রিক্সা-অটোতে ধাক্কা দিলেই point আর ভাঙা animation 💥, বাস-ট্রাক আর প্রাণীর গায়ে লাগলে point কাটবে! 🍯 Energy কমলে Honey Nut খোঁজো! ❤️ ১০টা life শেষ হওয়ার আগেই লাহারহাট পৌঁছাও! 😂<br />💾 মাঝপথে বের হয়ে গেলেও progress auto-save থাকবে — ফিরে এসে ওই জায়গা থেকেই শুরু! 🎯 প্রতিদিন daily challenge, 🛍 coin দিয়ে shop থেকে rickshaw colour, bell, LED, dress!</p>
        </section>

        <section aria-label="Character shop" className="glass-card mt-6 rounded-[2rem] p-5">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-display flex-1 text-2xl font-bold">🛍 Character Shop</h2>
            <span className="premium-badge font-display rounded-full px-4 py-1.5 text-lg font-extrabold text-[#2a1c00]" aria-label={`তোমার coin ${wallet.coins}টা`}>🪙 {wallet.coins} coin</span>
          </div>
          <p className="mt-1 font-medium text-[var(--dim)]">Point থেকে পাওয়া coin দিয়ে কেনো — কেনা rickshaw colour, LED আর dress game-এর সব view-তেই দেখা যাবে, bell-এর শব্দও বদলে যাবে! কেনা জিনিস এই phone-এই save থাকবে।</p>
          {shopMsg && <p aria-live="polite" className="mt-3 rounded-2xl bg-[#fff3d6] p-3 font-bold text-[#6b4e00]">{shopMsg}</p>}
          {(Object.keys(SHOP_CAT_LABEL) as ShopCat[]).map((cat) => (
            <div key={cat} className="mt-5">
              <h3 className="font-display text-lg font-bold">{SHOP_CAT_LABEL[cat]}</h3>
              <div className="mt-2 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {SHOP_ITEMS.filter((i) => i.cat === cat).map((item) => {
                  const owned = wallet.owned.includes(item.id);
                  const equipped = wallet.equipped[cat] === item.id;
                  const afford = wallet.coins >= item.price;
                  return (
                    <div key={item.id} className={`rounded-2xl p-3 ${equipped ? "bg-[#0e7c86] text-white ring-4 ring-[#f2b705]" : "border-2 border-[var(--border)]"}`}>
                      <span
                        aria-hidden
                        className="flex h-12 w-12 items-center justify-center rounded-full text-2xl ring-2 ring-black/10"
                        style={{ background: item.color === "rainbow" ? "linear-gradient(45deg,#f472b6,#f2b705,#2e7d32,#38bdf8,#7b2d8b)" : item.color ?? "var(--bg)" }}
                      >
                        {item.emoji}
                      </span>
                      <p className="font-display mt-2 font-bold">{item.name}</p>
                      <p className={`text-sm ${equipped ? "text-white/85" : "text-[var(--dim)]"}`}>{item.desc}</p>
                      {owned ? (
                        <button
                          type="button"
                          aria-pressed={equipped}
                          aria-label={equipped ? `${item.name} এখন ব্যবহার হচ্ছে, খুলে ফেলো` : `${item.name} ব্যবহার করো`}
                          onClick={() => {
                            updateWallet((w) => ({ ...w, equipped: { ...w.equipped, [cat]: equipped ? null : item.id } }));
                            setShopMsg(equipped ? `${item.emoji} ${item.name} খুলে ফেললে — আগেরটাই ফিরে এলো।` : `✅ ${item.emoji} ${item.name} এখন চালু! Game-এ গেলেই দেখতে/শুনতে পাবে।`);
                            if (!equipped && cat === "bell") playSfx("clownHorn", { volume: item.bellVolume ?? 0.6, rate: item.bellRate ?? 1.5 });
                            else positiveSfx();
                          }}
                          className={`mt-3 w-full rounded-xl px-3 py-2.5 font-bold ${equipped ? "bg-[#f2b705] text-[#4a3500]" : "bg-[#2e7d32] text-white"}`}
                        >
                          {equipped ? "✅ ব্যবহার হচ্ছে (খুলতে tap)" : "👉 ব্যবহার করো"}
                        </button>
                      ) : (
                        <button
                          type="button"
                          aria-label={`${item.name} কেনো, দাম ${item.price} coin${afford ? "" : ", coin কম আছে"}`}
                          onClick={() => {
                            if (!afford) {
                              setShopMsg(`😅 Coin কম! ${item.name}-এর দাম ${item.price} coin, তোমার আছে ${wallet.coins}টা। Game শেষ করো আর daily challenge পুরন করো — coin জমবে! 🪙`);
                              buzzerSound();
                              return;
                            }
                            updateWallet((w) => w.coins < item.price || w.owned.includes(item.id) ? w : {
                              ...w,
                              coins: w.coins - item.price,
                              owned: [...w.owned, item.id],
                              equipped: { ...w.equipped, [cat]: item.id },
                            });
                            setShopMsg(`🎉 ${item.emoji} ${item.name} কিনে ফেললে আর চালুও করে দিলাম! Game শুরু করলেই দেখতে পাবে।`);
                            levelUpSound();
                            if (cat === "bell") playSfx("clownHorn", { volume: item.bellVolume ?? 0.6, rate: item.bellRate ?? 1.5, delayMs: 350 });
                          }}
                          className={`mt-3 w-full rounded-xl px-3 py-2.5 font-bold ${afford ? "btn-gorgeous text-white" : "border-2 border-[var(--border)] text-[var(--dim)]"}`}
                        >
                          🪙 {item.price} coin দিয়ে কেনো
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </section>

        <section aria-label="Route-এর সব stop" className="glass-card mt-6 rounded-[2rem] p-5">
          <h2 className="font-display text-2xl font-bold">🗺 পুরো route</h2>
          <ol className="mt-3 flex flex-wrap items-center gap-1.5">
            {STOPS.map((s, i) => (
              <li key={s.name} className="flex items-center gap-1.5">
                <span className={`rounded-full px-2.5 py-1 text-sm font-semibold ${s.name === "Engineering College" ? "bg-[#0e7c86] text-white" : s.name === "লঞ্চঘাট" || s.name === "চরকাউয়া" ? "bg-[#bfe6e9] text-[#084a51]" : "bg-[var(--bg)]"}`}>{s.name}</span>
                {i < STOPS.length - 1 && <span aria-hidden className="text-[var(--dim)]">→</span>}
              </li>
            ))}
          </ol>
          <ul className="mt-4 grid gap-2 font-medium sm:grid-cols-2">
            <li className="rounded-2xl bg-[var(--bg)] p-3">🛺 নথুল্লাবাদ → লঞ্চঘাট: ভ্যান ৩০, রিক্সা ৬০ — দরকষাকষিতে উরুম ধুরুম, শেষে ৫০! মাঝে BM College, জেলখানা মোড়, নতুন বাজার, সদর রোড, কাকলীর মোড় — প্রতিটা stoppage-এ ঘোষণা! 📍</li>
            <li className="rounded-2xl bg-[var(--bg)] p-3">⛵ লঞ্চঘাট → চরকাউয়া: মাত্র ৫ টাকার ট্রলার, আর ট্রলারটা তুমিই চালাবে — ◀ ▶ পাশে সরাও, ⬆ জোরে, ⬇ আস্তে! পাশে আরও ট্রলার ঘুরবে 😂</li>
            <li className="rounded-2xl bg-[var(--bg)] p-3">🎓 চরকাউয়া → College: ভ্যানে student ভাড়া দিনে ২০, রাতে ৩০ (গ্যাঞ্জামে ৫ কম), রিক্সায় ৫০! জিরো পয়েন্ট, দিনারের পোল, দুর্গাপুর হাট হয়ে যাবে।</li>
            <li className="rounded-2xl bg-[var(--bg)] p-3">🏫 Video-র mapping-এ 3D campus — brick gate, guardhouse, fence, paved pathway, lawn, Dept. of EEE & Engineering, Multipurpose Building, Naval Architecture & Marine, Girls Hall, Boys Hall, Library, canteen, পুকুর, মাঠ আর সব জায়গায় student! CT, quiz, আন্দোলন, চায়ের আড্ডা।</li>
            <li className="rounded-2xl bg-[var(--bg)] p-3">🚶 Campus থেকে বের হয়ে হেঁটে (ফ্রি), ভ্যানে (সাহেবেরহাট ১০ টাকা, লাহারহাট ২৫ টাকা) বা রিক্সায় (৬০ টাকা) — রায়পুরা, চরপত্তনিয়া, মোল্লারহাওলা, সাহেবেরহাট, টুঙ্গিবাড়িয়া হয়ে ফেরিঘাট!</li>
            <li className="rounded-2xl bg-[var(--bg)] p-3">⏱ পুরো game শেষ করতে কমপক্ষে ৫ মিনিট লাগবে। গর্ত আর গরু-ছাগল খুব কম, রাস্তায় গাড়ি-রিক্সা বেশি। গাড়ি-রিক্সা-অটোতে ধাক্কা দিলেই point আর সামনে ভেঙে যাওয়ার animation 💥, বাস-ট্রাক/প্রাণীর গায়ে লাগলে point কাটা! Low / Medium / Hard — ৩ format-এই খেলা যাবে!</li>
            <li className="rounded-2xl bg-[#fff3d6] p-3 text-[#6b4e00]">🍯 Honey Nut mission: হাঁটতে হাঁটতে আর রিক্সায় উঠে tired হয়ে যাবে, energy কমতে থাকবে। রাস্তায় Honey Nut-এর jar খুঁজে lane বদলে ধরো — খেলেই শক্তি আসবে আর +60 point! Energy শেষ হলে গতি অর্ধেক, তখন শুধু একটাই কথা: “ওই Honey Nut কই রে!” 😂</li>
            <li className="rounded-2xl bg-[#ffe3d6] p-3 text-[#7a2d12] sm:col-span-2">❤️ মোট ১০টা life! 💥 গাড়ি-রিক্সা-অটো ভাঙলে point পাবে, কিন্তু সব মিলিয়ে গাড়িতে ৩টা ধাক্কা = ১ life শেষ · 🚌 বাস-ট্রাকে লাগলে point কাটা · 🐄 প্রাণীর গায়ে লাগলে point কাটা, ১০টায় ১.৫ life শেষ · 🏫 campus-এ মার খেলে ১ life শেষ। Life শেষ মানেই game over! 💀</li>
          </ul>
        </section>

        {isOwner && (
          <section aria-label="Owner comment inbox" className="glass-card mt-6 rounded-[2rem] p-5">
            <h2 className="font-display text-2xl font-bold">🔒 তোমার private comment inbox</h2>
            <p className="mt-1 text-sm text-[var(--dim)]">খেলোয়াড়দের comment শুধু তুমিই দেখতে পারো, public না।</p>
            {inbox.isPending ? (
              <p className="mt-2 text-[var(--dim)]">Comment লোড হচ্ছে…</p>
            ) : inbox.isError ? (
              <p className="mt-2 text-[var(--dim)]">Inbox এখন লোড হলো না।</p>
            ) : inbox.data && !inbox.data.authorized ? (
              <p className="mt-2 text-[var(--dim)]">Commentগুলো private — owner key ঠিক থাকলেই এখানে দেখবে।</p>
            ) : (inbox.data?.comments.length ?? 0) === 0 ? (
              <p className="mt-2 text-[var(--dim)]">এখনো কেউ comment পাঠায়নি। Game শেষ করে কেউ পাঠালেই এখানে আসবে।</p>
            ) : (
              <ul className="mt-3 grid gap-3">
                {inbox.data?.comments.map((c) => (
                  <li key={c.id} className="rounded-2xl bg-[var(--bg)] p-4">
                    <p className="font-bold">{c.name} <span className="text-sm font-medium text-[var(--dim)]">· {new Date(c.createdAt).toLocaleString()}{c.score !== null ? ` · score ${c.score}` : ""}</span></p>
                    {c.message && <p className="mt-1 whitespace-pre-wrap">{c.message}</p>}
                    <button type="button" onClick={() => deleteComment.mutate(c.id)} className="mt-2 rounded-full border-2 border-[var(--border)] px-3 py-1 text-sm font-bold">
                      🗑 মুছে ফেলো
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}


        <section aria-label="Leaderboard" className="glass-card mt-6 rounded-[2rem] p-5">
          <h2 className="font-display text-2xl font-bold">🏅 Leaderboard</h2>
          <p className="mt-1 text-sm text-[var(--dim)]">🔄 Game শেষ হলেই score নিজে নিজেই এখানে আসবে — load করা লাগবে না!</p>
          {leaderboard.isPending ? (
            <p className="mt-2 text-[var(--dim)]">Score লোড হচ্ছে…</p>
          ) : leaderboard.isError ? (
            <p className="mt-2 text-[var(--dim)]">Leaderboard এখন লোড হলো না, পরে আবার দেখো।</p>
          ) : scores.length === 0 ? (
            <p className="mt-2 text-[var(--dim)]">এখনো কেউ লাহারহাট পৌঁছায়নি 😂 প্রথম score তোমারই হোক!</p>
          ) : (
            <ol className="mt-3 grid gap-2">
              {scores.map((s, i) => (
                <li key={s.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl bg-[var(--bg)] px-4 py-2.5">
                  <span className="font-display text-xl font-extrabold text-[#e4572e]">#{i + 1}</span>
                  <span className="font-bold">{s.name}</span>
                  <span className="text-sm text-[var(--dim)]">
                     {s.playerType === "cr" ? `📋 CR (বিনা পয়সায় খাটা কামলা) Batch ${s.batch ?? "-"} · ${s.dept ?? ""}` : s.playerType === "student" ? `BEC Batch ${s.batch ?? "-"} · ${s.dept ?? ""}` : "Guest"} · {s.mode === "day" ? "☀️ দিন" : "🌙 রাত"} · ⏱ {fmtTime(s.timeSeconds)} · ৳{s.takaLeft} বাকি
                  </span>
                  <span className="font-display ml-auto text-xl font-extrabold text-[#0e7c86]">{s.score}</span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <footer aria-label="Game maker credit" className="hero-banner mt-6 overflow-hidden rounded-[2rem] px-5 py-7 text-white">
          <div className="text-center">
            <div className="min-w-0">
              <p className="text-2xl" aria-hidden>
                <span className="floaty inline-block">🎮</span>{" "}
                <span className="floaty-slow inline-block">⚡</span>{" "}
                <span className="floaty inline-block">🏆</span>
              </p>
              <p className="mt-2 text-sm font-bold tracking-wide text-white/85 uppercase">This game is made by</p>
              <p className="font-display title-shine mt-1 text-2xl leading-tight font-extrabold sm:text-4xl">
                Sk. Md. Wali Ullah Bulon
              </p>
              <p className="mt-3 flex flex-wrap items-center justify-center gap-2">
                <span className="rounded-full bg-white/20 px-4 py-1.5 font-bold ring-1 ring-white/50">🎓 Batch 04</span>
                <span className="rounded-full bg-white/20 px-4 py-1.5 font-bold ring-1 ring-white/50">⚡ Department: EEE</span>
              </p>
              <p className="mx-auto mt-4 max-w-md font-semibold text-white/90">
                📸 Campus-এর ছবি/ভিডিও পাঠাতে চাইলে Google Drive form-এ upload করো, অথবা Messenger-এ সরাসরি আমাকে পাঠাও — game-এ ওই জায়গাটা আরও সুন্দর করে বানাবো!
              </p>
              <div className="mx-auto max-w-md">
                <OwnerContactButtons />
              </div>
            </div>
          </div>
          <div className="road-strip mx-auto mt-5 max-w-md" aria-hidden />
          <p className="font-display mt-4 text-center text-lg font-bold text-white">
            🤖 And full credit goes to <span className="text-[#ffe9a8]">Muse AI</span> ✨
          </p>
        </footer>

      </main>
    </div>
  );
}

// ---------------- canvas drawing ----------------

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawPerson(
  ctx: CanvasRenderingContext2D,
  x: number, groundY: number, opts: {
    shirt: string; skin: string; pants: string; phase: number; facing: number;
    kind: CharId | "npc" | "escort"; moving: boolean; scale?: number; wave?: boolean;
  },
) {
  const s = opts.scale ?? 1;
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(opts.facing * s, s);
  const swing = opts.moving ? Math.sin(opts.phase) * 13 : 0;
  // legs
  ctx.strokeStyle = opts.pants;
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(swing, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(-swing, -2); ctx.stroke();
  // body
  ctx.fillStyle = opts.shirt;
  rr(ctx, -13, -68, 26, 38, 9); ctx.fill();
  if (opts.kind === "teacher") {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.moveTo(-6, -68); ctx.lineTo(6, -68); ctx.lineTo(0, -44); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#b3261e"; rr(ctx, -2.5, -64, 5, 18, 2); ctx.fill();
  }
  // arms
  ctx.strokeStyle = opts.shirt;
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(-swing * 0.8 + 4, -36); ctx.stroke();
  if (opts.wave) {
    const w = Math.sin(opts.phase * 3) * 9;
    ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(16 + w, -88); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(swing * 0.8 + 4, -36); ctx.stroke();
  }
  // head
  ctx.fillStyle = opts.skin;
  ctx.beginPath(); ctx.arc(2, -80, 13, 0, Math.PI * 2); ctx.fill();
  // eye + smile
  ctx.fillStyle = "#222";
  ctx.beginPath(); ctx.arc(8, -82, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#222"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(6, -76, 4.5, 0.15 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  if (opts.kind === "studentGirl") {
    ctx.fillStyle = "#7b2d8b";
    ctx.beginPath(); ctx.arc(0, -82, 16, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    rr(ctx, -17, -84, 10, 34, 5); ctx.fill();
  } else if (opts.kind === "rickshawHero") {
    ctx.fillStyle = "#e4572e";
    rr(ctx, -12, -95, 28, 9, 4); ctx.fill();
    rr(ctx, -14, -90, 7, 16, 3); ctx.fill();
  } else if (opts.kind === "teacher") {
    ctx.fillStyle = "#333";
    ctx.beginPath(); ctx.arc(0, -86, 13, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#222"; ctx.lineWidth = 1.8;
    ctx.strokeRect(3, -88, 11, 9);
  } else {
    ctx.fillStyle = "#222";
    ctx.beginPath(); ctx.arc(0, -85, 13, Math.PI * 1.02, Math.PI * 2.02); ctx.fill();
  }
  if (opts.kind === "student" || opts.kind === "studentGirl" || opts.kind === "escort") {
    ctx.fillStyle = "#f2b705";
    rr(ctx, -24, -64, 12, 30, 5); ctx.fill();
  }
  ctx.restore();
}

function drawHead(ctx: CanvasRenderingContext2D, kind: CharId | "npc", skin: string, ducking: boolean) {
  const hy = ducking ? -48 : -66;
  const hx = ducking ? 14 : 2;
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(hx, hy, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#222";
  ctx.beginPath(); ctx.arc(hx + 6, hy - 2, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#222"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(hx + 4, hy + 4, 4.5, 0.15 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  if (kind === "studentGirl") {
    ctx.fillStyle = "#7b2d8b";
    ctx.beginPath(); ctx.arc(hx - 2, hy - 2, 16, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    rr(ctx, hx - 19, hy - 4, 10, 34, 5); ctx.fill();
  } else if (kind === "rickshawHero") {
    ctx.fillStyle = "#e4572e";
    rr(ctx, hx - 14, hy - 15, 28, 9, 4); ctx.fill();
    rr(ctx, hx - 16, hy - 10, 7, 16, 3); ctx.fill();
  } else if (kind === "teacher") {
    ctx.fillStyle = "#333";
    ctx.beginPath(); ctx.arc(hx - 2, hy - 6, 13, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#222"; ctx.lineWidth = 1.8;
    ctx.strokeRect(hx + 1, hy - 8, 11, 9);
  } else {
    ctx.fillStyle = "#222";
    ctx.beginPath(); ctx.arc(hx - 2, hy - 5, 13, Math.PI * 1.02, Math.PI * 2.02); ctx.fill();
  }
}

// Passenger sitting on the seat: dangling swinging legs, one hand holding the
// rail, scarf/hair fluttering in the wind, body bouncing with the road.
function drawSeated(
  ctx: CanvasRenderingContext2D, x: number, seatY: number,
  opts: { shirt: string; skin: string; pants: string; kind: CharId; now: number; moving: boolean; ducking: boolean; scale?: number },
) {
  ctx.save();
  ctx.translate(x, seatY);
  ctx.scale(opts.scale ?? 1, opts.scale ?? 1);
  const bounce = opts.moving ? Math.abs(Math.sin(opts.now / 95)) * -3.2 : Math.sin(opts.now / 500) * 1;
  ctx.translate(0, bounce);
  if (opts.ducking) ctx.rotate(0.38);
  const dangle = opts.moving ? Math.sin(opts.now / 130) * 9 : 2;
  // dangling legs from the seat edge
  ctx.strokeStyle = opts.pants; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(2, -6); ctx.lineTo(16, 4); ctx.lineTo(16 + dangle, 26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-4, -6); ctx.lineTo(9, 6); ctx.lineTo(9 - dangle, 27); ctx.stroke();
  // shoes
  ctx.fillStyle = "#263238";
  ctx.beginPath(); ctx.arc(18 + dangle, 27, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(11 - dangle, 28, 5, 0, Math.PI * 2); ctx.fill();
  // torso leaning back on the seat
  ctx.fillStyle = opts.shirt;
  rr(ctx, -14, -52, 27, 48, 10); ctx.fill();
  if (opts.kind === "teacher") {
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.moveTo(-6, -52); ctx.lineTo(7, -52); ctx.lineTo(0, -30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#b3261e"; rr(ctx, -2.5, -48, 5, 16, 2); ctx.fill();
  }
  if (opts.kind === "student" || opts.kind === "studentGirl") {
    ctx.fillStyle = "#f2b705"; rr(ctx, -25, -48, 12, 30, 5); ctx.fill(); // backpack on lap-side
  }
  // arm holding the side rail + other arm waving when fast
  ctx.strokeStyle = opts.shirt; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(2, -44); ctx.lineTo(20, -18); ctx.stroke();
  if (opts.moving && !opts.ducking) {
    const w = Math.sin(opts.now / 110) * 8;
    ctx.beginPath(); ctx.moveTo(-6, -44); ctx.lineTo(-20 + w * 0.4, -70 + w); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(-6, -44); ctx.lineTo(10, -16); ctx.stroke();
  }
  // fluttering scarf in the wind
  ctx.strokeStyle = "#e4572e"; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-8, -58);
  ctx.quadraticCurveTo(-30, -62 + Math.sin(opts.now / 90) * 6, -44, -52 + Math.sin(opts.now / 70) * 9);
  ctx.stroke();
  drawHead(ctx, opts.kind, opts.skin, opts.ducking);
  ctx.restore();
}

// Driver in front, legs pedaling in circles, leaning into the ride.
function drawPedaler(
  ctx: CanvasRenderingContext2D, x: number, seatY: number,
  opts: { shirt: string; skin: string; pants: string; kind: CharId | "npc"; now: number; moving: boolean },
) {
  ctx.save();
  ctx.translate(x, seatY);
  const pedal = opts.moving ? opts.now / 85 : 0.6;
  ctx.strokeStyle = opts.pants; ctx.lineWidth = 8; ctx.lineCap = "round";
  for (const off of [0, Math.PI]) {
    const px = Math.cos(pedal + off) * 15;
    const py = 34 + Math.sin(pedal + off) * 13;
    ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(12, 16); ctx.lineTo(px, py); ctx.stroke();
  }
  ctx.fillStyle = opts.shirt;
  rr(ctx, -13, -50, 26, 48, 10); ctx.fill();
  ctx.strokeStyle = opts.shirt; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(4, -42); ctx.lineTo(26, -24); ctx.stroke(); // to handlebar
  ctx.beginPath(); ctx.moveTo(-4, -42); ctx.lineTo(20, -20); ctx.stroke();
  drawHead(ctx, opts.kind, opts.skin, false);
  ctx.restore();
}

function drawWheel(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, spin: number) {
  const rr2 = Math.max(1.2, r);
  ctx.fillStyle = "#222";
  ctx.beginPath(); ctx.arc(x, y, rr2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8e8e8";
  ctx.beginPath(); ctx.arc(x, y, Math.max(0.6, rr2 - 3.5), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#888"; ctx.lineWidth = 2;
  const spoke = Math.max(0.5, rr2 - 4);
  for (let i = 0; i < 4; i++) {
    const a = spin + (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(x - Math.cos(a) * spoke, y - Math.sin(a) * spoke);
    ctx.lineTo(x + Math.cos(a) * spoke, y + Math.sin(a) * spoke);
    ctx.stroke();
  }
  ctx.fillStyle = "#444";
  ctx.beginPath(); ctx.arc(x, y, Math.min(3.5, rr2 * 0.4), 0, Math.PI * 2); ctx.fill();
}

// The player rides ON the vehicle: passenger seat at the back, driver pedaling
// in front. x = vehicle centre, groundY = road surface under the wheels.
// the polapan who always pile onto the van bench together
const VAN_POLAPAN: { shirt: string; skin: string; pants: string; kind: CharId }[] = [
  { shirt: "#e4572e", skin: "#8d5524", pants: "#263238", kind: "student" },
  { shirt: "#7b2d8b", skin: "#e0ac69", pants: "#37474f", kind: "studentGirl" },
  { shirt: "#2e7d32", skin: "#c68642", pants: "#263238", kind: "student" },
  { shirt: "#283593", skin: "#e0ac69", pants: "#37474f", kind: "studentGirl" },
];

function drawVehicle(
  ctx: CanvasRenderingContext2D, kind: "van" | "rickshaw", x: number, groundY: number, now: number,
  passenger: { shirt: string; skin: string; pants: string; kind: CharId } | null,
  moving: boolean, ducking: boolean, scale = 1, paint?: string | null,
) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  const bob = moving ? Math.sin(now / 80) * 1.8 : 0;
  const tilt = moving ? Math.sin(now / 160) * 0.012 : 0;
  ctx.translate(0, bob);
  ctx.rotate(tilt);
  const spin = x / 13;
  if (kind === "rickshaw") {
    // canopy hood over the passenger seat (shop theke kena colour thakle setai)
    ctx.fillStyle = paint ?? "#f2b705";
    ctx.beginPath(); ctx.arc(-34, -58, 42, Math.PI * 0.98, Math.PI * 1.98); ctx.fill();
    ctx.fillStyle = paint ? "#ffffff" : "#e4572e";
    ctx.globalAlpha = paint ? 0.35 : 1;
    ctx.beginPath(); ctx.arc(-34, -58, 42, Math.PI * 1.25, Math.PI * 1.55); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#8d5524"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-72, -56); ctx.lineTo(-66, -26); ctx.moveTo(2, -62); ctx.lineTo(0, -30); ctx.stroke();
    // passenger seat + backrest
    ctx.fillStyle = paint ?? "#7b2d8b"; rr(ctx, -70, -40, 62, 16, 6); ctx.fill();
    ctx.fillStyle = paint ?? "#9b3db0"; rr(ctx, -74, -72, 14, 40, 6); ctx.fill();
    ctx.fillStyle = paint ?? "#e4572e"; rr(ctx, -70, -28, 62, 8, 4); ctx.fill();
    // frame to the driver's cycle
    ctx.strokeStyle = "#333"; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(-8, -30); ctx.lineTo(38, -46); ctx.lineTo(52, -14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(38, -46); ctx.lineTo(66, -58); ctx.stroke(); // handlebar stem
    ctx.beginPath(); ctx.moveTo(56, -62); ctx.lineTo(76, -58); ctx.stroke(); // handlebar
    ctx.fillStyle = "#5b4a2f"; rr(ctx, 26, -54, 24, 8, 4); ctx.fill(); // driver saddle
    drawWheel(ctx, -48, -13, 14, spin);
    drawWheel(ctx, 58, -13, 14, spin);
    if (passenger) drawSeated(ctx, -38, -38, { ...passenger, now, moving, ducking });
    drawPedaler(ctx, 38, -50, { shirt: "#f2b705", skin: "#8d5524", pants: "#2e7d32", kind: "rickshawHero", now, moving });
    // bell + headlamp
    ctx.fillStyle = "#ffd93b"; ctx.beginPath(); ctx.arc(70, -52, 5, 0, Math.PI * 2); ctx.fill();
  } else {
    // van: long bench packed with polapan + the player, cycle front for the driver
    ctx.fillStyle = "#8d5524"; rr(ctx, -104, -36, 132, 11, 4); ctx.fill();
    ctx.fillStyle = "#0e7c86"; rr(ctx, -98, -52, 112, 18, 7); ctx.fill(); // bench cushion
    ctx.fillStyle = "#0a5d64"; rr(ctx, -104, -80, 13, 42, 6); ctx.fill(); // backrest
    ctx.strokeStyle = "#6d4c2f"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-96, -84); ctx.lineTo(-90, -36); ctx.moveTo(8, -84); ctx.lineTo(10, -36); ctx.stroke();
    // canopy over the whole bench
    ctx.fillStyle = "#e4572e";
    ctx.beginPath(); ctx.arc(-44, -82, 58, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f2b705";
    ctx.beginPath(); ctx.arc(-44, -82, 58, Math.PI * 1.3, Math.PI * 1.6); ctx.fill();
    // frame + handlebar + saddle
    ctx.strokeStyle = "#333"; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(22, -32); ctx.lineTo(44, -48); ctx.lineTo(58, -14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(44, -48); ctx.lineTo(70, -60); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(60, -64); ctx.lineTo(80, -60); ctx.stroke();
    ctx.fillStyle = "#5b4a2f"; rr(ctx, 32, -56, 24, 8, 4); ctx.fill();
    drawWheel(ctx, -78, -13, 14, spin);
    drawWheel(ctx, 64, -13, 14, spin);
    // polapan first (slightly smaller, bouncing out of sync), player in the middle
    const seats = [-84, -64, -20, 0];
    VAN_POLAPAN.forEach((p, i) => {
      drawSeated(ctx, seats[i] ?? -84, -50, { ...p, now: now + i * 170, moving, ducking: false, scale: 0.82 });
    });
    if (passenger) drawSeated(ctx, -42, -50, { ...passenger, now, moving, ducking });
    drawPedaler(ctx, 44, -52, { shirt: "#e4572e", skin: "#8d5524", pants: "#5b4a8a", kind: "npc", now, moving });
    ctx.fillStyle = "#ffd93b"; ctx.beginPath(); ctx.arc(74, -54, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// ---- realistic-look helpers (Instagram reel-er idea gula 2D canvas-e) ----
// Procedural instancing: ek-i gachh/dokan/manush hajar copy bosiye rasta
// bhorano. PBR texture: it/asphalt/morche/kather gaye chhoto chhoto dag.
// Planar reflection: veja rastay alo/garir protichhobi. Emissive bloom:
// raate signboard/janala/lamp jole otha. Volumetric light/fog, color
// grading, soft shadow, dusk sky, wind grass + falling leaves.
interface DrawCfg { mode: Mode; charId: CharId; playerType: PlayerType; name: string; view: ViewMode; rain: boolean; shirt?: string | null; rickshawColor?: string | null; ledColor?: string | null }

// Shop theke kena LED: payer niche rongin glow (rainbow hole rong bodlay)
function ledGlow(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, color: string, now: number) {
  const c = color === "rainbow" ? `hsl(${Math.floor(now / 14) % 360} 95% 62%)` : color;
  ctx.save();
  ctx.globalAlpha = 0.55 + Math.sin(now / 160) * 0.15;
  const grad = ctx.createRadialGradient(x, y, 2, x, y, rx);
  grad.addColorStop(0, c);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, rx * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function hash01(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function softShadow(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, alpha = 0.26) {
  const grad = ctx.createRadialGradient(x, y, 2, x, y, rx);
  grad.addColorStop(0, `rgba(10,30,35,${alpha})`);
  grad.addColorStop(0.65, `rgba(10,30,35,${alpha * 0.55})`);
  grad.addColorStop(1, "rgba(10,30,35,0)");
  ctx.fillStyle = grad;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.22);
  ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function brickTexture(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, seed: number) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.strokeStyle = "rgba(90,50,35,0.20)";
  ctx.lineWidth = 1;
  for (let by = y + 9; by < y + h; by += 11) {
    ctx.beginPath(); ctx.moveTo(x, by); ctx.lineTo(x + w, by); ctx.stroke();
    const off = ((by / 11 + seed) % 2) * 14;
    for (let bx = x + off; bx < x + w; bx += 28) {
      ctx.beginPath(); ctx.moveTo(bx, by - 11); ctx.lineTo(bx, by); ctx.stroke();
    }
  }
  ctx.fillStyle = "rgba(70,45,30,0.16)";
  for (let i = 0; i < 14; i++) {
    ctx.fillRect(x + hash01(seed * 31 + i) * w, y + hash01(seed * 57 + i) * h, 3 + hash01(i + seed) * 7, 2.5);
  }
  ctx.restore();
}

function rustSpots(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, seed: number) {
  ctx.fillStyle = "rgba(122,62,28,0.5)";
  for (let i = 0; i < 9; i++) {
    const rx = x + hash01(seed * 13 + i * 3) * w;
    const ry = y + h * 0.45 + hash01(seed * 29 + i) * h * 0.5;
    ctx.beginPath(); ctx.ellipse(rx, ry, 2 + hash01(i + seed) * 5, 1.4 + hash01(i * 7 + seed) * 3, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "rgba(40,40,40,0.35)";
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) {
    const sx = x + hash01(seed * 41 + i) * w;
    const sy = y + hash01(seed * 53 + i) * h * 0.7;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 12 + hash01(i + seed * 3) * 20, sy + 3); ctx.stroke();
  }
}

function woodPlanks(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.strokeStyle = "rgba(70,45,20,0.45)";
  ctx.lineWidth = 1.4;
  for (let px = x + 14; px < x + w; px += 15) {
    ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px, y + h); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255,225,180,0.35)";
  ctx.beginPath(); ctx.moveTo(x, y + 2); ctx.lineTo(x + w, y + 2); ctx.stroke();
}

function glowDot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, alpha = 0.55) {
  const grad = ctx.createRadialGradient(x, y, 1, x, y, r);
  grad.addColorStop(0, color);
  grad.addColorStop(1, "rgba(255,217,59,0)");
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Honey Nut jar (owner): rastay khujte hobe, khele sokti asbe.
function drawHoneyJar(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, now: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(Math.sin(now / 280 + x) * 0.12);
  glowDot(ctx, 0, 0, 34, "rgba(255,183,3,0.9)", 0.55);
  // jar body (amber honey)
  const grad = ctx.createLinearGradient(0, -18, 0, 22);
  grad.addColorStop(0, "#ffb703");
  grad.addColorStop(0.55, "#fb8500");
  grad.addColorStop(1, "#dc6803");
  ctx.fillStyle = grad;
  rr(ctx, -17, -14, 34, 38, 9); ctx.fill();
  ctx.strokeStyle = "rgba(122,45,18,0.65)"; ctx.lineWidth = 2.4;
  rr(ctx, -17, -14, 34, 38, 9); ctx.stroke();
  // lid
  ctx.fillStyle = "#7a2d12";
  rr(ctx, -14, -24, 28, 11, 4); ctx.fill();
  ctx.fillStyle = "#f2b705";
  ctx.fillRect(-14, -17, 28, 3);
  // label
  ctx.fillStyle = "#fffdf4";
  rr(ctx, -14, -4, 28, 20, 5); ctx.fill();
  ctx.fillStyle = "#7a2d12";
  ctx.font = '800 8.5px "Baloo Da 2", sans-serif'; ctx.textAlign = "center";
  ctx.fillText("HONEY", 0, 4);
  ctx.fillText("NUT", 0, 13);
  // nuts on top + shine
  ctx.fillStyle = "#8d5524";
  for (const nx of [-9, 0, 9]) { ctx.beginPath(); ctx.ellipse(nx, -27, 5, 4, 0.4, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  rr(ctx, -13, -10, 6, 26, 3); ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#7a2d12";
  ctx.font = `800 ${Math.max(11, 15 * scale)}px "Hind Siliguri", sans-serif`; ctx.textAlign = "center";
  ctx.fillText("🍯 Honey Nut!", x, y - 38 * scale);
}

// Venge jawa animation samne (owner): starburst + crack + label.
function drawBreakFx(ctx: CanvasRenderingContext2D, x: number, y: number, label: string, scale: number, now: number, startedAt: number) {
  const age = Math.min(1, (now - startedAt) / 220);
  const pop = 0.5 + age * 0.65;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * pop, scale * pop);
  ctx.rotate(Math.sin(now / 45) * 0.05);
  // starburst
  ctx.fillStyle = "rgba(255,217,59,0.92)";
  ctx.strokeStyle = "#b3261e"; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * Math.PI * 2;
    const rad = i % 2 === 0 ? 58 : 34;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad * 0.72;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // crack lines
  ctx.strokeStyle = "rgba(38,50,56,0.85)"; ctx.lineWidth = 2.4;
  for (const [cx, cy] of [[-38, -18], [30, -26], [42, 14], [-30, 22], [4, -34]] as const) {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cx, cy); ctx.lineTo(cx * 0.7, cy * 1.25); ctx.stroke();
  }
  ctx.fillStyle = "#b3261e";
  ctx.font = '800 17px "Baloo Da 2", sans-serif'; ctx.textAlign = "center";
  ctx.fillText("💥 ভেঙে গেল!", 0, 6);
  ctx.restore();
  ctx.font = `800 ${Math.max(12, 18 * scale)}px "Hind Siliguri", sans-serif`; ctx.textAlign = "center";
  const tw = ctx.measureText(label).width + 26;
  ctx.fillStyle = "rgba(179,38,30,0.94)";
  rr(ctx, x - tw / 2, y - 92 * scale, tw, 32 * scale, 16 * scale); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.fillText(label, x, y - 92 * scale + 22 * scale);
}

function drawSide(
  ctx: CanvasRenderingContext2D,
  g: GameState,
  cfg: DrawCfg,
  now: number,
) {
  const night = cfg.mode === "night";
  // vision a bit further back: the whole world is drawn slightly zoomed out,
  // so more road ahead (bus/gari/goat/andolon) is visible before it reaches you
  // Character chhoto, camera pichone: samner rasta onekta dekha jay.
  // Campus-er vitore aro zoom-out wide view, jate building/gate/andolon
  // sob ekshathe chokhe pore.
  const inCampusSide = g.entered && !g.exitedCampus;
  const VIEW = inCampusSide ? 0.40 : 0.62; // campus-e boro wide view (owner: view choto hoye gese)
  const VW = W / VIEW;
  const anchor = inCampusSide ? (g.dir === 1 ? 0.38 : 0.62) : 0.27;
  const camX = Math.max(0, Math.min(FINISH_X + 200 - VW, g.x - VW * anchor));
  const shake = now < g.fightUntil ? (Math.random() - 0.5) * 7 : 0;

  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  if (night) { sky.addColorStop(0, "#0d1430"); sky.addColorStop(0.55, "#24365e"); sky.addColorStop(1, "#4a3a6b"); }
  else { sky.addColorStop(0, "#3d9fd6"); sky.addColorStop(0.42, "#8fd8ec"); sky.addColorStop(0.72, "#f7d9a8"); sky.addColorStop(1, "#ffb877"); } // dusk sky, warm horizon
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  if (night) {
    ctx.fillStyle = "#fff8d6";
    for (let i = 0; i < 60; i++) {
      const sx = ((i * 173) % W + W) % W;
      const sy = (i * 97) % 190;
      ctx.globalAlpha = 0.5 + ((i * 31) % 50) / 100;
      ctx.fillRect(sx, sy, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(W - 90, 66, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2b3a63";
    ctx.beginPath(); ctx.arc(W - 76, 58, 26, 0, Math.PI * 2); ctx.fill();
  } else {
    const sunGlow = ctx.createRadialGradient(W - 90, 66, 10, W - 90, 66, 150);
    sunGlow.addColorStop(0, "rgba(255,217,59,0.85)");
    sunGlow.addColorStop(0.35, "rgba(255,183,71,0.38)");
    sunGlow.addColorStop(1, "rgba(255,183,71,0)");
    ctx.fillStyle = sunGlow;
    ctx.fillRect(W - 250, -90, 320, 320);
    ctx.fillStyle = "#ffd93b";
    ctx.beginPath(); ctx.arc(W - 90, 66, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff3b0";
    ctx.beginPath(); ctx.arc(W - 90, 66, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    for (let i = 0; i < 5; i++) {
      const cx = (((i * 260 - camX * 0.25 - now / 90) % (W + 220)) + W + 220) % (W + 220) - 110;
      const cy = 44 + (i % 3) * 34;
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.arc(cx + 24, cy + 4, 17, 0, Math.PI * 2); ctx.arc(cx - 24, cy + 5, 16, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // parallax hills + flying birds
  ctx.fillStyle = night ? "#1c2b47" : "#a9dfc5";
  for (let i = 0; i < 6; i++) {
    const hx = (((i * 340 - camX * 0.35) % (W + 420)) + W + 420) % (W + 420) - 210;
    ctx.beginPath(); ctx.arc(hx, GROUND + 16, 190, Math.PI, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = night ? "#8fa8c8" : "#33555a"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const bx = (((i * 230 - camX * 0.55 - now / 14) % (W + 160)) + W + 160) % (W + 160) - 80;
    const by = 58 + (i % 3) * 30 + Math.sin(now / 300 + i) * 6;
    const flap = Math.sin(now / 130 + i * 2) * 6;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by - flap); ctx.quadraticCurveTo(bx - 4, by + 3, bx, by);
    ctx.quadraticCurveTo(bx + 4, by + 3, bx + 13, by - flap);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(0, H * (1 - VIEW));
  ctx.scale(VIEW, VIEW);
  ctx.translate(-camX + shake, shake * 0.5);

  // Procedural instancing: ek-i gachh, dokan, bari, lamp, manush bar bar
  // copy bosiye puro rastata bhorano — prottekta ektu alada size/rong-e.
  for (let i = Math.max(0, Math.floor((camX - 300) / 172)); i * 172 < camX + VW + 300; i++) {
    const bx = i * 172 + 40 + hash01(i * 3) * 46;
    if (bx < camX - 220 || bx > camX + VW + 220) continue;
    if (inRiverZone(bx) || inCampusZone(bx)) continue; // river + campus
    const kindI = i % 4;
    if (kindI === 2) {
      // gachh, batashe dulche, niche norom chhaya
      const tx = bx + 40;
      const th = 52 + hash01(i * 7) * 34;
      softShadow(ctx, tx + 14, GROUND + 4, 44, 0.2);
      ctx.fillStyle = "#6d4c2f"; ctx.fillRect(tx - 4, GROUND - th + 18, 8, th - 18);
      ctx.fillStyle = night ? "#1d4a38" : ["#3d9970", "#2e8b57", "#57a773"][i % 3] ?? "#3d9970";
      const sway = Math.sin(now / 620 + tx) * 4;
      ctx.beginPath();
      ctx.arc(tx + sway, GROUND - th, 30, 0, Math.PI * 2);
      ctx.arc(tx - 23 + sway, GROUND - th + 19, 20, 0, Math.PI * 2);
      ctx.arc(tx + 23 + sway, GROUND - th + 19, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = night ? "rgba(120,220,170,0.25)" : "rgba(255,255,190,0.35)";
      ctx.beginPath(); ctx.arc(tx - 10 + sway, GROUND - th - 9, 15, 0, Math.PI * 2); ctx.fill();
    } else if (kindI === 3) {
      // lamp post: raate bloom + volumetric alor cone, veja rastay reflection
      const lx = bx + 30;
      ctx.strokeStyle = night ? "#9fb6c9" : "#546e7a"; ctx.lineWidth = 5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(lx, GROUND + 2); ctx.lineTo(lx, GROUND - 118); ctx.lineTo(lx + 24, GROUND - 126); ctx.stroke();
      ctx.fillStyle = night || cfg.rain ? "#ffd93b" : "#cfd8dc";
      ctx.beginPath(); ctx.arc(lx + 27, GROUND - 122, 7, 0, Math.PI * 2); ctx.fill();
      if (night || cfg.rain) {
        glowDot(ctx, lx + 27, GROUND - 122, 54, "rgba(255,217,59,0.85)", 0.6);
        const cone = ctx.createLinearGradient(0, GROUND - 122, 0, GROUND + 46);
        cone.addColorStop(0, "rgba(255,226,130,0.30)");
        cone.addColorStop(1, "rgba(255,226,130,0)");
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(lx + 27, GROUND - 122); ctx.lineTo(lx - 26, GROUND + 48); ctx.lineTo(lx + 84, GROUND + 48);
        ctx.closePath(); ctx.fill();
        // veja rastay alor lomba reflection
        const refl = ctx.createLinearGradient(0, GROUND - 20, 0, GROUND + 62);
        refl.addColorStop(0, "rgba(255,217,59,0.42)");
        refl.addColorStop(1, "rgba(255,217,59,0)");
        ctx.fillStyle = refl;
        ctx.fillRect(lx + 18, GROUND - 18, 18, 80);
      }
    } else {
      // bari / dokan: iter texture, chhad, janala (raate jole — bloom)
      const bh = 66 + hash01(i * 11) * 86;
      const bw = 78 + hash01(i * 5) * 30;
      softShadow(ctx, bx + bw / 2 + 12, GROUND + 4, bw * 0.62, 0.18);
      ctx.fillStyle = night ? "#22304f" : ["#f6c177", "#a8dadc", "#f4a6b7", "#c3e6a0", "#f9e2ae"][i % 5] ?? "#a8dadc";
      rr(ctx, bx, GROUND - bh, bw, bh, 6); ctx.fill();
      brickTexture(ctx, bx, GROUND - bh, bw, bh, i + 1);
      ctx.fillStyle = night ? "#31435f" : ["#b3543f", "#7a4a63", "#546e7a"][i % 3] ?? "#b3543f";
      ctx.beginPath();
      ctx.moveTo(bx - 6, GROUND - bh + 4); ctx.lineTo(bx + bw / 2, GROUND - bh - 22); ctx.lineTo(bx + bw + 6, GROUND - bh + 4);
      ctx.closePath(); ctx.fill();
      for (let wy = GROUND - bh + 14; wy < GROUND - 18; wy += 24) {
        for (let wx = bx + 11; wx < bx + bw - 16; wx += 24) {
          if ((wx + wy + i) % 3 === 0) continue;
          if (night) glowDot(ctx, wx + 5, wy + 6, 17, "rgba(255,217,59,0.8)", 0.5);
          ctx.fillStyle = night ? "#ffd93b" : "rgba(255,255,255,0.78)";
          ctx.fillRect(wx, wy, 11, 13);
        }
      }
      if (kindI === 1) {
        // dokaner signboard, raate emissive bloom
        const signs = ["চা স্টল", "হোটেল", "মুদি দোকান", "ফার্মেসি", "বই ঘর", "মোবাইল সার্ভিস"];
        ctx.fillStyle = ["#e4572e", "#0e7c86", "#7b2d8b", "#2e7d32"][i % 4] ?? "#e4572e";
        if (night) { ctx.save(); ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 18; }
        rr(ctx, bx + 4, GROUND - 44, bw - 8, 24, 5); ctx.fill();
        if (night) ctx.restore();
        ctx.fillStyle = "#ffffff";
        ctx.font = '800 14px "Hind Siliguri", sans-serif'; ctx.textAlign = "center";
        ctx.fillText(signs[i % signs.length] ?? "দোকান", bx + bw / 2, GROUND - 27);
        ctx.fillStyle = night ? "#ffd93b" : "#5b4a2f";
        rr(ctx, bx + bw / 2 - 13, GROUND - 18, 26, 18, 3); ctx.fill();
      }
    }
  }

  // ground / 3-lane road: sada lane line diye prottek lane clear
  ctx.fillStyle = night ? "#2e4638" : "#7bc950";
  ctx.fillRect(camX - 20, GROUND - 52, VW + 40, H - GROUND + 52);
  const roadGrad = ctx.createLinearGradient(0, GROUND - 46, 0, GROUND + 64);
  if (night) { roadGrad.addColorStop(0, "#2c313c"); roadGrad.addColorStop(0.5, "#3d434f"); roadGrad.addColorStop(1, "#2a2f38"); }
  else { roadGrad.addColorStop(0, "#6b7680"); roadGrad.addColorStop(0.5, "#59636d"); roadGrad.addColorStop(1, "#49525b"); }
  ctx.fillStyle = roadGrad;
  ctx.fillRect(camX - 20, GROUND - 46, VW + 40, 110);
  // asphalt texture: chhoto chhoto pathor-kuchi ar fatol
  ctx.fillStyle = night ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.16)";
  for (let sx = Math.floor(camX / 26) * 26; sx < camX + VW + 26; sx += 26) {
    for (let rI = 0; rI < 4; rI++) {
      const px = sx + hash01(sx * 0.7 + rI * 13) * 22;
      const py = GROUND - 40 + rI * 27 + hash01(sx + rI * 7) * 16;
      ctx.fillRect(px, py, 2.6, 1.8);
    }
  }
  ctx.strokeStyle = "rgba(20,24,28,0.35)"; ctx.lineWidth = 1.4;
  for (let cxI = Math.floor(camX / 340); cxI * 340 < camX + VW + 340; cxI++) {
    const cx0 = cxI * 340 + hash01(cxI * 9) * 160;
    const cy0 = GROUND - 26 + hash01(cxI * 4) * 66;
    ctx.beginPath();
    ctx.moveTo(cx0, cy0); ctx.lineTo(cx0 + 26, cy0 + 7); ctx.lineTo(cx0 + 44, cy0 + 3); ctx.lineTo(cx0 + 68, cy0 + 11);
    ctx.stroke();
  }
  // veja rastar sheen / planar reflection: akash ar surjer alo rastay jholkay
  const sheen = ctx.createLinearGradient(0, GROUND - 46, 0, GROUND + 64);
  sheen.addColorStop(0, cfg.rain ? "rgba(160,215,245,0.34)" : night ? "rgba(140,180,230,0.13)" : "rgba(255,214,150,0.20)");
  sheen.addColorStop(0.55, "rgba(255,255,255,0.05)");
  sheen.addColorStop(1, cfg.rain ? "rgba(120,190,230,0.22)" : "rgba(255,190,120,0.10)");
  ctx.fillStyle = sheen;
  ctx.fillRect(camX - 20, GROUND - 46, VW + 40, 110);
  // lane line: majher duto sada dash line, dhare holud edge line
  for (const ly of [GROUND - 15, GROUND + 15]) {
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    for (let x = Math.floor(camX / 86) * 86; x < camX + VW + 86; x += 86) ctx.fillRect(x, ly - 2.5, 46, 5);
  }
  ctx.fillStyle = "#ffd93b";
  ctx.fillRect(camX - 20, GROUND - 45, VW + 40, 4);
  ctx.fillRect(camX - 20, GROUND + 59, VW + 40, 4);
  // tomar lane-e halka sobuj alo, jate bujhte paro tumi kon lane-e acho
  ctx.fillStyle = "rgba(90,230,170,0.13)";
  ctx.fillRect(camX - 20, laneGroundY(g.lanePos) - 15, VW + 40, 30);
  // bipod warning: eki lane-e samne bus/truck thakle lane lal jholkay
  const danger = g.traffic.find((t) => t.kind !== "crow" && t.lane === g.lane && t.x - g.x > 60 && t.x - g.x < 1200 && !inCampusZone(g.x));
  if (danger && Math.sin(now / 130) > -0.25) {
    ctx.fillStyle = "rgba(230,50,40,0.20)";
    ctx.fillRect(g.x - 30, laneGroundY(g.lane) - 15, danger.x - g.x + 30, 30);
    ctx.font = '800 21px "Hind Siliguri", sans-serif'; ctx.textAlign = "center";
    ctx.fillStyle = "#ff3b30";
    ctx.fillText(`⚠️ ${TRAFFIC_LABEL[danger.kind]} এই lane-এ সামনে! lane বদলাও ◀ ▶`, (g.x + danger.x) / 2, laneGroundY(g.lane) - 64);
  }
  // rastar dhare batashe dola ghas ar ful (wind grass, instancing)
  for (let gx = Math.floor(camX / 34) * 34; gx < camX + VW + 34; gx += 34) {
    if (inRiverZone(gx)) continue;
    const swayG = Math.sin(now / 380 + gx * 0.09) * 4;
    ctx.strokeStyle = night ? "#2f6b4c" : "#3f9e4d"; ctx.lineWidth = 2.2; ctx.lineCap = "round";
    for (let b = -1; b <= 1; b++) {
      ctx.beginPath();
      ctx.moveTo(gx + b * 5, GROUND + 68);
      ctx.quadraticCurveTo(gx + b * 5 + swayG * 0.5, GROUND + 56, gx + b * 7 + swayG, GROUND + 46 - Math.abs(b) * 3);
      ctx.stroke();
    }
    if (hash01(gx * 0.31) > 0.72) {
      ctx.fillStyle = ["#ff8fab", "#ffd93b", "#ffffff"][Math.floor(hash01(gx) * 3)] ?? "#ffd93b";
      ctx.beginPath(); ctx.arc(gx + swayG, GROUND + 44, 3.4, 0, Math.PI * 2); ctx.fill();
    }
  }

  // campus ground tint + buildings
  if (camX + VW > GATE_X - 900 && camX < CAMPUS_END_X + 500) {
    ctx.fillStyle = night ? "rgba(43,179,192,0.16)" : "rgba(14,124,134,0.13)";
    ctx.fillRect(GATE_X - 40, 90, CAMPUS_END_X - GATE_X + 900, GROUND - 90 + 54);
    // main academic tower behind everything, AutoCAD-plan style campus
    ctx.fillStyle = night ? "#26395a" : "#dceef2";
    rr(ctx, 50500, GROUND - 330, 9500, 330, 12); ctx.fill();
    ctx.fillStyle = night ? "#ffd93b" : "#9fd3dd";
    for (let wy = GROUND - 282; wy < GROUND - 210; wy += 34) {
      for (let wx = 50600; wx < 59900; wx += 300) ctx.fillRect(wx, wy, 150, 20);
    }
    ctx.fillStyle = night ? "#cfe8ea" : "#33555a";
    ctx.font = '800 20px "Baloo Da 2", sans-serif';
    ctx.textAlign = "center";
    ctx.font = '800 52px "Baloo Da 2", sans-serif';
    ctx.fillText("🏫 Academic Building", 55250, GROUND - 348);
    // BEC logo college building-এর সামনের দেয়ালে, বড় করে
    loadBecImages();
    if (becEmblemImg && becEmblemImg.complete && becEmblemImg.naturalWidth > 0) {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(55250, GROUND - 248, 95, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#7a1220"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(55250, GROUND - 248, 95, 0, Math.PI * 2); ctx.stroke();
      ctx.drawImage(becEmblemImg, 55250 - 86, GROUND - 248 - 84, 172, 168);
    }
    // BEC logo-র বড় signboard college-এর সামনে, gate-এর আগেই রাস্তার পাশে
    ctx.fillStyle = "#6d4c2f";
    ctx.fillRect(47900, GROUND - 150, 18, 150);
    ctx.fillRect(48450, GROUND - 150, 18, 150);
    ctx.fillStyle = "#ffffff";
    rr(ctx, 47800, GROUND - 300, 760, 160, 14); ctx.fill();
    ctx.strokeStyle = "#7a1220"; ctx.lineWidth = 4;
    rr(ctx, 47800, GROUND - 300, 760, 160, 14); ctx.stroke();
    if (becLogoImg && becLogoImg.complete && becLogoImg.naturalWidth > 0) {
      ctx.drawImage(becLogoImg, 47830, GROUND - 282, 700, 124);
    } else {
      ctx.fillStyle = "#7a1220";
      ctx.font = '800 24px "Baloo Da 2", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("Barishal Engineering College", 48180, GROUND - 210);
    }
    // Shaheed Minar near the gate
    ctx.fillStyle = night ? "#e8eef5" : "#ffffff";
    ctx.fillRect(49680, GROUND - 150, 16, 150);
    ctx.fillRect(49710, GROUND - 190, 18, 190);
    ctx.fillRect(49742, GROUND - 150, 16, 150);
    ctx.fillStyle = "#b3261e";
    ctx.beginPath(); ctx.arc(49719, GROUND - 206, 15, 0, Math.PI * 2); ctx.fill();
    ctx.font = '700 13px "Hind Siliguri", sans-serif';
    ctx.fillStyle = night ? "#ffe9a8" : "#33555a";
    ctx.fillText("শহীদ মিনার", 49719, GROUND + 24);
    const buildings = [
      { x: 49900, label: "Dept. of EEE & Engineering", sub: "⚡ Circuit · Motor · Robot", color: "#0e7c86" },
      { x: 53900, label: "Multipurpose Building", sub: "🏗 CE · Bridge · Building", color: "#e4572e" },
      { x: 57900, label: "Library + Canteen", sub: "📚 বই আর ☕ চা", color: "#7b2d8b" },
    ];
    for (const b of buildings) {
      ctx.fillStyle = night ? "#31435f" : "#fff8e7";
      rr(ctx, b.x, GROUND - 270, 2400, 270, 10); ctx.fill();
      ctx.fillStyle = b.color;
      rr(ctx, b.x, GROUND - 270, 2400, 88, 10); ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = '800 66px "Baloo Da 2", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText(b.label, b.x + 1200, GROUND - 212);
      ctx.font = '600 44px "Hind Siliguri", sans-serif';
      ctx.fillStyle = night ? "#cfe8ea" : "#33555a";
      ctx.fillText(b.sub, b.x + 1200, GROUND - 148);
      ctx.fillStyle = night ? "#ffd93b" : "#bfe6e9";
      for (let wx = b.x + 140; wx < b.x + 2250; wx += 300) ctx.fillRect(wx, GROUND - 116, 150, 58);
      ctx.fillStyle = "#6d4c2f";
      rr(ctx, b.x + 1130, GROUND - 84, 140, 84, 6); ctx.fill();
      const dept = b.label.includes("EEE") ? "EEE" : b.label.includes("Multipurpose") ? "CE" : null;
      if (dept && g.stamps.includes(dept)) {
        ctx.fillStyle = "#2e9e4f";
        ctx.beginPath(); ctx.arc(b.x + 2280, GROUND - 300, 42, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.font = "800 24px sans-serif";
        ctx.fillText("✓", b.x + 2280, GROUND - 284);
      }
    }
    // gate arch
    ctx.fillStyle = "#0e7c86";
    ctx.fillRect(GATE_X - 190, GROUND - 260, 28, 260);
    ctx.fillRect(GATE_X + 160, GROUND - 260, 28, 260);
    rr(ctx, GATE_X - 270, GROUND - 330, 560, 82, 12); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = '800 21px "Baloo Da 2", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("Barishal Engineering", GATE_X + 11, GROUND - 292);
    ctx.fillText("College", GATE_X + 11, GROUND - 258);
    // gate-এর দুই পাশে BEC emblem
    if (becEmblemImg && becEmblemImg.complete && becEmblemImg.naturalWidth > 0) {
      for (const ex of [GATE_X - 230, GATE_X + 250]) {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(ex, GROUND - 289, 38, 0, Math.PI * 2); ctx.fill();
        ctx.drawImage(becEmblemImg, ex - 34, GROUND - 289 - 34, 68, 67);
      }
    }
    // teacher special
    drawPerson(ctx, TEACHER_X, GROUND + 6, { shirt: "#283593", skin: "#c68642", pants: "#37474f", phase: 0, facing: -1, kind: "teacher", moving: false, scale: 1.08 });
    ctx.font = '700 15px "Hind Siliguri", sans-serif';
    ctx.fillStyle = night ? "#ffe9a8" : "#283593";
    ctx.fillText("Teacher Special", TEACHER_X, GROUND - 112);
    if (!g.teacherBlessed) {
      ctx.fillStyle = "#f2b705";
      ctx.beginPath(); ctx.arc(TEACHER_X, GROUND - 132 + Math.sin(now / 240) * 4, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#4a3500"; ctx.font = "800 15px sans-serif";
      ctx.fillText("!", TEACHER_X, GROUND - 127 + Math.sin(now / 240) * 4);
    }
    // campus life: pond, field + football, canteen adda, polapan everywhere
    ctx.fillStyle = night ? "#1d4e6b" : "#57c4e5";
    ctx.beginPath(); ctx.ellipse(52500, GROUND + 42, 380, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(52500, GROUND + 42, 220 + Math.sin(now / 340) * 8, 12, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.font = '700 14px "Hind Siliguri", sans-serif'; ctx.textAlign = "center";
    ctx.fillStyle = night ? "#cfe8ea" : "#084a51";
    ctx.fillText("🌊 পুকুর", 52500, GROUND + 72);
    ctx.fillStyle = night ? "#1d4a38" : "#5cb85c";
    rr(ctx, 58900, GROUND + 26, 2600, 34, 12); ctx.fill();
    ctx.fillStyle = night ? "#cfe8ea" : "#14532d";
    ctx.fillText("⚽ খেলার মাঠ — 📣 হর্নে kick!", FIELD_X, GROUND + 72);
    if (!g.fieldDone) {
      const bx = FIELD_X + Math.sin(now / 500) * 6;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(bx, GROUND + 2, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#222";
      ctx.beginPath(); ctx.arc(bx - 4, GROUND - 2, 4, 0, Math.PI * 2); ctx.arc(bx + 6, GROUND + 5, 3.4, 0, Math.PI * 2); ctx.fill();
    }
    // canteen umbrellas + cha adda
    for (const ux of [58400, 59200]) {
      ctx.strokeStyle = "#6d4c2f"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(ux, GROUND + 8); ctx.lineTo(ux, GROUND - 58); ctx.stroke();
      ctx.fillStyle = ux === 58400 ? "#e4572e" : "#f2b705";
      ctx.beginPath(); ctx.arc(ux, GROUND - 56, 34, Math.PI, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = night ? "#ffe9a8" : "#7a2d12";
    ctx.fillText("☕ canteen আড্ডা", CANTEEN_X, GROUND - 100);
    // polapan groups strolling / adda-ing across the campus
    const campusKids: { x: number; shirt: string; skin: string; kind: CharId }[] = [
      { x: 49950, shirt: "#283593", skin: "#c68642", kind: "student" },
      { x: 50300, shirt: "#e4572e", skin: "#8d5524", kind: "student" },
      { x: 50650, shirt: "#0e7c86", skin: "#e0ac69", kind: "studentGirl" },
      { x: 50900, shirt: "#7b2d8b", skin: "#e0ac69", kind: "studentGirl" },
      { x: 51400, shirt: "#f2b705", skin: "#8d5524", kind: "student" },
      { x: 52100, shirt: "#2e7d32", skin: "#c68642", kind: "student" },
      { x: 53700, shirt: "#b3261e", skin: "#e0ac69", kind: "studentGirl" },
      { x: 54300, shirt: "#2e7d32", skin: "#c68642", kind: "student" },
      { x: 55600, shirt: "#283593", skin: "#8d5524", kind: "student" },
      { x: 56300, shirt: "#f2b705", skin: "#8d5524", kind: "student" },
      { x: 57000, shirt: "#e4572e", skin: "#e0ac69", kind: "studentGirl" },
      { x: 57800, shirt: "#7b2d8b", skin: "#c68642", kind: "student" },
      { x: 58300, shirt: "#283593", skin: "#e0ac69", kind: "studentGirl" },
      { x: 58800, shirt: "#0e7c86", skin: "#8d5524", kind: "student" },
      { x: 59100, shirt: "#0e7c86", skin: "#c68642", kind: "student" },
      { x: 59600, shirt: "#f2b705", skin: "#e0ac69", kind: "studentGirl" },
      { x: 60000, shirt: "#e4572e", skin: "#8d5524", kind: "student" },
      { x: 60500, shirt: "#2e7d32", skin: "#c68642", kind: "student" },
      { x: 61000, shirt: "#7b2d8b", skin: "#e0ac69", kind: "studentGirl" },
    ];
    campusKids.forEach((k, i) => {
      const walkX = k.x + Math.sin(now / 1400 + i * 1.7) * 26;
      drawPerson(ctx, walkX, GROUND + 6, {
        shirt: k.shirt, skin: k.skin, pants: "#37474f",
        phase: now / 160 + i * 2, facing: Math.cos(now / 1400 + i * 1.7) >= 0 ? 1 : -1,
        kind: k.kind, moving: true, scale: 0.88, wave: Math.abs(g.x - k.x) < 260,
      });
    });
    ctx.fillStyle = night ? "#cfe8ea" : "#33555a";
    ctx.font = '700 14px "Hind Siliguri", sans-serif';
    ctx.fillText("🏠 Boys Hall · Girls Hall · Naval Architecture · 🌳 বটতলা", 60500, GROUND - 214);
    // ANDOLON: polapan roadblock with banner + placards, chanting and bobbing.
    // Before you deal with them they fill the road; after, they step aside
    // but keep chanting at the side.
    {
      const aside = g.andolonDone ? 120 : 0;
      const bob = (i: number) => Math.abs(Math.sin(now / 210 + i * 1.3)) * -7;
      // banner on two poles
      ctx.strokeStyle = "#6d4c2f"; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(ANDOLON_X - 150 + aside, GROUND + 8); ctx.lineTo(ANDOLON_X - 150 + aside, GROUND - 196);
      ctx.moveTo(ANDOLON_X + 150 + aside, GROUND + 8); ctx.lineTo(ANDOLON_X + 150 + aside, GROUND - 196);
      ctx.stroke();
      ctx.fillStyle = "#fffdf4";
      rr(ctx, ANDOLON_X - 152 + aside, GROUND - 200, 304, 52, 8); ctx.fill();
      ctx.strokeStyle = "#b3261e"; ctx.lineWidth = 3;
      rr(ctx, ANDOLON_X - 152 + aside, GROUND - 200, 304, 52, 8); ctx.stroke();
      ctx.fillStyle = "#b3261e";
      ctx.font = '800 24px "Baloo Da 2", sans-serif'; ctx.textAlign = "center";
      ctx.fillText("✊ আমাদের দাবি মানতে হবে!", ANDOLON_X + aside, GROUND - 166);
      // chanting crowd
      const crowd: { dx: number; shirt: string; skin: string; kind: CharId; placard: string }[] = [
        { dx: -132, shirt: "#e4572e", skin: "#8d5524", kind: "student", placard: "CT CANCEL" },
        { dx: -92, shirt: "#7b2d8b", skin: "#e0ac69", kind: "studentGirl", placard: "ভাড়া কমাও" },
        { dx: -52, shirt: "#2e7d32", skin: "#c68642", kind: "student", placard: "চা ফ্রি চাই" },
        { dx: -12, shirt: "#f2b705", skin: "#8d5524", kind: "student", placard: "QUIZ বন্ধ" },
        { dx: 30, shirt: "#283593", skin: "#e0ac69", kind: "studentGirl", placard: "CT CANCEL" },
        { dx: 72, shirt: "#0e7c86", skin: "#c68642", kind: "student", placard: "দাবি মানো" },
        { dx: 112, shirt: "#e4572e", skin: "#e0ac69", kind: "studentGirl", placard: "চা ফ্রি চাই" },
      ];
      crowd.forEach((c, i) => {
        const cx = ANDOLON_X + c.dx + aside;
        const cy = GROUND + 6 + bob(i);
        // placard on a stick, waving
        const wave = Math.sin(now / 240 + i * 1.7) * 7;
        ctx.strokeStyle = "#6d4c2f"; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(cx + 14, cy - 58); ctx.lineTo(cx + 20 + wave, cy - 118); ctx.stroke();
        ctx.fillStyle = "#fffdf4";
        rr(ctx, cx - 16 + wave, cy - 152, 74, 36, 6); ctx.fill();
        ctx.strokeStyle = "#e4572e"; ctx.lineWidth = 2.5;
        rr(ctx, cx - 16 + wave, cy - 152, 74, 36, 6); ctx.stroke();
        ctx.fillStyle = "#7a2d12";
        ctx.font = '800 15px "Hind Siliguri", sans-serif'; ctx.textAlign = "center";
        ctx.fillText(c.placard, cx + 21 + wave, cy - 129);
        drawPerson(ctx, cx, cy, {
          shirt: c.shirt, skin: c.skin, pants: "#37474f",
          phase: now / 140 + i * 2, facing: -1, kind: c.kind, moving: false, scale: 0.92, wave: true,
        });
      });
      // leader with megaphone in front
      const lx = ANDOLON_X - 168 + aside;
      drawPerson(ctx, lx, GROUND + 6 + bob(9), {
        shirt: "#b3261e", skin: "#8d5524", pants: "#263238",
        phase: now / 140, facing: -1, kind: "student", moving: false, scale: 1.0, wave: true,
      });
      ctx.fillStyle = "#f2b705";
      ctx.beginPath();
      ctx.moveTo(lx - 16, GROUND - 84 + bob(9));
      ctx.lineTo(lx - 48, GROUND - 100 + bob(9));
      ctx.lineTo(lx - 48, GROUND - 66 + bob(9));
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = night ? "#ffe9a8" : "#b3261e";
      ctx.font = '800 15px "Hind Siliguri", sans-serif'; ctx.textAlign = "center";
      ctx.fillText(g.andolonDone ? "✊ দাবি রইয়াই গেলো!" : "📣 আন্দোলন চলতেছে, রাস্তা বন্ধ!", ANDOLON_X + aside, GROUND + 30);
    }
    // notice board: CT / quiz / semester exam schedule
    ctx.fillStyle = "#6d4c2f";
    ctx.fillRect(56880, GROUND - 130, 12, 130);
    ctx.fillRect(57120, GROUND - 130, 12, 130);
    ctx.fillStyle = night ? "#31435f" : "#fffdf4";
    rr(ctx, 56800, GROUND - 230, 440, 110, 8); ctx.fill();
    ctx.strokeStyle = "#0e7c86"; ctx.lineWidth = 3;
    rr(ctx, 56800, GROUND - 230, 440, 110, 8); ctx.stroke();
    ctx.fillStyle = "#b3261e";
    ctx.font = '800 16px "Baloo Da 2", sans-serif'; ctx.textAlign = "center";
    ctx.fillText("📋 Notice Board", 57020, GROUND - 144);
    ctx.fillStyle = night ? "#cfe8ea" : "#33555a";
    ctx.font = '700 14px "Hind Siliguri", sans-serif';
    ctx.fillText("CT-2: কাইলকা · Quiz: শুক্রবার", 57020, GROUND - 120);
    ctx.fillText("Semester Final: সামনে!", 57020, GROUND - 98);
    // inside the campus: cycles only, no bus/gari — students pedaling around
    const cyclists: { base: number; range: number; shirt: string; skin: string; kind: CharId }[] = [
      { base: 51800, range: 650, shirt: "#e4572e", skin: "#8d5524", kind: "student" },
      { base: 55800, range: 750, shirt: "#0e7c86", skin: "#e0ac69", kind: "studentGirl" },
      { base: 59600, range: 550, shirt: "#7b2d8b", skin: "#c68642", kind: "student" },
    ];
    cyclists.forEach((c, i) => {
      const ph = now / 2600 + i * 2.1;
      const cx = c.base + Math.sin(ph) * c.range;
      const dir = Math.cos(ph) >= 0 ? 1 : -1;
      ctx.save();
      ctx.translate(cx, GROUND + 16);
      ctx.scale(dir, 1);
      ctx.strokeStyle = "#333"; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-26, -14); ctx.lineTo(-4, -38); ctx.lineTo(24, -38); ctx.lineTo(34, -14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-4, -38); ctx.lineTo(2, -14); ctx.stroke();
      drawWheel(ctx, -26, -12, 13, cx / 13);
      drawWheel(ctx, 34, -12, 13, cx / 13);
      drawPedaler(ctx, 2, -40, { shirt: c.shirt, skin: c.skin, pants: "#37474f", kind: c.kind, now: now + i * 300, moving: true });
      ctx.restore();
    });
    ctx.fillStyle = night ? "#ffe9a8" : "#33555a";
    ctx.font = '700 13px "Hind Siliguri", sans-serif'; ctx.textAlign = "center";
    ctx.fillText("🚲 campus-এর ভিতরে হুদা cycle আর পোলাপান", CE_X, GROUND + 72);
  }

  // river — premium sundor nodi: godhuli alo, dheu, surjer reflection,
  // dui pare gachh, ar pashe aro trawler ghure beray (decorative, kaj nai)
  if (camX + VW > LAUNCHGHAT_X - 400 && camX < CHARKAUA_X + 400) {
    const rx0 = LAUNCHGHAT_X + 120;
    const rx1 = CHARKAUA_X - 120;
    // akash-er godhuli rong panite mishe geche
    const water = ctx.createLinearGradient(0, GROUND - 46, 0, H);
    if (night) { water.addColorStop(0, "#2b4a73"); water.addColorStop(0.35, "#1d4e6b"); water.addColorStop(1, "#0f2c42"); }
    else { water.addColorStop(0, "#f7c98b"); water.addColorStop(0.22, "#7fd0e8"); water.addColorStop(0.55, "#2aa7c9"); water.addColorStop(1, "#0b6e7d"); }
    ctx.fillStyle = water;
    ctx.fillRect(rx0, GROUND - 4, rx1 - rx0, H - GROUND + 4);
    // surjo/chander lomba reflection-er poth (shimmering path)
    const reflX = rx0 + (rx1 - rx0) * 0.72;
    for (let i = 0; i < 26; i++) {
      const ry = GROUND + 4 + i * 3.4;
      const rw = 26 + i * 5 + Math.sin(now / 260 + i * 1.7) * 12;
      ctx.fillStyle = night ? "rgba(255,248,214,0.20)" : "rgba(255,205,110,0.34)";
      ctx.beginPath(); ctx.ellipse(reflX + Math.sin(now / 340 + i) * 9, ry, rw, 2.1, 0, 0, Math.PI * 2); ctx.fill();
    }
    // dheu: tin stor, aste aste sore
    for (let layer = 0; layer < 3; layer++) {
      ctx.strokeStyle = `rgba(255,255,255,${0.75 - layer * 0.18})`;
      ctx.lineWidth = 2.6 - layer * 0.5;
      for (let i = 0; i < 46; i++) {
        const wx = rx0 + 90 + i * 196 + Math.sin(now / (420 + layer * 160) + i * 1.3 + layer * 2) * 13;
        const wy = GROUND + 14 + layer * 22 + (i % 3) * 7;
        ctx.beginPath(); ctx.arc(wx, wy, 15 + layer * 5, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
      }
    }
    // panite jholkano alo-bindu (sparkle)
    ctx.fillStyle = night ? "rgba(255,248,214,0.75)" : "rgba(255,240,190,0.85)";
    for (let i = 0; i < 60; i++) {
      const sx = rx0 + 60 + hash01(i * 17) * (rx1 - rx0 - 120);
      const sy = GROUND + 6 + hash01(i * 29) * 66;
      const tw = 0.5 + 0.5 * Math.sin(now / 300 + i * 2.4);
      ctx.globalAlpha = 0.25 + tw * 0.65;
      ctx.fillRect(sx, sy, 3.2, 1.8);
    }
    ctx.globalAlpha = 1;
    // dui pare gachh ar jhop (bank)
    for (const bankX of [rx0 - 46, rx1 + 46]) {
      for (let i = 0; i < 4; i++) {
        const tx = bankX + (i - 1.5) * 34;
        const th = 64 + hash01(i * 7 + bankX) * 44;
        ctx.fillStyle = "#5d4037";
        ctx.fillRect(tx - 4, GROUND - th * 0.45, 8, th * 0.45);
        ctx.fillStyle = night ? "#17452f" : ["#2e8b57", "#3d9970", "#57a773"][i % 3] ?? "#2e8b57";
        const sway = Math.sin(now / 700 + i + bankX) * 3;
        ctx.beginPath();
        ctx.arc(tx + sway, GROUND - th * 0.72, th * 0.34, 0, Math.PI * 2);
        ctx.arc(tx - th * 0.24 + sway, GROUND - th * 0.52, th * 0.24, 0, Math.PI * 2);
        ctx.arc(tx + th * 0.24 + sway, GROUND - th * 0.52, th * 0.24, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // ghats: kather pola, khuti ar hariken bati
    ctx.fillStyle = "#8d5524";
    ctx.fillRect(LAUNCHGHAT_X - 80, GROUND - 12, 220, 16);
    ctx.fillRect(CHARKAUA_X - 160, GROUND - 12, 220, 16);
    ctx.fillStyle = "#6d4c2f";
    for (const gx of [LAUNCHGHAT_X - 60, LAUNCHGHAT_X + 40, LAUNCHGHAT_X + 120, CHARKAUA_X - 140, CHARKAUA_X - 40, CHARKAUA_X + 40]) {
      ctx.fillRect(gx, GROUND - 4, 9, 34);
    }
    for (const lx of [LAUNCHGHAT_X + 96, CHARKAUA_X - 96]) {
      ctx.strokeStyle = "#4e342e"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(lx, GROUND - 12); ctx.lineTo(lx, GROUND - 72); ctx.stroke();
      glowDot(ctx, lx, GROUND - 80, 34, "rgba(255,205,90,0.9)", night ? 0.85 : 0.4);
      ctx.fillStyle = "#ffd93b";
      ctx.beginPath(); ctx.arc(lx, GROUND - 80, 7, 0, Math.PI * 2); ctx.fill();
    }
    // pasher decorative trawler: nodite ghure beray, kono kaj nai, huda sundor
    const decoBoats = [
      { off: 0.16, y: -34, dir: 1, speed: 0.011, scale: 0.52, hull: "#7a4a20", roof: "#1565c0" },
      { off: 0.44, y: -22, dir: -1, speed: 0.008, scale: 0.66, hull: "#6d4c2f", roof: "#2e7d32" },
      { off: 0.68, y: -40, dir: 1, speed: 0.014, scale: 0.44, hull: "#8d5524", roof: "#e4572e" },
      { off: 0.86, y: -26, dir: -1, speed: 0.009, scale: 0.58, hull: "#5d4037", roof: "#7b2d8b" },
    ];
    for (const db of decoBoats) {
      const span = rx1 - rx0 - 500;
      const prog = ((db.off + (now * db.speed * db.dir) / 100000) % 1 + 1) % 1;
      const bx = rx0 + 250 + prog * span;
      const by = GROUND + db.y + Math.sin(now / 460 + db.off * 20) * 2.4;
      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(db.dir * db.scale, db.scale);
      ctx.globalAlpha = 0.92;
      // panite ulta reflection
      ctx.fillStyle = "rgba(20,70,95,0.30)";
      ctx.beginPath(); ctx.ellipse(0, 34, 84, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = db.hull;
      ctx.beginPath();
      ctx.moveTo(-86, 0); ctx.lineTo(92, 0); ctx.lineTo(64, 30); ctx.lineTo(-58, 30); ctx.closePath(); ctx.fill();
      ctx.fillStyle = db.roof; rr(ctx, -56, -44, 104, 12, 6); ctx.fill();
      ctx.strokeStyle = "#6d4c2f"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-48, -32); ctx.lineTo(-48, 0); ctx.moveTo(40, -32); ctx.lineTo(40, 0); ctx.stroke();
      // majhi boshe ache, hariken jolche
      drawPerson(ctx, -66, 2, { shirt: "#37474f", skin: "#8d5524", pants: "#263238", phase: now / 300 + db.off * 9, facing: 1, kind: "npc", moving: false, scale: 0.8, wave: false });
      glowDot(ctx, 62, -18, 22, "rgba(255,205,90,0.9)", night ? 0.9 : 0.45);
      ctx.fillStyle = "#ffd93b";
      ctx.beginPath(); ctx.arc(62, -18, 5, 0, Math.PI * 2); ctx.fill();
      // pichone fena-dheu (wake)
      ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 2.4;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.arc(-78 - i * 24, 24 + Math.sin(now / 220 + i) * 2, 11 + i * 5, Math.PI * 1.05, Math.PI * 1.7); ctx.stroke();
      }
      ctx.restore();
    }
    // tomar trawler: lane bodlale pashe sore (upor-nich), dheuye dole
    const boatX = g.onBoat || g.trawlerPaid ? Math.min(g.x, CHARKAUA_X - 120) : LAUNCHGHAT_X + 280;
    if (!g.trawlerPaid || g.onBoat) {
      const laneOff = g.onBoat ? (g.lanePos - 1) * 22 : 0;
      const tilt = g.onBoat ? (g.lane - g.lanePos) * 0.09 + Math.sin(now / 520) * 0.02 : Math.sin(now / 520) * 0.015;
      ctx.save();
      ctx.translate(boatX, GROUND - 8 + laneOff + Math.sin(now / 380) * 3);
      ctx.rotate(tilt);
      ctx.scale(1.12, 1.12);
      // panite reflection + chhaya
      ctx.fillStyle = "rgba(15,60,85,0.35)";
      ctx.beginPath(); ctx.ellipse(0, 38, 96, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,205,110,0.25)";
      ctx.beginPath(); ctx.ellipse(18, 40, 58, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#8d5524";
      ctx.beginPath();
      ctx.moveTo(-86, 0); ctx.lineTo(92, 0); ctx.lineTo(64, 30); ctx.lineTo(-58, 30); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#a66a2e";
      ctx.beginPath();
      ctx.moveTo(-86, 0); ctx.lineTo(92, 0); ctx.lineTo(84, 9); ctx.lineTo(-76, 9); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#e4572e"; rr(ctx, -56, -44, 104, 12, 6); ctx.fill();
      ctx.strokeStyle = "#6d4c2f"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-48, -32); ctx.lineTo(-48, 0); ctx.moveTo(40, -32); ctx.lineTo(40, 0); ctx.stroke();
      drawPerson(ctx, -66, 2, { shirt: "#2e7d32", skin: "#8d5524", pants: "#5b4a8a", phase: now / 240, facing: 1, kind: "npc", moving: false, scale: 0.85, wave: g.onBoat });
      if (g.onBoat) {
        const chB = CHARACTERS.find((c) => c.id === cfg.charId) ?? CHARACTERS[0];
        drawSeated(ctx, 6, -16, { shirt: cfg.shirt ?? chB?.shirt ?? "#0e7c86", skin: chB?.skin ?? "#c68642", pants: "#263238", kind: cfg.charId, now, moving: true, ducking: false, scale: 0.8 });
      }
      glowDot(ctx, 74, -20, 26, "rgba(255,205,90,0.95)", night ? 0.95 : 0.5);
      ctx.fillStyle = "#ffd93b";
      ctx.beginPath(); ctx.arc(74, -20, 6, 0, Math.PI * 2); ctx.fill();
      // splashing wake — jore tanle fena beshi
      const wakeBoost = now < g.boatBoostUntil ? 1.7 : now < g.brakeUntil && g.onBoat ? 0.5 : 1;
      ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 2.6;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.arc(-74 - i * 24 * wakeBoost, 24 + Math.sin(now / 200 + i) * 2, (11 + i * 5) * wakeBoost, Math.PI * 1.05, Math.PI * 1.7); ctx.stroke();
      }
      ctx.restore();
      if (g.onBoat) {
        ctx.font = '800 15px "Hind Siliguri", sans-serif'; ctx.textAlign = "center";
        ctx.fillStyle = night ? "#ffe9a8" : "#083f4d";
        ctx.fillText("⛵ ◀ ▶ ট্রলার পাশে সরাও · ⬆ জোরে · ⬇ আস্তে", boatX, GROUND - 96 + laneOff);
      }
    }
  }

  // stop signboards + NPCs
  const npcShirts = ["#e4572e", "#7b2d8b", "#2e7d32", "#f2b705", "#283593"];
  STOPS.forEach((s, i) => {
    if (s.x < camX - 220 || s.x > camX + VW + 220) return;
    ctx.fillStyle = "#6d4c2f";
    ctx.fillRect(s.x - 4, GROUND - 118, 8, 118);
    const label = s.name;
    ctx.font = '800 19px "Baloo Da 2", sans-serif';
    const tw = Math.max(96, ctx.measureText(label).width + 30);
    ctx.fillStyle = i === g.stopIdx ? "#f2b705" : "#0e7c86";
    rr(ctx, s.x - tw / 2, GROUND - 162, tw, 46, 10); ctx.fill();
    ctx.fillStyle = i === g.stopIdx ? "#4a3500" : "#fff";
    ctx.textAlign = "center";
    ctx.fillText(label, s.x, GROUND - 132);
    if (s.name !== "Engineering College") {
      drawPerson(ctx, s.x + 74, GROUND + 6, {
        shirt: npcShirts[i % npcShirts.length] ?? "#e4572e",
        skin: i % 2 ? "#e0ac69" : "#8d5524", pants: "#37474f",
        phase: now / 300 + i, facing: -1, kind: "npc", moving: false, scale: 0.94, wave: Math.abs(g.x - s.x) < 420,
      });
    }
  });

  // obstacles
  for (const o of g.obstacles) {
    if (o.x < camX - 90 || o.x > camX + VW + 90) continue;
    const oy = laneGroundY(o.lane);
    if (o.kind === "pothole") {
      ctx.fillStyle = "#2f353b";
      ctx.beginPath(); ctx.ellipse(o.x, oy + 14, 34, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#454e57";
      ctx.beginPath(); ctx.ellipse(o.x - 8, oy + 11, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
    } else if (o.kind === "puddle") {
      // panite akash/gachher reflection jholkay
      const pud = ctx.createLinearGradient(0, oy + 2, 0, oy + 26);
      pud.addColorStop(0, night ? "#7fb8d8" : "#bfeaf7");
      pud.addColorStop(1, night ? "#2a6b8a" : "#57c4e5");
      ctx.fillStyle = pud;
      ctx.beginPath(); ctx.ellipse(o.x, oy + 14, 42, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(o.x, oy + 14, 22 + Math.sin(now / 300) * 4, 6, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "rgba(255,240,190,0.55)";
      ctx.fillRect(o.x - 16, oy + 9, 32, 3);
    } else if (o.kind === "cow") {
      // cow (rare now): boro shorir, sada-kalo dag, shing, hamaba!
      const gx = obstacleX(o, now);
      const gdir = Math.cos(now / 1500 + o.x) >= 0 ? 1 : -1;
      ctx.save();
      softShadow(ctx, gx, oy + 10, 52, 0.26);
      ctx.translate(gx, oy + 10);
      ctx.scale(gdir * laneScale(o.lane) * 1.35, laneScale(o.lane) * 1.35);
      ctx.fillStyle = "#f7f3ea";
      ctx.beginPath(); ctx.ellipse(0, -34, 38, 21, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#37474f";
      ctx.beginPath(); ctx.ellipse(-12, -40, 15, 11, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(18, -28, 12, 9, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#f7f3ea";
      ctx.beginPath(); ctx.ellipse(-42, -48, 14, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#f4a6b7";
      ctx.beginPath(); ctx.ellipse(-52, -42, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#cbbfa5"; ctx.lineWidth = 4; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-48, -58); ctx.quadraticCurveTo(-58, -70, -50, -74); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-34, -58); ctx.quadraticCurveTo(-28, -72, -20, -72); ctx.stroke();
      ctx.fillStyle = "#222"; ctx.beginPath(); ctx.arc(-46, -50, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#e8e0cf"; ctx.lineWidth = 6;
      [-24, -10, 16, 28].forEach((lx, li) => {
        const step = Math.sin(now / 220 + o.x + li * Math.PI) * 4;
        ctx.beginPath(); ctx.moveTo(lx, -18); ctx.lineTo(lx + step, 0); ctx.stroke();
      });
      ctx.fillStyle = "#f4a6b7";
      ctx.beginPath(); ctx.ellipse(12, -14, 10, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#37474f"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(38, -44); ctx.quadraticCurveTo(48, -24, 44, -8 + Math.sin(now / 200) * 4); ctx.stroke();
      ctx.restore();
      ctx.font = '800 15px "Hind Siliguri", sans-serif'; ctx.textAlign = "center";
      ctx.fillStyle = night ? "#ffe9a8" : "#7a2d12";
      ctx.fillText("হাম্বা! 🐄", gx, oy - 92);
    } else {
      // goat wandering across the road, legs walking, head bobbing
      const gx = obstacleX(o, now);
      const gdir = Math.cos(now / 900 + o.x) >= 0 ? 1 : -1;
      ctx.save();
      softShadow(ctx, gx, oy + 8, 36, 0.24);
      ctx.translate(gx, oy + 8);
      ctx.scale(gdir * laneScale(o.lane), laneScale(o.lane));
      ctx.translate(0, Math.abs(Math.sin(now / 150 + o.x)) * -2.5);
      ctx.fillStyle = "#f5f0e6";
      ctx.beginPath(); ctx.ellipse(0, -26, 27, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(-30, -38, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#cbbfa5"; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(-34, -50, 8, Math.PI * 0.9, Math.PI * 1.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(-24, -50, 8, Math.PI * 0.9, Math.PI * 1.9); ctx.stroke();
      ctx.strokeStyle = "#e8e0cf"; ctx.lineWidth = 5; ctx.lineCap = "round";
      [-16, -6, 10, 20].forEach((lx, li) => {
        const step = Math.sin(now / 130 + o.x + li * Math.PI) * 6;
        ctx.beginPath(); ctx.moveTo(lx, -14); ctx.lineTo(lx + step, 0); ctx.stroke();
      });
      ctx.fillStyle = "#222"; ctx.beginPath(); ctx.arc(-34, -40, 2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#f5f0e6"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(26, -34); ctx.lineTo(36, -48 + Math.sin(now / 160) * 4); ctx.stroke();
      ctx.restore();
    }
  }

  // collectibles
  for (const c of g.collectibles) {
    if (c.taken || c.x < camX - 60 || c.x > camX + VW + 60) continue;
    const bobY = c.y + Math.sin(now / 320 + c.x) * 5;
    if (c.kind === "honey") {
      drawHoneyJar(ctx, c.x, bobY, 1.05, now);
      continue;
    }
    glowDot(ctx, c.x, bobY, 26, "rgba(255,217,59,0.75)", 0.4);
    if (c.kind === "coin") {
      ctx.fillStyle = "#f2b705";
      ctx.beginPath(); ctx.arc(c.x, bobY, 14, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#c98f04"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(c.x, bobY, 10, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#7a5600"; ctx.font = "800 15px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("৳", c.x, bobY + 5);
    } else if (c.kind === "cha") {
      ctx.fillStyle = "#fff";
      rr(ctx, c.x - 13, bobY - 10, 26, 20, 4); ctx.fill();
      ctx.fillStyle = "#b5651d"; ctx.fillRect(c.x - 13, bobY - 10, 26, 6);
      ctx.strokeStyle = "#ddd"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(c.x + 17, bobY, 7, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      ctx.strokeStyle = "rgba(160,160,160,0.8)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(c.x - 5, bobY - 16); ctx.quadraticCurveTo(c.x - 9, bobY - 24, c.x - 4, bobY - 30); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(c.x + 5, bobY - 16); ctx.quadraticCurveTo(c.x + 1, bobY - 24, c.x + 6, bobY - 30); ctx.stroke();
    } else {
      ctx.fillStyle = "#283593"; rr(ctx, c.x - 12, bobY - 16, 24, 32, 3); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.fillRect(c.x - 8, bobY - 12, 16, 24);
      ctx.strokeStyle = "#9db2e8"; ctx.lineWidth = 2;
      for (let ly = -7; ly <= 7; ly += 5) { ctx.beginPath(); ctx.moveTo(c.x - 5, bobY + ly); ctx.lineTo(c.x + 5, bobY + ly); ctx.stroke(); }
    }
  }

  // oncoming traffic: auto / bus / swooping crow
  if (!g.onBoat) {
    for (const t of g.traffic) {
      if (t.x < camX - 180 || t.x > camX + VW + 180) continue;
      if (inCampusZone(t.x)) continue;
      if (t.kind === "crow") {
        const cy = laneGroundY(t.lane) - 108 + Math.sin(now / 180 + t.x) * 10;
        ctx.save(); ctx.translate(t.x, cy);
        const flap = Math.sin(now / 70) * 14;
        ctx.fillStyle = "#263238";
        ctx.beginPath(); ctx.ellipse(0, 0, 20, 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(-19, -5, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#f2b705";
        ctx.beginPath(); ctx.moveTo(-26, -5); ctx.lineTo(-36, -2); ctx.lineTo(-26, 1); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#37474f";
        ctx.beginPath(); ctx.moveTo(-4, -6); ctx.quadraticCurveTo(8, -26 - flap, 26, -18 - flap); ctx.quadraticCurveTo(12, -4, 2, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#f2b705"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(-4, 9); ctx.lineTo(-8, 17); ctx.moveTo(4, 9); ctx.lineTo(2, 17); ctx.stroke();
        ctx.restore();
        ctx.font = '700 14px "Hind Siliguri", sans-serif'; ctx.textAlign = "center";
        ctx.fillStyle = night ? "#ffe9a8" : "#b3261e";
        ctx.fillText(t.lane === g.lane ? "কা কা! lane বদলাও ◀▶ বা হর্ন 📣" : "কা কা!", t.x, cy - 34);
      } else if (t.kind === "rickshaw") {
        // oncoming rickshaw (bell bajiye ashe), dhakka dile venge jabe
        const broken = now < t.brokenUntil;
        ctx.save();
        ctx.translate(t.x, laneGroundY(t.lane) + 14);
        ctx.scale(-laneScale(t.lane) * 0.82, laneScale(t.lane) * 0.82 * (broken ? 0.82 : 1));
        if (broken) ctx.rotate(Math.sin(now / 40) * 0.08);
        ctx.translate(-t.x, -(laneGroundY(t.lane) + 14));
        drawVehicle(ctx, "rickshaw", t.x, laneGroundY(t.lane) + 14, now, { shirt: "#2e7d32", skin: "#e0ac69", pants: "#37474f", kind: "studentGirl" }, true, false, 0.82);
        ctx.restore();
        ctx.font = '800 14px "Hind Siliguri", sans-serif'; ctx.textAlign = "center";
        ctx.fillStyle = night ? "#ffe9a8" : "#7a2d12";
        ctx.fillText(broken ? "💥 রিক্সা ভেঙে গেল!" : "রিক্সা আসছে 🚲", t.x, laneGroundY(t.lane) - 128);
      } else if (t.kind === "car") {
        const broken = now < t.brokenUntil;
        softShadow(ctx, t.x, laneGroundY(t.lane) + 16, 74 * laneScale(t.lane), 0.3);
        ctx.save(); ctx.translate(t.x, laneGroundY(t.lane) + 14 + Math.sin(now / 65 + t.x) * 1.2);
        ctx.scale(laneScale(t.lane), laneScale(t.lane) * (broken ? 0.8 : 1));
        if (broken) ctx.rotate(Math.sin(now / 38) * 0.06);
        const carColor = ["#d32f2f", "#1565c0", "#6a1b9a", "#00838f"][Math.abs(Math.floor(t.x / 1000)) % 4] ?? "#d32f2f";
        ctx.fillStyle = carColor; rr(ctx, -66, -42, 132, 34, 12); ctx.fill();
        ctx.fillStyle = carColor; rr(ctx, -42, -68, 78, 32, 12); ctx.fill();
        ctx.fillStyle = "#bfe6e9"; rr(ctx, -36, -62, 30, 22, 6); ctx.fill(); rr(ctx, 2, -62, 28, 22, 6); ctx.fill();
        ctx.fillStyle = "#263238"; ctx.fillRect(-66, -18, 132, 7);
        if (broken) {
          ctx.strokeStyle = "#263238"; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(-50, -62); ctx.lineTo(-28, -34); ctx.lineTo(-44, -16); ctx.moveTo(-10, -66); ctx.lineTo(8, -38); ctx.lineTo(-2, -14); ctx.stroke();
          ctx.fillStyle = "#37474f"; rr(ctx, -70, -78, 34, 10, 4); ctx.fill(); // bonnet ude geche
        }
        rustSpots(ctx, -66, -68, 132, 60, 6);
        if (night || cfg.rain) { glowDot(ctx, -68, -26, 38, "rgba(255,233,168,0.95)", 0.8); }
        ctx.fillStyle = "#ffd93b"; ctx.beginPath(); ctx.arc(-62, -26, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff"; rr(ctx, -66, -16, 22, 9, 2); ctx.fill();
        drawWheel(ctx, -42, -10, 13, -t.x / 13); drawWheel(ctx, 44, -10, 13, -t.x / 13);
        ctx.restore();
        ctx.font = '800 14px "Hind Siliguri", sans-serif'; ctx.textAlign = "center";
        ctx.fillStyle = night ? "#ffe9a8" : "#7a2d12";
        ctx.fillText(broken ? "💥 গাড়ি ভেঙে গেল!" : "গাড়ি আসছে 🚗", t.x, laneGroundY(t.lane) - 92);
      } else if (t.kind === "auto") {
        softShadow(ctx, t.x, laneGroundY(t.lane) + 16, 62 * laneScale(t.lane), 0.3);
        ctx.save(); ctx.translate(t.x, laneGroundY(t.lane) + 14 + Math.sin(now / 70 + t.x) * 1.5); ctx.scale(laneScale(t.lane), laneScale(t.lane));
        ctx.fillStyle = "#2e9e4f"; rr(ctx, -52, -66, 104, 48, 14); ctx.fill();
        ctx.fillStyle = "#bfe6e9"; rr(ctx, -46, -60, 34, 26, 6); ctx.fill();
        ctx.fillStyle = "#1d6b35"; rr(ctx, 2, -60, 42, 26, 6); ctx.fill();
        rustSpots(ctx, -52, -66, 104, 48, 7);
        if (night || cfg.rain) { glowDot(ctx, -54, -30, 34, "rgba(255,233,168,0.95)", 0.75); const hc = ctx.createLinearGradient(-54, 0, -190, 0); hc.addColorStop(0, "rgba(255,233,168,0.34)"); hc.addColorStop(1, "rgba(255,233,168,0)"); ctx.fillStyle = hc; ctx.beginPath(); ctx.moveTo(-54, -36); ctx.lineTo(-196, -8); ctx.lineTo(-196, 16); ctx.lineTo(-54, -22); ctx.closePath(); ctx.fill(); }
        ctx.fillStyle = "#ffd93b"; ctx.beginPath(); ctx.arc(-50, -30, 6, 0, Math.PI * 2); ctx.fill();
        drawWheel(ctx, -34, -13, 13, -t.x / 13); drawWheel(ctx, 36, -13, 13, -t.x / 13);
        ctx.restore();
      } else if (t.kind === "truck") {
        softShadow(ctx, t.x, laneGroundY(t.lane) + 16, 92 * laneScale(t.lane), 0.32);
        ctx.save(); ctx.translate(t.x, laneGroundY(t.lane) + 14 + Math.sin(now / 80 + t.x) * 1.4); ctx.scale(laneScale(t.lane), laneScale(t.lane));
        ctx.fillStyle = "#283593"; rr(ctx, -8, -92, 96, 74, 8); ctx.fill(); // cargo bed
        ctx.fillStyle = "#f2b705"; rr(ctx, -8, -92, 96, 16, 8); ctx.fill();
        ctx.fillStyle = "#e4572e"; rr(ctx, -72, -72, 62, 54, 10); ctx.fill(); // cab, front facing left
        ctx.fillStyle = "#bfe6e9"; rr(ctx, -66, -64, 30, 24, 5); ctx.fill();
        rustSpots(ctx, -72, -92, 160, 74, 13);
        if (night || cfg.rain) { glowDot(ctx, -74, -30, 40, "rgba(255,233,168,0.95)", 0.75); const hc = ctx.createLinearGradient(-74, 0, -220, 0); hc.addColorStop(0, "rgba(255,233,168,0.34)"); hc.addColorStop(1, "rgba(255,233,168,0)"); ctx.fillStyle = hc; ctx.beginPath(); ctx.moveTo(-74, -38); ctx.lineTo(-226, -6); ctx.lineTo(-226, 18); ctx.lineTo(-74, -20); ctx.closePath(); ctx.fill(); }
        ctx.fillStyle = "#ffd93b"; ctx.beginPath(); ctx.arc(-70, -30, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.font = '800 16px "Baloo Da 2", sans-serif'; ctx.textAlign = "center";
        ctx.fillText("মালবাহী ট্রাক", 40, -42);
        drawWheel(ctx, -48, -14, 15, -t.x / 14); drawWheel(ctx, 18, -14, 15, -t.x / 14); drawWheel(ctx, 62, -14, 15, -t.x / 14);
        ctx.restore();
      } else {
        softShadow(ctx, t.x, laneGroundY(t.lane) + 16, 104 * laneScale(t.lane), 0.32);
        ctx.save(); ctx.translate(t.x, laneGroundY(t.lane) + 14 + Math.sin(now / 90 + t.x) * 1.2); ctx.scale(laneScale(t.lane), laneScale(t.lane));
        ctx.fillStyle = "#e4572e"; rr(ctx, -86, -104, 172, 86, 12); ctx.fill();
        ctx.fillStyle = "#f2b705"; ctx.fillRect(-86, -52, 172, 12);
        ctx.fillStyle = "#bfe6e9";
        for (let wx = -74; wx < 66; wx += 36) ctx.fillRect(wx, -94, 27, 30);
        rustSpots(ctx, -86, -104, 172, 86, 21);
        if (night || cfg.rain) { glowDot(ctx, -86, -32, 44, "rgba(255,233,168,0.95)", 0.75); const hc = ctx.createLinearGradient(-86, 0, -240, 0); hc.addColorStop(0, "rgba(255,233,168,0.34)"); hc.addColorStop(1, "rgba(255,233,168,0)"); ctx.fillStyle = hc; ctx.beginPath(); ctx.moveTo(-86, -42); ctx.lineTo(-246, -6); ctx.lineTo(-246, 20); ctx.lineTo(-86, -20); ctx.closePath(); ctx.fill(); }
        ctx.fillStyle = "#ffd93b"; ctx.beginPath(); ctx.arc(-82, -32, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.font = '800 17px "Baloo Da 2", sans-serif'; ctx.textAlign = "center";
        ctx.fillText("বরিশাল এক্সপ্রেস", 6, -24);
        drawWheel(ctx, -56, -14, 15, -t.x / 14); drawWheel(ctx, 56, -14, 15, -t.x / 14);
        ctx.restore();
      }
    }
  }

  const ch = CHARACTERS.find((c) => c.id === cfg.charId) ?? CHARACTERS[0];
  const passenger = {
    shirt: cfg.shirt ?? ch?.shirt ?? "#0e7c86", skin: ch?.skin ?? "#c68642",
    pants: cfg.charId === "rickshawHero" ? "#2e7d32" : "#263238", kind: cfg.charId,
  };
  const stumbleTilt = now < g.stumbleUntil ? Math.sin(now / 40) * 0.1 : 0;

  // waiting vehicles at the stand, before you choose
  if (g.vehicle === "none" && !g.onBoat && !g.trawlerPaid && g.x < 1000) {
    drawVehicle(ctx, "van", g.x + 180, GROUND + 14, now, null, false, false);
    drawVehicle(ctx, "rickshaw", g.x + 390, GROUND + 14, now, null, false, false);
  }
  if (g.vehicle === "none" && !g.onBoat && g.trawlerPaid && !g.fare2Paid && g.x > CHARKAUA_X - 700 && g.x < CHARKAUA_X + 900) {
    drawVehicle(ctx, "van", g.x + 190, GROUND + 14, now, null, false, false);
    drawVehicle(ctx, "rickshaw", g.x + 420, GROUND + 14, now, null, false, false);
  }

  // escort friend (only inside the campus)
  if (g.escort && g.entered && !g.exitedCampus) {
    drawPerson(ctx, g.x - 52 * g.dir, laneGroundY(g.lanePos) + 6, { shirt: "#2e7d32", skin: "#c68642", pants: "#37474f", phase: g.runPhase, facing: g.facing, kind: "escort", moving: g.moving, scale: 0.72 });
  }

  if (g.vehicle !== "none" && !g.onBoat) {
    // YOU sit on the back seat, mama pedals in front — whole rickshaw jumps!
    ctx.save();
    ctx.translate(g.x, g.y + 14);
    ctx.rotate(stumbleTilt + (g.y < GROUND - 4 ? -0.06 : 0));
    ctx.translate(-g.x, -(g.y + 14));
    if (cfg.ledColor) ledGlow(ctx, g.x, laneGroundY(g.lanePos) + 18, 105, cfg.ledColor, now);
    drawVehicle(ctx, g.vehicle, g.x, g.y + 14, now, passenger, g.moving, false, 1.0, g.vehicle === "rickshaw" ? cfg.rickshawColor : null);
    ctx.restore();
    // soft shadow shrinks while airborne + veja rastay garir reflection
    const shScale = Math.max(0.45, 1 - (laneGroundY(g.lanePos) - g.y) / 320);
    softShadow(ctx, g.x, laneGroundY(g.lanePos) + 20, 88 * shScale, 0.3);
    if (cfg.rain || night) {
      const refl = ctx.createLinearGradient(0, laneGroundY(g.lanePos) + 12, 0, laneGroundY(g.lanePos) + 52);
      refl.addColorStop(0, "rgba(255,217,59,0.35)");
      refl.addColorStop(1, "rgba(255,217,59,0)");
      ctx.fillStyle = refl;
      ctx.fillRect(g.x - 54, laneGroundY(g.lanePos) + 12, 108, 40);
    }
  } else if (!g.onBoat) {
    ctx.save();
    ctx.translate(g.x, g.y + 6);
    ctx.rotate(stumbleTilt);
    ctx.translate(-g.x, -(g.y + 6));
    if (cfg.ledColor) ledGlow(ctx, g.x, laneGroundY(g.lanePos) + 14, 62, cfg.ledColor, now);
    softShadow(ctx, g.x, laneGroundY(g.lanePos) + 12, 40, 0.28);
    drawPerson(ctx, g.x, g.y + 6, {
      shirt: passenger.shirt, skin: passenger.skin, pants: passenger.pants,
      phase: g.runPhase, facing: g.facing, kind: cfg.charId, moving: g.moving && g.y >= laneGroundY(g.lanePos) - 2, scale: 1.0,
    });
    ctx.restore();
  }

  // name plate over the player + driver shout bubble (name dhore dak!)
  const plateName = cfg.name.trim().split(/\s+/)[0] || "";
  if (plateName) {
    const py = g.vehicle !== "none" && !g.onBoat ? g.y - 140 : g.y - 104;
    ctx.font = '800 16px "Baloo Da 2", sans-serif';
    const tw = ctx.measureText(plateName).width + 22;
    ctx.fillStyle = "rgba(14,124,134,0.92)";
    rr(ctx, g.x - tw / 2, py - 17, tw, 24, 12); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
    ctx.fillText(plateName, g.x, py);
  }
  if (now < g.shoutUntil && g.shoutText) {
    ctx.font = '800 17px "Hind Siliguri", sans-serif';
    const label = g.shoutText.length > 52 ? `${g.shoutText.slice(0, 52)}…` : g.shoutText;
    const tw = Math.min(430, ctx.measureText(label).width + 28);
    const bx = Math.max(camX + tw / 2 + 8, Math.min(camX + VW - tw / 2 - 8, g.x + 60));
    const by = Math.max(64, g.y - 182);
    ctx.fillStyle = "rgba(255,253,244,0.96)";
    rr(ctx, bx - tw / 2, by - 20, tw, 34, 14); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bx - 8, by + 13); ctx.lineTo(bx + 10, by + 13); ctx.lineTo(bx - 2, by + 30);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#7a2d12"; ctx.textAlign = "center";
    ctx.fillText(label, bx, by + 3);
  }

  // venge jawa animation samne (side view)
  if (g.breakFx && now < g.breakFx.until) {
    drawBreakFx(ctx, g.breakFx.x, laneGroundY(g.breakFx.lane) - 66, g.breakFx.label, 1, now, g.breakFx.startedAt);
  }

  // particles (vanga tukra, tara, dhowa shoho)
  for (const p of g.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.fillStyle = p.color;
    if (p.shape === "shard") {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.x * 0.05 + now / 90);
      ctx.beginPath(); ctx.moveTo(-p.size, p.size * 0.7); ctx.lineTo(0, -p.size); ctx.lineTo(p.size, p.size * 0.7); ctx.closePath(); ctx.fill();
      ctx.restore();
    } else if (p.shape === "star") {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(now / 160);
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2;
        const rad = i % 2 === 0 ? p.size * 1.5 : p.size * 0.65;
        const px = Math.cos(ang) * rad; const py = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill(); ctx.restore();
    } else {
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // finish flag
  ctx.fillStyle = "#6d4c2f"; ctx.fillRect(FINISH_X + 30, GROUND - 170, 7, 170);
  ctx.fillStyle = "#2e9e4f";
  ctx.beginPath();
  ctx.moveTo(FINISH_X + 37, GROUND - 170);
  ctx.lineTo(FINISH_X + 108, GROUND - 148 + Math.sin(now / 200) * 4);
  ctx.lineTo(FINISH_X + 37, GROUND - 124);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = '800 17px "Baloo Da 2", sans-serif'; ctx.textAlign = "left";
  ctx.fillText("FINISH", FINISH_X + 44, GROUND - 142);

  ctx.restore();

  // night lamps glow
  if (night) {
    for (let i = 0; i < 4; i++) {
      const lx = ((i * 300 - camX * 0.9) % (W + 200) + W + 200) % (W + 200) - 60;
      const grad = ctx.createRadialGradient(lx, 300, 8, lx, 300, 130);
      grad.addColorStop(0, "rgba(255,217,59,0.30)");
      grad.addColorStop(1, "rgba(255,217,59,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(lx - 130, 170, 260, 260);
    }
  }

}

// Progress bar + AutoCAD campus plan: sob view-ei dekha jabe
function drawHudOverlay(ctx: CanvasRenderingContext2D, g: GameState) {
  // progress bar
  const prog = Math.max(0, Math.min(1, g.x / FINISH_X));
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  rr(ctx, 16, 14, W - 32, 14, 7); ctx.fill();
  ctx.fillStyle = "#f2b705";
  if (prog > 0.01) { rr(ctx, 16, 14, (W - 32) * prog, 14, 7); ctx.fill(); }
  ctx.font = "16px sans-serif"; ctx.textAlign = "center";
  ctx.fillText("🛺", 16 + (W - 32) * prog, 30);
  ctx.fillText("🏁", W - 22, 30);

  // AutoCAD-style campus plan inset while inside the campus
  if (g.entered && !g.exitedCampus) {
    const px = 16, py = 40, pw = 238, ph = 128;
    ctx.fillStyle = "rgba(11,42,74,0.92)";
    rr(ctx, px, py, pw, ph, 12); ctx.fill();
    ctx.strokeStyle = "#7fd4e8"; ctx.lineWidth = 1.6;
    rr(ctx, px, py, pw, ph, 12); ctx.stroke();
    ctx.strokeStyle = "rgba(127,212,232,0.35)"; ctx.lineWidth = 0.7;
    for (let gx = px + 20; gx < px + pw; gx += 20) { ctx.beginPath(); ctx.moveTo(gx, py + 4); ctx.lineTo(gx, py + ph - 4); ctx.stroke(); }
    for (let gy = py + 20; gy < py + ph; gy += 20) { ctx.beginPath(); ctx.moveTo(px + 4, gy); ctx.lineTo(px + pw - 4, gy); ctx.stroke(); }
    ctx.fillStyle = "#aee6f5";
    ctx.font = '800 12px "Baloo Da 2", sans-serif'; ctx.textAlign = "left";
    ctx.fillText("CAMPUS PLAN · AutoCAD style", px + 10, py + 18);
    const blocks: { x: number; y: number; w: number; h: number; label: string; fill: string }[] = [
      { x: 74, y: 28, w: 92, h: 20, label: "Academic", fill: "#123f68" },
      { x: 16, y: 56, w: 52, h: 22, label: "EEE", fill: "#0e5a63" },
      { x: 76, y: 56, w: 52, h: 22, label: "CE", fill: "#7a3418" },
      { x: 136, y: 56, w: 58, h: 22, label: "Library", fill: "#4a2560" },
      { x: 202, y: 56, w: 26, h: 22, label: "Hall", fill: "#123f68" },
      { x: 96, y: 88, w: 66, h: 26, label: "⚽ মাঠ", fill: "#14532d" },
    ];
    for (const b of blocks) {
      ctx.fillStyle = b.fill;
      ctx.fillRect(px + b.x, py + b.y, b.w, b.h);
      ctx.strokeStyle = "#aee6f5"; ctx.lineWidth = 1;
      ctx.strokeRect(px + b.x, py + b.y, b.w, b.h);
      ctx.fillStyle = "#ffffff";
      ctx.font = '700 10px "Hind Siliguri", sans-serif'; ctx.textAlign = "center";
      ctx.fillText(b.label, px + b.x + b.w / 2, py + b.y + b.h / 2 + 3.5);
    }
    ctx.fillStyle = "#146b8a";
    ctx.beginPath(); ctx.ellipse(px + 42, py + 100, 30, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.font = '700 10px "Hind Siliguri", sans-serif';
    ctx.fillText("পুকুর", px + 42, py + 103.5);
    // main gate + player dot on the plan
    ctx.fillStyle = "#f2b705";
    ctx.fillRect(px + 8, py + ph - 12, 34, 8);
    ctx.fillStyle = "#4a3500"; ctx.font = "800 7px sans-serif";
    ctx.fillText("GATE", px + 25, py + ph - 5.5);
    const dotX = px + 14 + Math.max(0, Math.min(1, (g.x - GATE_X) / (CAMPUS_END_X - GATE_X))) * (pw - 28);
    ctx.fillStyle = "#ff5252";
    ctx.beginPath(); ctx.arc(dotX, py + ph - 22, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(dotX, py + ph - 22, 5.5, 0, Math.PI * 2); ctx.stroke();
  }
}

// ---- Back / Front view: pichon ba samne theke perspective rasta ----
// Rasta dure giye soru hoye jay, lane line gula horizon-e mile jay,
// gari/gachh/dokan dure chhoto, kache boro — real scale-er feel, kintu
// game halka thake bole phone-e atke na.
const HORIZON = 196;
function project(dx: number, lanePos: number): { x: number; y: number; s: number } {
  const s = 300 / (300 + Math.max(0, dx));
  return { x: W / 2 + (lanePos - 1) * 228 * s, y: HORIZON + (482 - HORIZON) * s, s };
}
function roadHalfAt(s: number): number {
  return 52 + (392 - 52) * s;
}

function drawPerspective(ctx: CanvasRenderingContext2D, g: GameState, cfg: DrawCfg, now: number) {
  const night = cfg.mode === "night";
  const front = cfg.view === "front";
  const inCampus = g.entered && !g.exitedCampus;
  const onRiver = g.onBoat || inRiverZone(g.x);

  // dusk / night sky
  const sky = ctx.createLinearGradient(0, 0, 0, HORIZON + 60);
  if (night) { sky.addColorStop(0, "#0d1430"); sky.addColorStop(0.7, "#24365e"); sky.addColorStop(1, "#5a4470"); }
  else { sky.addColorStop(0, "#3d9fd6"); sky.addColorStop(0.55, "#8fd8ec"); sky.addColorStop(0.85, "#f7d9a8"); sky.addColorStop(1, "#ffb877"); }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  if (night) {
    ctx.fillStyle = "#fff8d6";
    for (let i = 0; i < 70; i++) {
      ctx.globalAlpha = 0.4 + hash01(i * 3) * 0.6;
      ctx.fillRect(hash01(i * 7) * W, hash01(i * 11) * 160, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
    glowDot(ctx, W - 110, 62, 90, "rgba(255,248,214,0.8)", 0.55);
    ctx.fillStyle = "#fff8d6";
    ctx.beginPath(); ctx.arc(W - 110, 62, 27, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2b3a63";
    ctx.beginPath(); ctx.arc(W - 97, 54, 23, 0, Math.PI * 2); ctx.fill();
  } else {
    glowDot(ctx, W - 120, 78, 170, "rgba(255,190,90,0.9)", 0.65);
    ctx.fillStyle = "#ffd93b";
    ctx.beginPath(); ctx.arc(W - 120, 78, 32, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    for (let i = 0; i < 5; i++) {
      const cx = (((i * 270 - now / 110) % (W + 240)) + W + 240) % (W + 240) - 120;
      const cy = 40 + (i % 3) * 32;
      ctx.beginPath();
      ctx.arc(cx, cy, 21, 0, Math.PI * 2); ctx.arc(cx + 23, cy + 4, 16, 0, Math.PI * 2); ctx.arc(cx - 23, cy + 5, 15, 0, Math.PI * 2);
      ctx.fill();
    }
    // volumetric god rays: surjer alo gachher fak diye tirjok rekha
    ctx.save();
    ctx.globalAlpha = 0.1;
    ctx.fillStyle = "#fff2c4";
    for (let i = 0; i < 4; i++) {
      const rx = 90 + i * 190 + Math.sin(now / 2400 + i) * 14;
      ctx.beginPath();
      ctx.moveTo(rx, 0); ctx.lineTo(rx + 52, 0); ctx.lineTo(rx - 130, HORIZON + 130); ctx.lineTo(rx - 200, HORIZON + 130);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  // durer pahar + building skyline
  ctx.fillStyle = night ? "#1c2b47" : "#8fc9a8";
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.arc(i * 165 + 40, HORIZON + 14, 120, Math.PI, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 14; i++) {
    const bw = 34 + hash01(i * 13) * 40;
    const bh = 34 + hash01(i * 17) * 62;
    const bx = i * 62 + hash01(i * 5) * 18 - ((g.x * 0.06) % 62);
    ctx.fillStyle = night ? "#22304f" : ["#e8b48a", "#9fc9c9", "#e2a0ae"][i % 3] ?? "#9fc9c9";
    ctx.fillRect(bx, HORIZON - bh + 16, bw, bh);
    if (night) {
      ctx.fillStyle = "#ffd93b";
      for (let wy = HORIZON - bh + 26; wy < HORIZON + 6; wy += 13) {
        for (let wx = bx + 6; wx < bx + bw - 6; wx += 13) {
          if (hash01(wx * 3 + wy) > 0.45) ctx.fillRect(wx, wy, 5, 6);
        }
      }
    }
  }

  // matir pas: ghas / nodi / campus
  if (onRiver) {
    const riverGrad = ctx.createLinearGradient(0, HORIZON, 0, H);
    if (night) { riverGrad.addColorStop(0, "#2b4a73"); riverGrad.addColorStop(0.4, "#1d4e6b"); riverGrad.addColorStop(1, "#0f2c42"); }
    else { riverGrad.addColorStop(0, "#f7c98b"); riverGrad.addColorStop(0.18, "#7fd0e8"); riverGrad.addColorStop(0.55, "#2aa7c9"); riverGrad.addColorStop(1, "#0b6e7d"); }
    ctx.fillStyle = riverGrad;
  } else {
    ctx.fillStyle = night ? "#24402f" : "#6fbf4e";
  }
  ctx.fillRect(0, HORIZON, W, H - HORIZON);
  if (onRiver) {
    // godhuli surjer reflection-er poth majhkhane jholkay
    for (let i = 0; i < 22; i++) {
      const ry = HORIZON + 8 + i * 13;
      const rw = 18 + i * 7 + Math.sin(now / 280 + i * 1.6) * 14;
      ctx.fillStyle = night ? "rgba(255,248,214,0.16)" : "rgba(255,205,110,0.30)";
      ctx.beginPath(); ctx.ellipse(W / 2 + 130 + Math.sin(now / 360 + i) * 12, ry, rw, 2.6, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.lineWidth = 2;
    for (let i = 0; i < 34; i++) {
      const wx = hash01(i * 19) * W;
      const wy = HORIZON + 22 + hash01(i * 23 + Math.floor(now / 900)) * 260;
      ctx.beginPath(); ctx.arc(wx, wy, 12 + hash01(i) * 18, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    }
    // pasher decorative trawler dure ghure beray (kaj nai, huda sundor)
    for (let i = 0; i < 4; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      const prog = ((hash01(i * 31) + (now * (0.006 + i * 0.002) * dir) / 100000) % 1 + 1) % 1;
      const bx = 60 + prog * (W - 120);
      const by = HORIZON + 34 + i * 44 + Math.sin(now / 480 + i * 2) * 2.5;
      const sc = 0.34 + i * 0.13;
      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(dir * sc, sc);
      ctx.globalAlpha = 0.92;
      ctx.fillStyle = "rgba(20,70,95,0.30)";
      ctx.beginPath(); ctx.ellipse(0, 36, 86, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ["#7a4a20", "#6d4c2f", "#8d5524", "#5d4037"][i] ?? "#7a4a20";
      ctx.beginPath();
      ctx.moveTo(-86, 0); ctx.lineTo(92, 0); ctx.lineTo(64, 30); ctx.lineTo(-58, 30); ctx.closePath(); ctx.fill();
      ctx.fillStyle = ["#1565c0", "#2e7d32", "#e4572e", "#7b2d8b"][i] ?? "#e4572e";
      rr(ctx, -56, -44, 104, 12, 6); ctx.fill();
      ctx.strokeStyle = "#6d4c2f"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-48, -32); ctx.lineTo(-48, 0); ctx.moveTo(40, -32); ctx.lineTo(40, 0); ctx.stroke();
      glowDot(ctx, 62, -18, 22, "rgba(255,205,90,0.9)", night ? 0.9 : 0.45);
      ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 2.4;
      for (let k = 0; k < 3; k++) {
        ctx.beginPath(); ctx.arc(-78 - k * 24, 24, 11 + k * 5, Math.PI * 1.05, Math.PI * 1.7); ctx.stroke();
      }
      ctx.restore();
    }
  }
  if (inCampus) {
    ctx.fillStyle = night ? "rgba(43,179,192,0.14)" : "rgba(14,124,134,0.12)";
    ctx.fillRect(0, HORIZON, W, H - HORIZON);
  }

  // rasta (trapezoid) / trawler deck
  const roadGrad = ctx.createLinearGradient(0, HORIZON, 0, H);
  if (g.onBoat) { roadGrad.addColorStop(0, "#8a6238"); roadGrad.addColorStop(1, "#6d4c2f"); }
  else if (night) { roadGrad.addColorStop(0, "#343a46"); roadGrad.addColorStop(1, "#23272f"); }
  else { roadGrad.addColorStop(0, "#707a84"); roadGrad.addColorStop(1, "#454e57"); }
  ctx.fillStyle = roadGrad;
  ctx.beginPath();
  ctx.moveTo(W / 2 - roadHalfAt(1), H); ctx.lineTo(W / 2 + roadHalfAt(1), H);
  ctx.lineTo(W / 2 + roadHalfAt(0), HORIZON); ctx.lineTo(W / 2 - roadHalfAt(0), HORIZON);
  ctx.closePath(); ctx.fill();
  if (g.onBoat) woodPlanks(ctx, W / 2 - 300, H - 150, 600, 150);
  // veja rastar sheen (planar reflection)
  if (!g.onBoat) {
    const sheen = ctx.createLinearGradient(0, HORIZON, 0, H);
    sheen.addColorStop(0, cfg.rain ? "rgba(170,220,250,0.4)" : night ? "rgba(150,190,235,0.16)" : "rgba(255,220,170,0.22)");
    sheen.addColorStop(1, cfg.rain ? "rgba(130,200,240,0.2)" : "rgba(255,255,255,0.04)");
    ctx.fillStyle = sheen;
    ctx.beginPath();
    ctx.moveTo(W / 2 - roadHalfAt(1), H); ctx.lineTo(W / 2 + roadHalfAt(1), H);
    ctx.lineTo(W / 2 + roadHalfAt(0), HORIZON); ctx.lineTo(W / 2 - roadHalfAt(0), HORIZON);
    ctx.closePath(); ctx.fill();
  }
  // asphalt texture segment onujayi
  if (!g.onBoat) {
    ctx.fillStyle = "rgba(255,255,255,0.13)";
    for (let seg = 0; seg < 26; seg++) {
      const dx = seg * 64 - (g.x % 64);
      const pr = project(dx, 1);
      for (let k = 0; k < 5; k++) {
        const lx = W / 2 + (hash01(seg * 31 + k * 7 + Math.floor(g.x / 64)) - 0.5) * 2 * roadHalfAt(pr.s) * 0.92;
        ctx.fillRect(lx, pr.y, Math.max(1, 4 * pr.s), Math.max(1, 2 * pr.s));
      }
    }
  }
  // lane line: sada dash, horizon-e mile jay
  if (!g.onBoat) {
    for (const boundary of [-0.5, 0.5]) {
      for (let seg = 0; seg < 20; seg++) {
        const dx0 = seg * 92 - (g.x % 92);
        const dx1 = dx0 + 46;
        const a = project(dx0, 1 + boundary);
        const b = project(dx1, 1 + boundary);
        ctx.fillStyle = "rgba(255,255,255,0.92)";
        ctx.beginPath();
        ctx.moveTo(a.x - 4.5 * a.s, a.y); ctx.lineTo(a.x + 4.5 * a.s, a.y);
        ctx.lineTo(b.x + 4.5 * b.s, b.y); ctx.lineTo(b.x - 4.5 * b.s, b.y);
        ctx.closePath(); ctx.fill();
      }
    }
    for (const edge of [-1.72, 1.72]) {
      const a = project(0, 1 + edge);
      const b = project(2400, 1 + edge);
      ctx.strokeStyle = "#ffd93b"; ctx.lineWidth = 5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(a.x, H); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    // tomar lane-e sobuj alo
    const la = project(0, g.lanePos);
    const lb = project(1500, g.lane);
    ctx.fillStyle = "rgba(90,230,170,0.13)";
    ctx.beginPath();
    ctx.moveTo(la.x - 108, H); ctx.lineTo(la.x + 108, H);
    ctx.lineTo(lb.x + 108 * lb.s, lb.y); ctx.lineTo(lb.x - 108 * lb.s, lb.y);
    ctx.closePath(); ctx.fill();
    // bipod lane lal
    const danger = g.traffic.find((t) => (t.kind === "bus" || t.kind === "truck") && t.lane === g.lane && t.x - g.x > 60 && t.x - g.x < 860 && !inCampus);
    if (danger && Math.sin(now / 130) > -0.25) {
      const da = project(0, g.lanePos);
      const db = project(danger.x - g.x, danger.lane);
      ctx.fillStyle = "rgba(230,50,40,0.22)";
      ctx.beginPath();
      ctx.moveTo(da.x - 108, H); ctx.lineTo(da.x + 108, H);
      ctx.lineTo(db.x + 108 * db.s, db.y); ctx.lineTo(db.x - 108 * db.s, db.y);
      ctx.closePath(); ctx.fill();
      ctx.font = '800 20px "Hind Siliguri", sans-serif'; ctx.textAlign = "center";
      ctx.fillStyle = "#ff3b30";
      ctx.fillText(`⚠️ ${TRAFFIC_LABEL[danger.kind]} এই lane-এ সামনে! lane বদলাও ◀ ▶`, W / 2, HORIZON - 14);
    }
  }

  // rastar dui pashe instancing: gachh, dokan, bari, lamp, manush
  const firstIdx = Math.floor((g.x - 120) / 170);
  for (let idx = firstIdx + 11; idx >= firstIdx; idx--) {
    const worldX = idx * 170 + hash01(idx * 3) * 60;
    const dx = worldX - g.x;
    if (dx < -80) continue;
    const pr = project(dx, 1);
    for (const side of [-1, 1] as const) {
      const h = hash01(idx * 7 + (side > 0 ? 100 : 0));
      const sx = W / 2 + side * (roadHalfAt(pr.s) + (56 + h * 74) * pr.s);
      if (sx < -160 || sx > W + 160) continue;
      const s = pr.s;
      const baseY = pr.y + 8 * s;
      const riverZone = inRiverZone(worldX);
      const type = riverZone ? 0 : Math.floor(h * 4);
      if (type === 0) {
        // gachh
        softShadow(ctx, sx + 16 * s, baseY, 62 * s, 0.2);
        ctx.fillStyle = "#6d4c2f";
        ctx.fillRect(sx - 5 * s, baseY - 74 * s, 10 * s, 74 * s);
        ctx.fillStyle = night ? "#1d4a38" : ["#3d9970", "#2e8b57", "#57a773"][idx % 3] ?? "#3d9970";
        const sway = Math.sin(now / 620 + worldX) * 5 * s;
        ctx.beginPath();
        ctx.arc(sx + sway, baseY - 104 * s, 46 * s, 0, Math.PI * 2);
        ctx.arc(sx - 34 * s + sway, baseY - 76 * s, 30 * s, 0, Math.PI * 2);
        ctx.arc(sx + 34 * s + sway, baseY - 76 * s, 30 * s, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === 1) {
        // lamp: bloom + volumetric cone + veja rastay reflection
        ctx.strokeStyle = night ? "#9fb6c9" : "#546e7a"; ctx.lineWidth = Math.max(1.4, 6 * s); ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, baseY); ctx.lineTo(sx, baseY - 148 * s); ctx.lineTo(sx - side * 34 * s, baseY - 158 * s);
        ctx.stroke();
        const lampX = sx - side * 38 * s;
        const lampY = baseY - 154 * s;
        ctx.fillStyle = night || cfg.rain ? "#ffd93b" : "#cfd8dc";
        ctx.beginPath(); ctx.arc(lampX, lampY, Math.max(2, 9 * s), 0, Math.PI * 2); ctx.fill();
        if (night || cfg.rain) {
          glowDot(ctx, lampX, lampY, 76 * s, "rgba(255,217,59,0.85)", 0.6);
          const cone = ctx.createLinearGradient(0, lampY, 0, baseY + 30 * s);
          cone.addColorStop(0, "rgba(255,226,130,0.30)");
          cone.addColorStop(1, "rgba(255,226,130,0)");
          ctx.fillStyle = cone;
          ctx.beginPath();
          ctx.moveTo(lampX, lampY); ctx.lineTo(lampX - 58 * s, baseY + 34 * s); ctx.lineTo(lampX + 58 * s, baseY + 34 * s);
          ctx.closePath(); ctx.fill();
          const refl = ctx.createLinearGradient(0, baseY, 0, baseY + 90 * s);
          refl.addColorStop(0, "rgba(255,217,59,0.45)");
          refl.addColorStop(1, "rgba(255,217,59,0)");
          ctx.fillStyle = refl;
          ctx.fillRect(lampX - side * 30 * s - 9 * s, baseY, 18 * s, 90 * s);
        }
      } else if (type === 2) {
        // manush: rastar dhare hete jachhe
        const walk = Math.sin(now / 170 + idx * 2 + side) * 9 * s;
        softShadow(ctx, sx, baseY, 26 * s, 0.24);
        ctx.strokeStyle = "#37474f"; ctx.lineWidth = Math.max(1.6, 8 * s); ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(sx, baseY - 42 * s); ctx.lineTo(sx + walk, baseY); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(sx, baseY - 42 * s); ctx.lineTo(sx - walk, baseY); ctx.stroke();
        ctx.fillStyle = ["#e4572e", "#7b2d8b", "#2e7d32", "#f2b705"][Math.abs(idx) % 4] ?? "#e4572e";
        rr(ctx, sx - 15 * s, baseY - 84 * s, 30 * s, 46 * s, 8 * s); ctx.fill();
        ctx.fillStyle = h > 0.5 ? "#e0ac69" : "#8d5524";
        ctx.beginPath(); ctx.arc(sx, baseY - 98 * s, 14 * s, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#222";
        ctx.beginPath(); ctx.arc(sx, baseY - 104 * s, 14 * s, Math.PI, Math.PI * 2); ctx.fill();
      } else {
        // bari / dokan: iter texture, signboard bloom
        const bw = (118 + h * 56) * s;
        const bh = (104 + h * 76) * s;
        softShadow(ctx, sx + 14 * s, baseY, bw * 0.62, 0.18);
        ctx.fillStyle = night ? "#22304f" : ["#f6c177", "#a8dadc", "#f4a6b7", "#c3e6a0"][Math.abs(idx) % 4] ?? "#a8dadc";
        rr(ctx, sx - bw / 2, baseY - bh, bw, bh, 6 * s); ctx.fill();
        if (s > 0.22) brickTexture(ctx, sx - bw / 2, baseY - bh, bw, bh, Math.abs(idx) + 3);
        ctx.fillStyle = night ? "#31435f" : "#b3543f";
        ctx.beginPath();
        ctx.moveTo(sx - bw / 2 - 8 * s, baseY - bh + 4 * s);
        ctx.lineTo(sx, baseY - bh - 30 * s);
        ctx.lineTo(sx + bw / 2 + 8 * s, baseY - bh + 4 * s);
        ctx.closePath(); ctx.fill();
        for (let wy = 0; wy < 3; wy++) {
          for (let wxI = 0; wxI < 3; wxI++) {
            if (hash01(idx * 31 + wy * 7 + wxI) < 0.3) continue;
            const winX = sx - bw / 2 + (16 + wxI * 34) * s;
            const winY = baseY - bh + (18 + wy * 34) * s;
            if (night) glowDot(ctx, winX + 8 * s, winY + 9 * s, 24 * s, "rgba(255,217,59,0.8)", 0.5);
            ctx.fillStyle = night ? "#ffd93b" : "rgba(255,255,255,0.8)";
            ctx.fillRect(winX, winY, 16 * s, 19 * s);
          }
        }
        if (h > 0.62 && s > 0.2) {
          const signs = ["চা স্টল", "হোটেল", "মুদি দোকান", "ফার্মেসি", "বই ঘর"];
          ctx.fillStyle = ["#e4572e", "#0e7c86", "#7b2d8b"][Math.abs(idx) % 3] ?? "#e4572e";
          if (night) { ctx.save(); ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 16; }
          rr(ctx, sx - bw / 2 + 6 * s, baseY - 46 * s, bw - 12 * s, 28 * s, 5 * s); ctx.fill();
          if (night) ctx.restore();
          ctx.fillStyle = "#ffffff";
          ctx.font = `800 ${Math.max(9, 17 * s)}px "Hind Siliguri", sans-serif`; ctx.textAlign = "center";
          ctx.fillText(signs[Math.abs(idx) % signs.length] ?? "দোকান", sx, baseY - 26 * s);
        }
      }
    }
  }

  // samner jinish gula: dure theke kache ek ek kore ako
  type Renderable = { dx: number; draw: () => void };
  const items: Renderable[] = [];

  for (const t of g.traffic) {
    if (g.onBoat || inCampusZone(t.x)) continue;
    const dx = t.x - g.x;
    if (dx < -160 || dx > 1750) continue;
    items.push({
      dx,
      draw: () => {
        const pr = project(dx, t.lane);
        const s = pr.s;
        if (t.kind === "crow") {
          const cy = pr.y - 118 * s + Math.sin(now / 180 + t.x) * 9 * s;
          const flap = Math.sin(now / 70) * 20 * s;
          ctx.fillStyle = "#263238";
          ctx.beginPath(); ctx.ellipse(pr.x, cy, 24 * s, 12 * s, 0, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(pr.x - 22 * s, cy - 6 * s, 10 * s, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#f2b705";
          ctx.beginPath();
          ctx.moveTo(pr.x - 30 * s, cy - 6 * s); ctx.lineTo(pr.x - 44 * s, cy - 2 * s); ctx.lineTo(pr.x - 30 * s, cy + 2 * s);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = "#37474f";
          ctx.beginPath();
          ctx.moveTo(pr.x - 4 * s, cy - 7 * s);
          ctx.quadraticCurveTo(pr.x + 10 * s, cy - 34 * s - flap, pr.x + 34 * s, cy - 22 * s - flap);
          ctx.quadraticCurveTo(pr.x + 14 * s, cy - 4 * s, pr.x + 3 * s, cy);
          ctx.closePath(); ctx.fill();
          if (s > 0.3) {
            ctx.font = `800 ${Math.max(11, 17 * s)}px "Hind Siliguri", sans-serif`; ctx.textAlign = "center";
            ctx.fillStyle = night ? "#ffe9a8" : "#b3261e";
            ctx.fillText(t.lane === g.lane ? "কা কা! lane বদলাও ◀▶ বা হর্ন 📣" : "কা কা!", pr.x, cy - 40 * s);
          }
          return;
        }
        const broken = now < t.brokenUntil;
        const w = (t.kind === "bus" ? 196 : t.kind === "truck" ? 182 : t.kind === "car" ? 158 : t.kind === "rickshaw" ? 126 : 132) * s;
        const hgt = (t.kind === "bus" ? 168 : t.kind === "truck" ? 158 : t.kind === "car" ? 104 : t.kind === "rickshaw" ? 132 : 116) * s * (broken ? 0.82 : 1);
        softShadow(ctx, pr.x, pr.y + 8 * s, w * 0.58, 0.32);
        // veja rastay headlight-er reflection
        if (night || cfg.rain) {
          const refl = ctx.createLinearGradient(0, pr.y, 0, pr.y + 110 * s);
          refl.addColorStop(0, "rgba(255,233,168,0.5)");
          refl.addColorStop(1, "rgba(255,233,168,0)");
          ctx.fillStyle = refl;
          ctx.fillRect(pr.x - w * 0.36, pr.y, w * 0.2, 110 * s);
          ctx.fillRect(pr.x + w * 0.16, pr.y, w * 0.2, 110 * s);
        }
        ctx.fillStyle = t.kind === "bus" || t.kind === "truck" ? "#e4572e" : t.kind === "car" ? (["#d32f2f", "#1565c0", "#6a1b9a", "#00838f"][Math.abs(Math.floor(t.x / 1000)) % 4] ?? "#d32f2f") : t.kind === "rickshaw" ? "#f2b705" : "#2e9e4f";
        rr(ctx, pr.x - w / 2, pr.y - hgt, w, hgt - 14 * s, 14 * s); ctx.fill();
        if (t.kind === "rickshaw") {
          // canopy hood + driver + passenger mukh samne
          ctx.fillStyle = "#e4572e";
          ctx.beginPath(); ctx.arc(pr.x, pr.y - hgt + 8 * s, w * 0.46, Math.PI, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#8d5524";
          ctx.beginPath(); ctx.arc(pr.x, pr.y - hgt * 0.52, 13 * s, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#e0ac69";
          ctx.beginPath(); ctx.arc(pr.x - w * 0.24, pr.y - hgt * 0.66, 11 * s, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(pr.x + w * 0.24, pr.y - hgt * 0.66, 11 * s, 0, Math.PI * 2); ctx.fill();
        }
        if (broken) {
          // vanga crack samne jholkay
          ctx.strokeStyle = "rgba(38,50,56,0.9)"; ctx.lineWidth = Math.max(1.6, 3.4 * s);
          ctx.beginPath();
          ctx.moveTo(pr.x - w * 0.34, pr.y - hgt); ctx.lineTo(pr.x - w * 0.1, pr.y - hgt * 0.55); ctx.lineTo(pr.x - w * 0.26, pr.y - 20 * s);
          ctx.moveTo(pr.x + w * 0.3, pr.y - hgt); ctx.lineTo(pr.x + w * 0.08, pr.y - hgt * 0.5); ctx.lineTo(pr.x + w * 0.24, pr.y - 18 * s);
          ctx.stroke();
        }
        if (t.kind === "truck") {
          ctx.fillStyle = "#283593";
          rr(ctx, pr.x - w / 2, pr.y - hgt - 26 * s, w, 44 * s, 8 * s); ctx.fill();
          ctx.fillStyle = "#f2b705";
          rr(ctx, pr.x - w / 2, pr.y - hgt - 26 * s, w, 14 * s, 7 * s); ctx.fill();
        }
        if (t.kind === "bus") {
          ctx.fillStyle = "#f2b705";
          ctx.fillRect(pr.x - w / 2, pr.y - hgt * 0.42, w, 15 * s);
        }
        // windshield
        ctx.fillStyle = night ? "#ffe9a8" : "#bfe6e9";
        rr(ctx, pr.x - w * 0.4, pr.y - hgt + 16 * s, w * 0.8, hgt * 0.34, 8 * s); ctx.fill();
        ctx.strokeStyle = "rgba(30,40,50,0.5)"; ctx.lineWidth = Math.max(1, 3 * s);
        ctx.beginPath(); ctx.moveTo(pr.x, pr.y - hgt + 16 * s); ctx.lineTo(pr.x, pr.y - hgt + 16 * s + hgt * 0.34); ctx.stroke();
        // driver-er mukh windshield-er pichone
        ctx.fillStyle = "#8d5524";
        ctx.beginPath(); ctx.arc(pr.x - w * 0.2, pr.y - hgt + 16 * s + hgt * 0.2, 11 * s, 0, Math.PI * 2); ctx.fill();
        // grille + number plate + morche
        ctx.fillStyle = "#37474f";
        rr(ctx, pr.x - w * 0.26, pr.y - 52 * s, w * 0.52, 22 * s, 5 * s); ctx.fill();
        ctx.fillStyle = "#ffffff";
        rr(ctx, pr.x - w * 0.17, pr.y - 27 * s, w * 0.34, 15 * s, 3 * s); ctx.fill();
        if (s > 0.3) rustSpots(ctx, pr.x - w / 2, pr.y - hgt, w, hgt, t.kind === "bus" ? 21 : 13);
        // headlight bloom + volumetric cone camera-r dike
        for (const hx of [pr.x - w * 0.38, pr.x + w * 0.38]) {
          if (night || cfg.rain) {
            glowDot(ctx, hx, pr.y - 42 * s, 52 * s, "rgba(255,233,168,0.95)", 0.8);
            const cone = ctx.createLinearGradient(0, pr.y - 42 * s, 0, pr.y + 120 * s);
            cone.addColorStop(0, "rgba(255,233,168,0.3)");
            cone.addColorStop(1, "rgba(255,233,168,0)");
            ctx.fillStyle = cone;
            ctx.beginPath();
            ctx.moveTo(hx, pr.y - 42 * s);
            ctx.lineTo(hx - 44 * s, pr.y + 124 * s); ctx.lineTo(hx + 44 * s, pr.y + 124 * s);
            ctx.closePath(); ctx.fill();
          }
          ctx.fillStyle = "#ffd93b";
          ctx.beginPath(); ctx.arc(hx, pr.y - 42 * s, 10 * s, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fff8d6";
          ctx.beginPath(); ctx.arc(hx, pr.y - 42 * s, 5.5 * s, 0, Math.PI * 2); ctx.fill();
        }
        drawWheel(ctx, pr.x - w * 0.36, pr.y - 12 * s, 17 * s, -t.x / 14);
        drawWheel(ctx, pr.x + w * 0.36, pr.y - 12 * s, 17 * s, -t.x / 14);
        if (s > 0.34) {
          ctx.fillStyle = "#ffffff";
          ctx.font = `800 ${Math.max(11, 19 * s)}px "Baloo Da 2", sans-serif`; ctx.textAlign = "center";
          ctx.fillText(broken ? "💥 ভেঙে গেল!" : t.kind === "bus" ? "বরিশাল এক্সপ্রেস" : t.kind === "truck" ? "মালবাহী ট্রাক" : t.kind === "rickshaw" ? "রিক্সা" : t.kind === "car" ? "গাড়ি" : "অটো", pr.x, pr.y - hgt - (t.kind === "truck" ? 36 : 10) * s);
        }
      },
    });
  }

  for (const o of g.obstacles) {
    const ox = obstacleX(o, now);
    const dx = ox - g.x;
    if (dx < -80 || dx > 1600) continue;
    items.push({
      dx,
      draw: () => {
        const pr = project(dx, o.lane);
        const s = pr.s;
        if (o.kind === "goat" || o.kind === "cow") {
          const cs = o.kind === "cow" ? s * 1.45 : s;
          softShadow(ctx, pr.x, pr.y + 6 * cs, 44 * cs, 0.26);
          ctx.strokeStyle = "#e8e0cf"; ctx.lineWidth = Math.max(1.6, 6 * cs); ctx.lineCap = "round";
          for (const lx of [-20, -8, 10, 22]) {
            const step = Math.sin(now / 130 + o.x + lx) * 6 * s;
            ctx.beginPath(); ctx.moveTo(pr.x + lx * cs, pr.y - 30 * cs); ctx.lineTo(pr.x + (lx + step / Math.max(cs, 0.01) * 0.2) * cs, pr.y); ctx.stroke();
          }
          ctx.fillStyle = o.kind === "cow" ? "#f7f3ea" : "#f5f0e6";
          ctx.beginPath(); ctx.ellipse(pr.x, pr.y - 46 * cs, 38 * cs, 24 * cs, 0, 0, Math.PI * 2); ctx.fill();
          if (o.kind === "cow") {
            ctx.fillStyle = "#37474f";
            ctx.beginPath(); ctx.ellipse(pr.x - 12 * cs, pr.y - 52 * cs, 16 * cs, 12 * cs, 0.4, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.ellipse(pr.x + 18 * cs, pr.y - 38 * cs, 13 * cs, 10 * cs, -0.3, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#f7f3ea";
          }
          ctx.beginPath(); ctx.arc(pr.x - 40 * cs, pr.y - 64 * cs, 15 * cs, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#cbbfa5"; ctx.lineWidth = Math.max(1.4, 4 * cs);
          ctx.beginPath(); ctx.arc(pr.x - 46 * cs, pr.y - 82 * cs, 11 * cs, Math.PI * 0.9, Math.PI * 1.9); ctx.stroke();
          ctx.beginPath(); ctx.arc(pr.x - 32 * cs, pr.y - 82 * cs, 11 * cs, Math.PI * 0.9, Math.PI * 1.9); ctx.stroke();
          ctx.fillStyle = "#222";
          ctx.beginPath(); ctx.arc(pr.x - 46 * cs, pr.y - 66 * cs, 2.6 * cs, 0, Math.PI * 2); ctx.fill();
          if (cs > 0.4) {
            ctx.font = `800 ${Math.max(11, 16 * cs)}px "Hind Siliguri", sans-serif`; ctx.textAlign = "center";
            ctx.fillStyle = night ? "#ffe9a8" : "#7a2d12";
            ctx.fillText(o.kind === "cow" ? "হাম্বা! 🐄" : "ম্যা এ এ! 🐐", pr.x, pr.y - 102 * cs);
          }
        } else if (o.kind === "pothole") {
          ctx.fillStyle = "#242a30";
          ctx.beginPath(); ctx.ellipse(pr.x, pr.y, 52 * s, 15 * s, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#454e57";
          ctx.beginPath(); ctx.ellipse(pr.x - 12 * s, pr.y - 3 * s, 28 * s, 8 * s, 0, 0, Math.PI * 2); ctx.fill();
        } else {
          const pud = ctx.createLinearGradient(0, pr.y - 14 * s, 0, pr.y + 14 * s);
          pud.addColorStop(0, night ? "#8fc6e4" : "#cdeffb");
          pud.addColorStop(1, night ? "#2a6b8a" : "#57c4e5");
          ctx.fillStyle = pud;
          ctx.beginPath(); ctx.ellipse(pr.x, pr.y, 60 * s, 16 * s, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = Math.max(1, 2.4 * s);
          ctx.beginPath(); ctx.ellipse(pr.x, pr.y, (34 + Math.sin(now / 300) * 5) * s, 9 * s, 0, 0, Math.PI * 2); ctx.stroke();
        }
      },
    });
  }

  for (const c of g.collectibles) {
    if (c.taken) continue;
    const dx = c.x - g.x;
    if (dx < -60 || dx > 1500) continue;
    items.push({
      dx,
      draw: () => {
        const pr = project(dx, c.lane);
        const s = pr.s;
        const cy = pr.y - (86 + (Math.sin(now / 320 + c.x) * 7)) * s;
        if (c.kind === "honey") {
          drawHoneyJar(ctx, pr.x, cy, Math.max(0.35, s * 1.15), now);
          return;
        }
        glowDot(ctx, pr.x, cy, 34 * s, "rgba(255,217,59,0.8)", 0.45);
        if (c.kind === "coin") {
          ctx.fillStyle = "#f2b705";
          ctx.beginPath(); ctx.arc(pr.x, cy, 19 * s, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#c98f04"; ctx.lineWidth = Math.max(1, 3.4 * s);
          ctx.beginPath(); ctx.arc(pr.x, cy, 13.5 * s, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = "#7a5600";
          ctx.font = `800 ${Math.max(9, 19 * s)}px sans-serif`; ctx.textAlign = "center";
          ctx.fillText("৳", pr.x, cy + 6 * s);
        } else if (c.kind === "cha") {
          ctx.fillStyle = "#ffffff";
          rr(ctx, pr.x - 17 * s, cy - 13 * s, 34 * s, 26 * s, 5 * s); ctx.fill();
          ctx.fillStyle = "#b5651d";
          ctx.fillRect(pr.x - 17 * s, cy - 13 * s, 34 * s, 8 * s);
          ctx.strokeStyle = "#dddddd"; ctx.lineWidth = Math.max(1, 4 * s);
          ctx.beginPath(); ctx.arc(pr.x + 23 * s, cy, 9 * s, -Math.PI / 2, Math.PI / 2); ctx.stroke();
        } else {
          ctx.fillStyle = "#283593";
          rr(ctx, pr.x - 16 * s, cy - 21 * s, 32 * s, 42 * s, 4 * s); ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(pr.x - 11 * s, cy - 16 * s, 22 * s, 32 * s);
        }
      },
    });
  }

  // stop signboard samne
  for (const st of STOPS) {
    const dx = st.x - g.x;
    if (dx < -40 || dx > 1600) continue;
    items.push({
      dx,
      draw: () => {
        const pr = project(dx, 1);
        const s = pr.s;
        const sx = W / 2 + roadHalfAt(s) + 92 * s;
        ctx.fillStyle = "#6d4c2f";
        ctx.fillRect(sx - 4 * s, pr.y - 128 * s, 8 * s, 128 * s);
        ctx.font = `800 ${Math.max(10, 21 * s)}px "Baloo Da 2", sans-serif`;
        const tw = Math.max(80 * s, ctx.measureText(st.name).width + 30 * s);
        ctx.fillStyle = "#0e7c86";
        if (night) { ctx.save(); ctx.shadowColor = "#2bb3c0"; ctx.shadowBlur = 16; }
        rr(ctx, sx - tw / 2, pr.y - 178 * s, tw, 52 * s, 10 * s); ctx.fill();
        if (night) ctx.restore();
        ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
        ctx.fillText(st.name, sx, pr.y - 143 * s);
      },
    });
  }

  // BEC main gate arch samne
  {
    const dx = GATE_X + 11 - g.x;
    if (dx > -120 && dx < 1750) {
      items.push({
        dx,
        draw: () => {
          const pr = project(dx, 1);
          const s = pr.s;
          const half = roadHalfAt(s) + 26 * s;
          ctx.fillStyle = "#0e7c86";
          ctx.fillRect(W / 2 - half - 12 * s, pr.y - 215 * s, 24 * s, 215 * s);
          ctx.fillRect(W / 2 + half - 12 * s, pr.y - 215 * s, 24 * s, 215 * s);
          if (night) { ctx.save(); ctx.shadowColor = "#2bb3c0"; ctx.shadowBlur = 20; }
          rr(ctx, W / 2 - half - 26 * s, pr.y - 282 * s, (half + 26 * s) * 2, 74 * s, 12 * s); ctx.fill();
          if (night) ctx.restore();
          ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
          ctx.font = `800 ${Math.max(11, 27 * s)}px "Baloo Da 2", sans-serif`;
          ctx.fillText("Barishal Engineering College", W / 2, pr.y - 236 * s);
          loadBecImages();
          if (becEmblemImg && becEmblemImg.complete && becEmblemImg.naturalWidth > 0 && s > 0.24) {
            for (const ex of [W / 2 - half - 2 * s, W / 2 + half + 2 * s]) {
              ctx.fillStyle = "#ffffff";
              ctx.beginPath(); ctx.arc(ex, pr.y - 245 * s, 27 * s, 0, Math.PI * 2); ctx.fill();
              ctx.drawImage(becEmblemImg, ex - 24 * s, pr.y - 245 * s - 24 * s, 48 * s, 47 * s);
            }
          }
        },
      });
    }
  }

  // andolon crowd samne (campus-er vitore)
  if (inCampus) {
    const dx = ANDOLON_X - g.x;
    if (dx > -200 && dx < 1500) {
      items.push({
        dx,
        draw: () => {
          const pr = project(dx, 1);
          const s = pr.s;
          const aside = g.andolonDone ? 150 * s : 0;
          ctx.strokeStyle = "#6d4c2f"; ctx.lineWidth = Math.max(1.6, 6 * s);
          ctx.beginPath();
          ctx.moveTo(W / 2 - 190 * s + aside, pr.y); ctx.lineTo(W / 2 - 190 * s + aside, pr.y - 225 * s);
          ctx.moveTo(W / 2 + 190 * s + aside, pr.y); ctx.lineTo(W / 2 + 190 * s + aside, pr.y - 225 * s);
          ctx.stroke();
          ctx.fillStyle = "#fffdf4";
          rr(ctx, W / 2 - 196 * s + aside, pr.y - 232 * s, 392 * s, 62 * s, 8 * s); ctx.fill();
          ctx.strokeStyle = "#b3261e"; ctx.lineWidth = Math.max(1.4, 3.4 * s);
          rr(ctx, W / 2 - 196 * s + aside, pr.y - 232 * s, 392 * s, 62 * s, 8 * s); ctx.stroke();
          ctx.fillStyle = "#b3261e"; ctx.textAlign = "center";
          ctx.font = `800 ${Math.max(11, 29 * s)}px "Baloo Da 2", sans-serif`;
          ctx.fillText("✊ আমাদের দাবি মানতে হবে!", W / 2 + aside, pr.y - 192 * s);
          const shirts = ["#e4572e", "#7b2d8b", "#2e7d32", "#f2b705", "#283593", "#0e7c86", "#e4572e"];
          shirts.forEach((shirt, i) => {
            const cx = W / 2 + (i - 3) * 58 * s + aside;
            const bob = Math.abs(Math.sin(now / 210 + i * 1.3)) * -9 * s;
            ctx.fillStyle = shirt;
            rr(ctx, cx - 19 * s, pr.y - 86 * s + bob, 38 * s, 58 * s, 9 * s); ctx.fill();
            ctx.fillStyle = i % 2 ? "#e0ac69" : "#8d5524";
            ctx.beginPath(); ctx.arc(cx, pr.y - 104 * s + bob, 17 * s, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#222";
            ctx.beginPath(); ctx.arc(cx, pr.y - 112 * s + bob, 17 * s, Math.PI, Math.PI * 2); ctx.fill();
            // placard
            const wave = Math.sin(now / 240 + i * 1.7) * 8 * s;
            ctx.strokeStyle = "#6d4c2f"; ctx.lineWidth = Math.max(1.2, 4 * s);
            ctx.beginPath(); ctx.moveTo(cx + 16 * s, pr.y - 70 * s + bob); ctx.lineTo(cx + 26 * s + wave, pr.y - 140 * s + bob); ctx.stroke();
            ctx.fillStyle = "#fffdf4";
            rr(ctx, cx - 8 * s + wave, pr.y - 176 * s + bob, 72 * s, 38 * s, 6 * s); ctx.fill();
            ctx.fillStyle = "#7a2d12";
            ctx.font = `800 ${Math.max(8, 15 * s)}px "Hind Siliguri", sans-serif`;
            ctx.fillText(["CT CANCEL", "ভাড়া কমাও", "চা ফ্রি চাই"][i % 3] ?? "দাবি মানো", cx + 28 * s + wave, pr.y - 151 * s + bob);
          });
        },
      });
    }
  }

  // finish flag samne
  {
    const dx = FINISH_X + 40 - g.x;
    if (dx > -80 && dx < 1700) {
      items.push({
        dx,
        draw: () => {
          const pr = project(dx, 1);
          const s = pr.s;
          const fx = W / 2 + roadHalfAt(s) + 40 * s;
          ctx.fillStyle = "#6d4c2f";
          ctx.fillRect(fx - 4 * s, pr.y - 210 * s, 8 * s, 210 * s);
          ctx.fillStyle = "#2e9e4f";
          ctx.beginPath();
          ctx.moveTo(fx + 4 * s, pr.y - 210 * s);
          ctx.lineTo(fx + 104 * s, pr.y - 184 * s + Math.sin(now / 200) * 5 * s);
          ctx.lineTo(fx + 4 * s, pr.y - 156 * s);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = "#ffffff"; ctx.textAlign = "left";
          ctx.font = `800 ${Math.max(10, 21 * s)}px "Baloo Da 2", sans-serif`;
          ctx.fillText("FINISH", fx + 14 * s, pr.y - 178 * s);
        },
      });
    }
  }

  items.sort((a, b) => b.dx - a.dx);
  for (const item of items) item.draw();

  // venge jawa animation ekdom samne (back/front view)
  if (g.breakFx && now < g.breakFx.until) {
    const pr = project(Math.max(30, g.breakFx.x - g.x), g.breakFx.lane);
    drawBreakFx(ctx, pr.x, pr.y - 92 * Math.max(0.55, pr.s), g.breakFx.label, Math.max(0.6, pr.s), now, g.breakFx.startedAt);
  }

  // horizon-e volumetric fog
  const fog = ctx.createLinearGradient(0, HORIZON - 30, 0, HORIZON + 130);
  fog.addColorStop(0, night ? "rgba(160,190,230,0)" : "rgba(255,240,220,0)");
  fog.addColorStop(0.45, night ? "rgba(160,190,230,0.28)" : cfg.rain ? "rgba(220,235,245,0.4)" : "rgba(255,240,220,0.3)");
  fog.addColorStop(1, "rgba(255,240,220,0)");
  ctx.fillStyle = fog;
  ctx.fillRect(0, HORIZON - 30, W, 160);

  drawPlayerPerspective(ctx, g, cfg, now, front);
}

// Player back/front view-e: rickshaw/van-er pichon ba samner dik,
// campus-e hatar somoy manush-er pichon ba mukh.
function drawPlayerPerspective(ctx: CanvasRenderingContext2D, g: GameState, cfg: DrawCfg, now: number, front: boolean) {
  const night = cfg.mode === "night";
  const ch = CHARACTERS.find((c) => c.id === cfg.charId) ?? CHARACTERS[0];
  const shirt = cfg.shirt ?? ch?.shirt ?? "#0e7c86";
  const skin = ch?.skin ?? "#c68642";
  const jumpH = Math.max(0, laneGroundY(g.lanePos) - g.y) * 1.15;
  const px = W / 2 + (g.lanePos - 1) * 228;
  const baseY = 486 - jumpH;
  const lean = (g.lane - g.lanePos) * 0.16 + (now < g.stumbleUntil ? Math.sin(now / 40) * 0.07 : 0);
  const bounce = g.moving ? Math.abs(Math.sin(now / 95)) * -4 : 0;

  if (cfg.ledColor) ledGlow(ctx, px, 488, 118, cfg.ledColor, now);
  softShadow(ctx, px, 490, 74 - jumpH * 0.22, 0.34);
  if (cfg.rain || night) {
    const refl = ctx.createLinearGradient(0, 486, 0, 500);
    refl.addColorStop(0, "rgba(255,217,59,0.4)");
    refl.addColorStop(1, "rgba(255,217,59,0)");
    ctx.fillStyle = refl;
    ctx.fillRect(px - 76, 486, 152, 14);
  }
  // headlight beam samner dike (back view-e rastay pore)
  if (!front && g.vehicle !== "none" && (night || cfg.rain)) {
    const beam = ctx.createLinearGradient(0, baseY - 70, 0, HORIZON + 60);
    beam.addColorStop(0, "rgba(255,233,168,0.34)");
    beam.addColorStop(1, "rgba(255,233,168,0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(px - 26, baseY - 66); ctx.lineTo(px + 26, baseY - 66);
    ctx.lineTo(px + 120, HORIZON + 70); ctx.lineTo(px - 120, HORIZON + 70);
    ctx.closePath(); ctx.fill();
  }

  ctx.save();
  ctx.translate(px, baseY + bounce);
  ctx.rotate(lean);
  // Main character ektu boro (owner), tobu upor theke vision-e samne clear
  ctx.scale(0.74, 0.74);

  const headBack = (x: number, y: number, r: number, hair: string) => {
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hair;
    ctx.beginPath(); ctx.arc(x, y - r * 0.14, r * 1.02, Math.PI * 0.92, Math.PI * 2.08); ctx.fill();
    if (cfg.charId === "studentGirl") {
      ctx.fillStyle = "#7b2d8b";
      rr(ctx, x - r * 1.05, y - r * 0.4, r * 0.62, r * 2.3, r * 0.3); ctx.fill();
    }
    if (cfg.charId === "rickshawHero") {
      ctx.fillStyle = "#e4572e";
      rr(ctx, x - r * 1.05, y - r * 1.12, r * 2.1, r * 0.62, r * 0.3); ctx.fill();
    }
  };
  const headFront = (x: number, y: number, r: number, hair: string, faceSkin: string) => {
    ctx.fillStyle = faceSkin;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hair;
    ctx.beginPath(); ctx.arc(x, y - r * 0.22, r * 1.0, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.fillStyle = "#222";
    ctx.beginPath(); ctx.arc(x - r * 0.36, y + r * 0.02, r * 0.11, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + r * 0.36, y + r * 0.02, r * 0.11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#222"; ctx.lineWidth = Math.max(1.4, r * 0.09); ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(x, y + r * 0.28, r * 0.42, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  };

  if (g.onBoat) {
    // trawler-er deck-e bosha, majhi samne
    ctx.fillStyle = "#8d5524";
    ctx.beginPath();
    ctx.moveTo(-150, 0); ctx.lineTo(150, 0); ctx.lineTo(104, -58); ctx.lineTo(-104, -58);
    ctx.closePath(); ctx.fill();
    woodPlanks(ctx, -140, -52, 280, 50);
    ctx.fillStyle = "#e4572e";
    rr(ctx, -104, -168, 208, 20, 9); ctx.fill();
    ctx.strokeStyle = "#6d4c2f"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-92, -148); ctx.lineTo(-92, -56); ctx.moveTo(92, -148); ctx.lineTo(92, -56); ctx.stroke();
    ctx.fillStyle = shirt;
    rr(ctx, -34, -108, 68, 62, 16); ctx.fill();
    if (front) headFront(0, -132, 27, "#222", skin);
    else headBack(0, -132, 27, "#222");
    // majhi
    ctx.fillStyle = "#2e7d32";
    rr(ctx, -96, -96, 44, 48, 12); ctx.fill();
    if (front) headFront(-74, -116, 19, "#222", "#8d5524");
    else headBack(-74, -116, 19, "#222");
  } else if (g.vehicle === "rickshaw") {
    drawWheel(ctx, -86, -24, 27, g.x / 13);
    drawWheel(ctx, 86, -24, 27, g.x / 13);
    drawWheel(ctx, 0, -16, 20, g.x / 13);
    if (!front) {
      // canopy-r pichon, passenger-er pith, driver-er matha samne upore
      ctx.fillStyle = "#5b4a2f";
      rr(ctx, -30, -196, 60, 44, 14); ctx.fill(); // driver torso dure
      headBack(0, -216, 21, "#222");
      ctx.fillStyle = cfg.rickshawColor ?? "#f2b705";
      ctx.beginPath(); ctx.arc(0, -96, 104, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = cfg.rickshawColor ? "#ffffff" : "#e4572e";
      ctx.globalAlpha = cfg.rickshawColor ? 0.35 : 1;
      ctx.beginPath(); ctx.arc(0, -96, 104, Math.PI * 1.28, Math.PI * 1.62); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "rgba(120,70,20,0.5)"; ctx.lineWidth = 3;
      for (const a of [1.15, 1.35, 1.5, 1.65, 1.85]) {
        ctx.beginPath();
        ctx.moveTo(Math.cos(Math.PI * a) * 30, -96 + Math.sin(Math.PI * a) * 30);
        ctx.lineTo(Math.cos(Math.PI * a) * 102, -96 + Math.sin(Math.PI * a) * 102);
        ctx.stroke();
      }
      ctx.fillStyle = cfg.rickshawColor ?? "#7b2d8b";
      rr(ctx, -88, -104, 176, 62, 16); ctx.fill(); // seat back
      ctx.fillStyle = shirt;
      rr(ctx, -36, -142, 72, 66, 17); ctx.fill(); // passenger pith
      ctx.strokeStyle = shirt; ctx.lineWidth = 15; ctx.lineCap = "round";
      const waveArm = Math.sin(now / 120) * 9;
      ctx.beginPath(); ctx.moveTo(-30, -128); ctx.lineTo(-72, -86); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(30, -128); ctx.lineTo(66 + waveArm * 0.4, -168 + waveArm); ctx.stroke();
      headBack(0, -168, 29, "#222");
      // orna/scarf batashe urche
      ctx.strokeStyle = "#e4572e"; ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(-14, -150);
      ctx.quadraticCurveTo(-58, -158 + Math.sin(now / 90) * 8, -88, -138 + Math.sin(now / 70) * 11);
      ctx.stroke();
    } else {
      // samne theke: driver-er mukh, handlebar, headlamp, pichone passenger
      ctx.fillStyle = cfg.rickshawColor ?? "#f2b705";
      ctx.beginPath(); ctx.arc(0, -112, 108, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = shirt;
      rr(ctx, -34, -168, 68, 58, 16); ctx.fill();
      headFront(0, -192, 27, "#222", skin);
      ctx.fillStyle = "#f2b705";
      rr(ctx, -40, -118, 80, 74, 18); ctx.fill(); // driver torso
      headFront(0, -146, 30, "#222", "#8d5524");
      ctx.fillStyle = "#e4572e";
      rr(ctx, -34, -182, 68, 17, 7); ctx.fill(); // gamchha
      ctx.strokeStyle = "#333"; ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-66, -96); ctx.quadraticCurveTo(0, -78, 66, -96); ctx.stroke();
      ctx.strokeStyle = "#f2b705"; ctx.lineWidth = 14;
      ctx.beginPath(); ctx.moveTo(-34, -104); ctx.lineTo(-62, -94); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(34, -104); ctx.lineTo(62, -94); ctx.stroke();
      if (night || cfg.rain) glowDot(ctx, 0, -66, 74, "rgba(255,233,168,0.95)", 0.85);
      ctx.fillStyle = "#ffd93b";
      ctx.beginPath(); ctx.arc(0, -66, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff8d6";
      ctx.beginPath(); ctx.arc(0, -66, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = cfg.rickshawColor ?? "#7b2d8b";
      rr(ctx, -92, -52, 184, 34, 12); ctx.fill();
    }
  } else if (g.vehicle === "van") {
    drawWheel(ctx, -104, -24, 27, g.x / 13);
    drawWheel(ctx, 104, -24, 27, g.x / 13);
    drawWheel(ctx, 0, -16, 20, g.x / 13);
    // canopy
    ctx.fillStyle = "#e4572e";
    ctx.beginPath(); ctx.arc(0, -118, 128, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f2b705";
    ctx.beginPath(); ctx.arc(0, -118, 128, Math.PI * 1.32, Math.PI * 1.58); ctx.fill();
    if (!front) {
      ctx.fillStyle = "#5b4a2f";
      rr(ctx, -27, -228, 54, 40, 12); ctx.fill();
      headBack(0, -246, 19, "#222");
    }
    // bench-e polapan + tumi majhkhane
    const bench = [
      { dx: -88, shirt: "#e4572e", skin: "#8d5524" },
      { dx: -46, shirt: "#7b2d8b", skin: "#e0ac69" },
      { dx: 0, shirt, skin },
      { dx: 46, shirt: "#2e7d32", skin: "#c68642" },
      { dx: 88, shirt: "#283593", skin: "#e0ac69" },
    ];
    bench.forEach((p, i) => {
      const bob = g.moving ? Math.abs(Math.sin(now / 95 + i * 1.4)) * -5 : 0;
      const big = i === 2;
      ctx.fillStyle = p.shirt;
      rr(ctx, p.dx - (big ? 30 : 24), -128 + bob, big ? 60 : 48, 62, 14); ctx.fill();
      if (front) headFront(p.dx, -150 + bob, big ? 26 : 21, "#222", p.skin);
      else {
        ctx.fillStyle = p.skin;
        ctx.beginPath(); ctx.arc(p.dx, -150 + bob, big ? 26 : 21, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = i === 1 || i === 4 ? "#7b2d8b" : "#222";
        ctx.beginPath(); ctx.arc(p.dx, -156 + bob, (big ? 26 : 21) * 1.02, Math.PI * 0.92, Math.PI * 2.08); ctx.fill();
      }
    });
    ctx.fillStyle = "#8d5524";
    rr(ctx, -126, -74, 252, 30, 9); ctx.fill();
    woodPlanks(ctx, -126, -74, 252, 30);
    ctx.fillStyle = "#0e7c86";
    rr(ctx, -118, -92, 236, 22, 9); ctx.fill();
    if (front) {
      // driver samne niche, handlebar + headlamp
      ctx.fillStyle = "#e4572e";
      rr(ctx, -36, -64, 72, 52, 16); ctx.fill();
      headFront(0, -88, 26, "#222", "#8d5524");
      ctx.strokeStyle = "#333"; ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-62, -44); ctx.quadraticCurveTo(0, -28, 62, -44); ctx.stroke();
      if (night || cfg.rain) glowDot(ctx, 0, -22, 62, "rgba(255,233,168,0.95)", 0.85);
      ctx.fillStyle = "#ffd93b";
      ctx.beginPath(); ctx.arc(0, -22, 14, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    // campus-e hata / rastay hata: rugged walk animation
    const swing = g.moving ? Math.sin(g.runPhase) * 26 : 0;
    const bobW = g.moving ? Math.abs(Math.sin(g.runPhase)) * -6 : 0;
    ctx.translate(0, bobW);
    ctx.strokeStyle = cfg.charId === "rickshawHero" ? "#2e7d32" : "#263238";
    ctx.lineWidth = 17; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-12, -78); ctx.lineTo(-14 + swing * 0.5, -38); ctx.lineTo(-16 + swing, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, -78); ctx.lineTo(14 - swing * 0.5, -38); ctx.lineTo(16 - swing, 0); ctx.stroke();
    ctx.fillStyle = "#263238";
    ctx.beginPath(); ctx.ellipse(-16 + swing, 2, 15, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(16 - swing, 2, 15, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = shirt;
    rr(ctx, -36, -158, 72, 88, 19); ctx.fill();
    if (!front && (cfg.charId === "student" || cfg.charId === "studentGirl")) {
      ctx.fillStyle = "#f2b705";
      rr(ctx, -30, -150, 60, 72, 15); ctx.fill(); // backpack pichone
      ctx.strokeStyle = "#c98f04"; ctx.lineWidth = 4;
      rr(ctx, -30, -150, 60, 72, 15); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-30, -116); ctx.lineTo(30, -116); ctx.stroke();
    }
    if (front && cfg.charId === "teacher") {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.moveTo(-13, -158); ctx.lineTo(13, -158); ctx.lineTo(0, -104); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#b3261e";
      rr(ctx, -5, -150, 10, 38, 4); ctx.fill();
    }
    ctx.strokeStyle = shirt; ctx.lineWidth = 15;
    ctx.beginPath(); ctx.moveTo(-32, -142); ctx.lineTo(-52 - swing * 0.7, -88); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(32, -142); ctx.lineTo(52 + swing * 0.7, -88); ctx.stroke();
    if (front) headFront(0, -188, 31, "#222", skin);
    else headBack(0, -188, 31, "#222");
    // orna batashe
    ctx.strokeStyle = "#e4572e"; ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-16, -168);
    ctx.quadraticCurveTo(-58, -176 + Math.sin(now / 90) * 8, -90, -152 + Math.sin(now / 70) * 12);
    ctx.stroke();
  }
  ctx.restore();

  // name plate + shout bubble
  const plateName = cfg.name.trim().split(/\s+/)[0] || "";
  const plateY = baseY - (g.vehicle === "van" ? 178 : g.vehicle === "rickshaw" ? 158 : 148);
  if (plateName) {
    ctx.font = '800 17px "Baloo Da 2", sans-serif';
    const tw = ctx.measureText(plateName).width + 24;
    ctx.fillStyle = "rgba(14,124,134,0.94)";
    rr(ctx, px - tw / 2, plateY - 18, tw, 26, 13); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
    ctx.fillText(plateName, px, plateY);
  }
  if (now < g.shoutUntil && g.shoutText) {
    ctx.font = '800 17px "Hind Siliguri", sans-serif';
    const label = g.shoutText.length > 52 ? `${g.shoutText.slice(0, 52)}…` : g.shoutText;
    const tw = Math.min(440, ctx.measureText(label).width + 28);
    const bx = Math.max(tw / 2 + 8, Math.min(W - tw / 2 - 8, px + 70));
    const by = Math.max(58, plateY - 52);
    ctx.fillStyle = "rgba(255,253,244,0.97)";
    rr(ctx, bx - tw / 2, by - 20, tw, 34, 14); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bx - 8, by + 13); ctx.lineTo(bx + 10, by + 13); ctx.lineTo(bx - 2, by + 30);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#7a2d12"; ctx.textAlign = "center";
    ctx.fillText(label, bx, by + 3);
  }
}

// Cinematic color grading + vignette + falling leaves + brishti:
// sob view-er uporei pore, tai puro game-tai cinema-r moto lage.
function drawAtmosphere(ctx: CanvasRenderingContext2D, cfg: DrawCfg, now: number) {
  const night = cfg.mode === "night";
  const grade = ctx.createLinearGradient(0, 0, W, H);
  if (night) {
    grade.addColorStop(0, "rgba(40,60,140,0.16)");
    grade.addColorStop(0.55, "rgba(20,40,80,0.05)");
    grade.addColorStop(1, "rgba(90,40,110,0.14)");
  } else {
    grade.addColorStop(0, "rgba(255,190,110,0.13)");
    grade.addColorStop(0.55, "rgba(255,240,200,0.03)");
    grade.addColorStop(1, "rgba(10,90,100,0.14)");
  }
  ctx.fillStyle = grade;
  ctx.fillRect(0, 0, W, H);
  const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  vig.addColorStop(0, "rgba(0,20,30,0)");
  vig.addColorStop(1, night ? "rgba(0,8,24,0.42)" : "rgba(0,30,40,0.26)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // batashe jhora pata
  for (let i = 0; i < 24; i++) {
    const speed = 26 + hash01(i * 3) * 34;
    const lx = ((hash01(i * 7) * (W + 160) + now / (46 + hash01(i) * 40)) % (W + 160)) - 80 + Math.sin(now / 520 + i * 2.1) * 22;
    const ly = ((hash01(i * 11) * (H + 80) + (now / 1000) * speed) % (H + 80)) - 40;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(now / 420 + i * 1.7);
    ctx.fillStyle = ["rgba(110,190,90,0.85)", "rgba(240,170,60,0.85)", "rgba(220,110,60,0.8)"][i % 3] ?? "rgba(110,190,90,0.85)";
    ctx.beginPath(); ctx.ellipse(0, 0, 7, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(90,60,30,0.6)"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(8, 0); ctx.stroke();
    ctx.restore();
  }

  if (cfg.rain) {
    ctx.strokeStyle = "rgba(190,225,250,0.55)";
    ctx.lineWidth = 1.7; ctx.lineCap = "round";
    ctx.beginPath();
    for (let i = 0; i < 110; i++) {
      const rx = ((hash01(i * 13) * (W + 120) + now / 9) % (W + 120)) - 60;
      const ry = ((hash01(i * 17) * (H + 60) + now / 2.6) % (H + 60)) - 30;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 7, ry + 21);
    }
    ctx.stroke();
    // rastay brishtir chhitke pora
    ctx.strokeStyle = "rgba(200,235,255,0.7)";
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 26; i++) {
      const sx = hash01(i * 23 + Math.floor(now / 240)) * W;
      const sy = H - 12 - hash01(i * 29 + Math.floor(now / 240)) * 66;
      ctx.beginPath(); ctx.ellipse(sx, sy, 7, 2.4, 0, 0, Math.PI * 2); ctx.stroke();
    }
    const fogBand = ctx.createLinearGradient(0, H - 190, 0, H);
    fogBand.addColorStop(0, "rgba(210,230,245,0)");
    fogBand.addColorStop(1, "rgba(210,230,245,0.16)");
    ctx.fillStyle = fogBand;
    ctx.fillRect(0, H - 190, W, 190);
  }
}

function draw(ctx: CanvasRenderingContext2D, g: GameState, cfg: DrawCfg, now: number) {
  if (cfg.view === "side") drawSide(ctx, g, cfg, now);
  else drawPerspective(ctx, g, cfg, now);
  drawAtmosphere(ctx, cfg, now);
  drawHudOverlay(ctx, g);
}
