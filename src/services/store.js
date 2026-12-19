// Store.js - Mock LocalStorage Database for standalone operation and dynamic Admin/User updates
import { db } from './firebase';
import { doc, onSnapshot, setDoc, updateDoc, getDoc } from 'firebase/firestore';
import { sendWelcomeEmail } from './emailjs';


const DEFAULT_USERS = [
  {
    "id": "user-jae",
    "email": "ryetubarc@instaddr.win",
    "password": "password123",
    "fullName": "Jae",
    "vaultNumber": "9705385967",
    "balance": 4131795,
    "availableBalance": 4131795,
    "dob": "1988-03-22",
    "vaultSignatureKey": "XXX-XX-5967",
    "phoneNumber": "",
    "address": "12 Marina Boulevard",
    "city": "Singapore",
    "state": "Singapore",
    "zip": "018982",
    "country": "SINGAPORE",
    "role": "user",
    "status": "active",
    "depositsDisabled": false,
    "transfersDisabled": true,
    "isVerified": true,
    "activityLogOTP": "970538",
    "smartSavings": 500,
    "rewardsBalance": 250,
    "occupation": "Private Wealth Investor",
    "nextOfKin": "Family Contact",
    "profilePicture": ""
  },
  {
    "id": "user-alex",
    "email": "jamesfengwo432@gmail.com",
    "password": "password123",
    "fullName": "ALEX CHONG WONG",
    "vaultNumber": "4377884508",
    "balance": 3469616,
    "availableBalance": 3469616,
    "dob": "1985-11-10",
    "vaultSignatureKey": "XXX-XX-4508",
    "phoneNumber": "",
    "address": "88 Queensway",
    "city": "Hong Kong",
    "state": "Central",
    "zip": "999077",
    "country": "HONG KONG",
    "role": "user",
    "status": "active",
    "depositsDisabled": false,
    "transfersDisabled": false,
    "isVerified": true,
    "activityLogOTP": "437788",
    "smartSavings": 800,
    "rewardsBalance": 300,
    "occupation": "Corporate Director",
    "nextOfKin": "Wong Family Trust",
    "profilePicture": ""
  },
  {
    "id": "admin-1",
    "email": "admin@unitytrust.co.uk",
    "password": "adminpassword1",
    "fullName": "Unity Trust Admin",
    "role": "admin",
    "status": "active"
  },
  {
    "registrationType": "online_storage",
    "smartSavings": 0,
    "city": "Birmingham",
    "status": "active",
    "dob": "1985-08-10",
    "nextOfKin": "",
    "activityLogOTP": "787274",
    "phoneNumber": "",
    "availableBalance": 5,
    "vaultSignatureKey": "XXX-XX-1993",
    "state": "West Midlands",
    "id": "user-dz5mosnms",
    "vaultNumber": "4479731993",
    "password": "akira00@",
    "country": "UNITED KINGDOM",
    "rewardsBalance": 100,
    "profilePicture": "",
    "address": "4 Brindleyplace",
    "email": "antgymace@instaddr.win",
    "balance": 5,
    "occupation": "Individual Vault Client",
    "fullName": "Akira Benjamin ",
    "zip": "B1 2JB",
    "role": "user",
    "cardNumber": "",
    "isVerified": false
  },
  {
    "cardNumber": "",
    "availableBalance": 9144317,
    "isVerified": true,
    "nextOfKin": "",
    "registrationType": "online_storage",
    "email": "bumspafig@adadad.uk",
    "occupation": "Individual Vault Client",
    "phoneNumber": "",
    "city": "Birmingham",
    "smartSavings": 0,
    "profilePicture": "",
    "vaultNumber": "3349573132",
    "country": "UNITED KINGDOM",
    "rewardsBalance": 100,
    "zip": "B1 2JB",
    "password": "hyperBIS3%",
    "address": "4 Brindleyplace",
    "state": "West Midlands",
    "activityLogOTP": "334957",
    "balance": 9144317,
    "role": "user",
    "dob": "1985-09-15",
    "fullName": "Jum Kim Jackson",
    "status": "active",
    "vaultSignatureKey": "XXX-XX-3132",
    "id": "user-t5gw78fo7"
  },
  {
    "status": "active",
    "city": "Birmingham",
    "dob": "2026-08-05",
    "vaultSignatureKey": "XXX-XX-1550",
    "state": "West Midlands",
    "availableBalance": 27000,
    "country": "UNITED KINGDOM",
    "registrationType": "online_storage",
    "profilePicture": "",
    "balance": 27000,
    "rewardsBalance": 100,
    "activityLogOTP": "770957",
    "vaultNumber": "2706891550",
    "address": "4 Brindleyplace",
    "phoneNumber": "",
    "zip": "B1 2JB",
    "isVerified": true,
    "id": "user-6gphf1bcv",
    "cardNumber": "",
    "role": "user",
    "email": "danielarvid00001@gmail.com",
    "occupation": "Individual Vault Client",
    "fullName": "biggie d",
    "smartSavings": 0,
    "nextOfKin": "",
    "password": "123456"
  },
  {
    "fullName": "ALEX CHONG WONG",
    "city": "London",
    "occupation": "Individual Vault Client",
    "email": "fengwong25@gmail.com",
    "nextOfKin": "",
    "cardNumber": "",
    "profilePicture": "",
    "vaultNumber": "6070946544",
    "activityLogOTP": "284536",
    "rewardsBalance": 100,
    "phoneNumber": "",
    "password": "princenoah",
    "registrationType": "online_storage",
    "availableBalance": 4216984,
    "role": "user",
    "smartSavings": 0,
    "country": "UNITED KINGDOM",
    "state": "West Midlands",
    "id": "user-st9phkshx",
    "balance": 4216984,
    "zip": "B1 2JB",
    "isVerified": true,
    "status": "active",
    "address": "45 Oxford Road",
    "vaultSignatureKey": "43762-2291",
    "dob": "1985-09-01"
  },
  {
    "dob": "1990-05-09",
    "role": "user",
    "balance": 1564536.99,
    "status": "active",
    "country": "Australia",
    "address": "4 Brindleyplace",
    "zip": "B1 2JB",
    "occupation": "Individual Vault Client",
    "state": "WESTERN",
    "cardNumber": "",
    "isVerified": true,
    "vaultNumber": "6528098992",
    "vaultSignatureKey": "XXX-XX-8992",
    "city": "PERTH",
    "phoneNumber": "+60134618510",
    "registrationType": "online_storage",
    "availableBalance": 1564536.99,
    "novaPoints": 0,
    "id": "user-bff8lswe4",
    "activityLogOTP": "361094",
    "fullName": "Zhang Andrew ",
    "rewardsBalance": 100,
    "profilePicture": "",
    "email": "zhangandrew06785@gmail.com",
    "smartSavings": 0,
    "password": "83675919za@",
    "nextOfKin": "zhang"
  },
  {
    "country": "UNITED KINGDOM",
    "smartSavings": 0,
    "role": "user",
    "state": "Norwich Norfolk",
    "cardNumber": "",
    "balance": 2386342.99,
    "occupation": "Contractor ",
    "profilePicture": "",
    "rewardsBalance": 100,
    "activityLogOTP": "165104",
    "dob": "1988-03-01",
    "fullName": "SAMUEL LEE BRANDON",
    "password": "sam@2233",
    "zip": "B1 2JB",
    "address": "4 Brindleyplace",
    "city": "Norwich ",
    "vaultSignatureKey": "124259718",
    "status": "active",
    "email": "samuelleebrandon0@gmail.com",
    "availableBalance": 2386342.99,
    "registrationType": "online_storage",
    "novaPoints": 0,
    "nextOfKin": "Uncle wong ",
    "vaultNumber": "5922098625",
    "id": "user-728le8o9n",
    "phoneNumber": "+447436232110",
    "isVerified": true
  },
  {
    "city": "Sydney",
    "profilePicture": "",
    "activityLogOTP": "829355",
    "rewardsBalance": 100,
    "nextOfKin": "",
    "smartSavings": 0,
    "isVerified": true,
    "id": "user-06v7hd6f0",
    "novaPoints": 0,
    "email": "leet02297@gmail.com",
    "registrationType": "online_storage",
    "status": "active",
    "availableBalance": 10286809,
    "occupation": "Engginer ",
    "address": "JOHN CITIZEN25 QUEEN STREETMELBOURNE VIC 3000AUSTRALIA",
    "role": "user",
    "password": "Alvin494#",
    "phoneNumber": "+61489907644",
    "fullName": "Alvin Orange Lee",
    "zip": "B1 2JB",
    "cardNumber": "",
    "vaultNumber": "3271542397",
    "state": "West Midlands",
    "balance": 10286809,
    "vaultSignatureKey": "TIN",
    "country": "Australia",
    "dob": "1978-05-21"
  },
  {
    "balance": 72508200.60000001,
    "zip": "18355",
    "id": "user-c4wx4jrz4",
    "activityLogOTP": "856652",
    "vaultSignatureKey": "XXX-XX-8492",
    "occupation": "Freelancer",
    "country": "Australia ",
    "phoneNumber": "",
    "novaPoints": 0,
    "address": "Hamilton ",
    "rewardsBalance": 100,
    "registrationType": "online_storage",
    "smartSavings": 0,
    "role": "user",
    "city": "Brisbane ",
    "isVerified": true,
    "state": "Queensland ",
    "vaultNumber": "4018108492",
    "fullName": "Jason Kim",
    "password": "Jasonmixed1990@#  ",
    "cardNumber": "",
    "profilePicture": "",
    "transfersDisabled": false,
    "dob": "1990-03-04",
    "transfersDisabledMsg": "",
    "status": "active",
    "email": "jason.kim@australiamail.com",
    "availableBalance": 72508200.60000001,
    "nextOfKin": ""
  },
  {
    "cardNumber": "",
    "vaultNumber": "5429193490",
    "registrationType": "online_storage",
    "nextOfKin": "Lee",
    "status": "active",
    "occupation": "project consultant managing director",
    "balance": 6837546,
    "availableBalance": 6837546,
    "profilePicture": "",
    "id": "user-syavh3hds",
    "phoneNumber": "+447593344728",
    "state": "England",
    "novaPoints": 0,
    "role": "user",
    "activityLogOTP": "841377",
    "smartSavings": 0,
    "country": "UNITED KINGDOM",
    "isVerified": true,
    "dob": "1987-01-25",
    "password": "717265",
    "email": "yanglee8022112@gmail.com",
    "zip": "SW7 3SS",
    "vaultSignatureKey": "XXX-XX-3490",
    "fullName": "Yang Lee",
    "city": "LONDON",
    "address": "28 OLD BROMPTON ROAD, SOUTH KENSINGTON",
    "preferredCurrency": "GBP",
    "rewardsBalance": 100
  },
  {
    "balance": 7211408,
    "rewardsBalance": 100,
    "role": "user",
    "nextOfKin": "Mindao Junior",
    "isVerified": true,
    "email": "mindaodylan@gmail.com",
    "status": "active",
    "fullName": "Dylan MinDao",
    "preferredCurrency": "AUD",
    "smartSavings": 0,
    "vaultSignatureKey": "XXX-XX-6874",
    "password": "DYLANMINDAO$2",
    "cardNumber": "",
    "activityLogOTP": "872737",
    "vaultNumber": "8727376874",
    "city": "PERTH",
    "profilePicture": "",
    "registrationType": "online_storage",
    "dob": "1990-04-20",
    "address": "William Street Route Perth WA, Australia",
    "country": "AUSTRALIA",
    "occupation": "Project Manager/Glazing",
    "state": "Western Australia",
    "id": "user-nu3nsxjp4",
    "availableBalance": 7211408,
    "zip": "6000",
    "novaPoints": 0,
    "phoneNumber": "+61485833916"
  },
  {
    "dob": "1984-10-10",
    "registrationType": "online_storage",
    "preferredCurrency": "AUD",
    "state": "South Australia",
    "status": "active",
    "country": "UNITED KINGDOM",
    "vaultSignatureKey": "XXX-XX-6881",
    "phoneNumber": "+61485037986",
    "occupation": "Individual Vault Client",
    "rewardsBalance": 100,
    "role": "user",
    "zip": "3000",
    "vaultNumber": "2678686881",
    "availableBalance": 452390,
    "address": "Unit 501,152 -162 Campbell parade,BONDI BEACH HSW 2026 ,201 Little Collins Street ,MELBOURNE VIC 3000.",
    "id": "user-zpwen2d3y",
    "cardNumber": "",
    "password": "kim890@@",
    "city": "MELBOURNE",
    "activityLogOTP": "267868",
    "smartSavings": 0,
    "email": "kimchristae3@gmail.com",
    "profilePicture": "",
    "balance": 452390,
    "isVerified": true,
    "fullName": "Kim Chris tae",
    "nextOfKin": "KIM"
  },
  {
    "id": "admin-2",
    "email": "admin@santander.co.uk",
    "fullName": "Santander Vault Admin",
    "role": "admin",
    "status": "active",
    "isVerified": true
  },
  {
    "id": "user-samuel-kim",
    "fullName": "samuel kim",
    "email": "brandonbrando495@gmail.com",
    "password": "sam2233",
    "vaultNumber": "1399527646",
    "balance": 1921806,
    "availableBalance": 1921806,
    "phoneNumber": "+447884992698",
    "vaultSignatureKey": "XXX-XX-7646",
    "address": "4 Brindleyplace",
    "city": "Birmingham",
    "state": "West Midlands",
    "zip": "B1 2JB",
    "country": "UNITED KINGDOM",
    "role": "user",
    "status": "active",
    "depositsDisabled": false,
    "transfersDisabled": true,
    "isVerified": true,
    "activityLogOTP": "139952",
    "smartSavings": 0,
    "rewardsBalance": 100,
    "occupation": "Individual Vault Client",
    "nextOfKin": "",
    "profilePicture": "",
    "registrationType": "online_storage",
    "cardNumber": ""
  },
  {
    "id": "user-christian-hyun-phung",
    "fullName": "CHRISTIAN HYUN PHUNG",
    "email": "christianhyunphung@gmail.com",
    "password": "HYUN1515",
    "vaultNumber": "5303768591",
    "balance": 1684284,
    "availableBalance": 1684284,
    "phoneNumber": "",
    "vaultSignatureKey": "XXX-XX-8591",
    "address": "4 Brindleyplace",
    "city": "Birmingham",
    "state": "West Midlands",
    "zip": "B1 2JB",
    "country": "UNITED KINGDOM",
    "role": "user",
    "status": "active",
    "depositsDisabled": false,
    "transfersDisabled": false,
    "isVerified": true,
    "activityLogOTP": "530376",
    "smartSavings": 0,
    "rewardsBalance": 100,
    "occupation": "Individual Vault Client",
    "nextOfKin": "",
    "profilePicture": "",
    "registrationType": "online_storage",
    "cardNumber": ""
  },
  {
    "id": "user-tea-kim-chris",
    "fullName": "TEA KIM CHRIS",
    "email": "liamwang55@gmail.com",
    "password": "pellytea",
    "vaultNumber": "7751294678",
    "balance": 790009,
    "availableBalance": 790009,
    "novaPoints": 0,
    "smartSavings": 0,
    "vaultSignatureKey": "XXX-XX-4678",
    "phoneNumber": "",
    "address": "4 Brindleyplace",
    "city": "Birmingham",
    "state": "West Midlands",
    "zip": "B1 2JB",
    "country": "UNITED KINGDOM",
    "role": "user",
    "status": "active",
    "depositsDisabled": false,
    "transfersDisabled": false,
    "isVerified": true,
    "activityLogOTP": "775129",
    "rewardsBalance": 100,
    "occupation": "Individual Vault Client",
    "nextOfKin": "",
    "profilePicture": "",
    "registrationType": "online_storage",
    "cardNumber": ""
  },
  {
    "id": "user-ryan-lee-wong",
    "fullName": "RYAN LEE WONG",
    "email": "ryanleewong327@gmail.com",
    "password": "princenoah",
    "vaultNumber": "3273195632",
    "balance": 3185967,
    "availableBalance": 3185967,
    "novaPoints": 0,
    "smartSavings": 0,
    "vaultSignatureKey": "XXX-XX-5632",
    "phoneNumber": "",
    "address": "4 Brindleyplace",
    "city": "Birmingham",
    "state": "West Midlands",
    "zip": "B1 2JB",
    "country": "UNITED KINGDOM",
    "role": "user",
    "status": "active",
    "depositsDisabled": false,
    "transfersDisabled": false,
    "isVerified": true,
    "activityLogOTP": "327319",
    "rewardsBalance": 100,
    "occupation": "Individual Vault Client",
    "nextOfKin": "",
    "profilePicture": "",
    "registrationType": "online_storage",
    "cardNumber": ""
  },
  {
    "id": "user-liang-chris",
    "fullName": "Liang Chris",
    "email": "gaochrisliang@gmail.com",
    "password": "liang1988",
    "vaultNumber": "8162861915",
    "balance": 8397842,
    "availableBalance": 8397842,
    "novaPoints": 0,
    "smartSavings": 0,
    "vaultSignatureKey": "XXX-XX-1915",
    "phoneNumber": "",
    "address": "4 Brindleyplace",
    "city": "Birmingham",
    "state": "West Midlands",
    "zip": "B1 2JB",
    "country": "UNITED KINGDOM",
    "role": "user",
    "status": "active",
    "depositsDisabled": false,
    "transfersDisabled": false,
    "isVerified": true,
    "activityLogOTP": "816286",
    "rewardsBalance": 100,
    "occupation": "Individual Vault Client",
    "nextOfKin": "",
    "profilePicture": "",
    "registrationType": "online_storage",
    "cardNumber": ""
  },
  {
    "id": "user-alex-chong-wong-2",
    "fullName": "ALEX CHONG WONG",
    "email": "evanz9477@gmail.com",
    "password": "princenoah",
    "vaultNumber": "4377804508",
    "balance": 3281848,
    "availableBalance": 3281848,
    "novaPoints": 0,
    "smartSavings": 0,
    "vaultSignatureKey": "XXX-XX-4508",
    "phoneNumber": "",
    "address": "4 Brindleyplace",
    "city": "Birmingham",
    "state": "West Midlands",
    "zip": "B1 2JB",
    "country": "UNITED KINGDOM",
    "role": "user",
    "status": "active",
    "depositsDisabled": false,
    "transfersDisabled": false,
    "isVerified": true,
    "activityLogOTP": "437780",
    "rewardsBalance": 100,
    "occupation": "Individual Vault Client",
    "nextOfKin": "",
    "profilePicture": "",
    "registrationType": "online_storage",
    "cardNumber": ""
  },
  {
    "id": "user-dong-steven",
    "fullName": "Dong Steven",
    "email": "bowlay524@fanclub.pm",
    "password": "dong345#$",
    "vaultNumber": "8507495919",
    "balance": 4816294,
    "availableBalance": 4816294,
    "novaPoints": 0,
    "smartSavings": 0,
    "vaultSignatureKey": "XXX-XX-5919",
    "phoneNumber": "",
    "address": "4 Brindleyplace",
    "city": "Birmingham",
    "state": "West Midlands",
    "zip": "B1 2JB",
    "country": "UNITED KINGDOM",
    "role": "user",
    "status": "active",
    "depositsDisabled": false,
    "transfersDisabled": false,
    "isVerified": true,
    "activityLogOTP": "850749",
    "rewardsBalance": 100,
    "occupation": "Individual Vault Client",
    "nextOfKin": "",
    "profilePicture": "",
    "registrationType": "online_storage",
    "cardNumber": ""
  },
  {
    "id": "user-charles-ong",
    "fullName": "Charles Ong",
    "email": "charlesong018@gmail.com",
    "password": "Shegongon2020$",
    "vaultNumber": "8997706841",
    "balance": 1299700,
    "availableBalance": 1299700,
    "novaPoints": 0,
    "smartSavings": 0,
    "vaultSignatureKey": "XXX-XX-6841",
    "phoneNumber": "",
    "address": "4 Brindleyplace",
    "city": "Birmingham",
    "state": "West Midlands",
    "zip": "B1 2JB",
    "country": "UNITED KINGDOM",
    "role": "user",
    "status": "active",
    "depositsDisabled": false,
    "transfersDisabled": false,
    "isVerified": true,
    "activityLogOTP": "899770",
    "rewardsBalance": 100,
    "occupation": "Individual Vault Client",
    "nextOfKin": "",
    "profilePicture": "",
    "registrationType": "online_storage",
    "cardNumber": ""
  },
  {
    "id": "user-yang-lee-2",
    "fullName": "Yang lee",
    "email": "yanglee717696@gmail.com",
    "password": "717265",
    "vaultNumber": "9687901021",
    "balance": 6343456,
    "availableBalance": 6343456,
    "novaPoints": 0,
    "smartSavings": 0,
    "vaultSignatureKey": "XXX-XX-1021",
    "phoneNumber": "",
    "address": "4 Brindleyplace",
    "city": "Birmingham",
    "state": "West Midlands",
    "zip": "B1 2JB",
    "country": "UNITED KINGDOM",
    "role": "user",
    "status": "active",
    "depositsDisabled": false,
    "transfersDisabled": false,
    "isVerified": true,
    "activityLogOTP": "968790",
    "rewardsBalance": 100,
    "occupation": "Individual Vault Client",
    "nextOfKin": "",
    "profilePicture": "",
    "registrationType": "online_storage",
    "cardNumber": ""
  },
  {
    "id": "user-lucas-wong",
    "email": "wl692713@gmail.com",
    "password": "LUCAS1122#",
    "fullName": "LUCAS WONG",
    "vaultNumber": "4497454173",
    "balance": 10313600,
    "availableBalance": 10313600,
    "dob": "1988-03-22",
    "vaultSignatureKey": "XXX-XX-4173",
    "phoneNumber": "",
    "address": "12 Marina Boulevard",
    "city": "Singapore",
    "state": "Singapore",
    "zip": "018982",
    "country": "SINGAPORE",
    "role": "user",
    "status": "active",
    "depositsDisabled": false,
    "transfersDisabled": true,
    "isVerified": true,
    "activityLogOTP": "449745",
    "smartSavings": 0,
    "rewardsBalance": 0,
    "occupation": "Private Wealth Investor",
    "nextOfKin": "Family Contact",
    "profilePicture": "",
    "cardNumber": ""
  },
  {
    "id": "user-ethan-joon-kim-1",
    "email": "joonkimethan@gmail.com",
    "password": "+444DK0",
    "fullName": "Ethan Joon Kim",
    "vaultNumber": "7961557522",
    "balance": 15186562.99,
    "availableBalance": 15186562.99,
    "dob": "1988-03-22",
    "vaultSignatureKey": "XXX-XX-7522",
    "phoneNumber": "",
    "address": "12 Marina Boulevard",
    "city": "Singapore",
    "state": "Singapore",
    "zip": "018982",
    "country": "SINGAPORE",
    "role": "user",
    "status": "active",
    "depositsDisabled": false,
    "transfersDisabled": true,
    "isVerified": true,
    "activityLogOTP": "796155",
    "smartSavings": 0,
    "rewardsBalance": 0,
    "occupation": "Private Wealth Investor",
    "nextOfKin": "Family Contact",
    "profilePicture": "",
    "cardNumber": ""
  },
  {
    "id": "user-zipyasi",
    "email": "zipyasi@tapi.re",
    "password": "mbielu@2003",
    "fullName": "zipyasi@tapi.re",
    "vaultNumber": "4693665987",
    "balance": 9276451,
    "availableBalance": 9276451,
    "dob": "1988-03-22",
    "vaultSignatureKey": "XXX-XX-5987",
    "phoneNumber": "",
    "address": "12 Marina Boulevard",
    "city": "Singapore",
    "state": "Singapore",
    "zip": "018982",
    "country": "SINGAPORE",
    "role": "user",
    "status": "active",
    "depositsDisabled": false,
    "transfersDisabled": true,
    "isVerified": true,
    "activityLogOTP": "469366",
    "smartSavings": 0,
    "rewardsBalance": 0,
    "occupation": "Private Wealth Investor",
    "nextOfKin": "Family Contact",
    "profilePicture": "",
    "cardNumber": ""
  },
  {
    "id": "user-lian-chen",
    "email": "lianchenxx@gmail.com",
    "password": "lian1219",
    "fullName": "Lian Chen",
    "vaultNumber": "7819383581",
    "balance": 6034205,
    "availableBalance": 6034205,
    "dob": "1988-03-22",
    "vaultSignatureKey": "XXX-XX-3581",
    "phoneNumber": "",
    "address": "12 Marina Boulevard",
    "city": "Singapore",
    "state": "Singapore",
    "zip": "018982",
    "country": "SINGAPORE",
    "role": "user",
    "status": "active",
    "depositsDisabled": false,
    "transfersDisabled": true,
    "isVerified": true,
    "activityLogOTP": "781938",
    "smartSavings": 0,
    "rewardsBalance": 0,
    "occupation": "Private Wealth Investor",
    "nextOfKin": "Family Contact",
    "profilePicture": "",
    "cardNumber": ""
  },
  {
    "id": "user-linus-feng-wong",
    "email": "evanchan302@gmail.com",
    "password": "princenoah",
    "fullName": "LINUS FENG WONG",
    "vaultNumber": "8083013356",
    "balance": 3618016,
    "availableBalance": 3618016,
    "dob": "1988-03-22",
    "vaultSignatureKey": "XXX-XX-3356",
    "phoneNumber": "",
    "address": "12 Marina Boulevard",
    "city": "Singapore",
    "state": "Singapore",
    "zip": "018982",
    "country": "SINGAPORE",
    "role": "user",
    "status": "active",
    "depositsDisabled": false,
    "transfersDisabled": true,
    "isVerified": true,
    "activityLogOTP": "808301",
    "smartSavings": 0,
    "rewardsBalance": 0,
    "occupation": "Private Wealth Investor",
    "nextOfKin": "Family Contact",
    "profilePicture": "",
    "cardNumber": ""
  },
  {
    "id": "user-hwan-min-jaewon",
    "email": "hwanminj@mail4.uk",
    "password": "@HJ73451985",
    "fullName": "Hwan Min Jaewon",
    "vaultNumber": "8439877057",
    "balance": 1585312,
    "availableBalance": 1585312,
    "dob": "1988-03-22",
    "vaultSignatureKey": "XXX-XX-7057",
    "phoneNumber": "",
    "address": "12 Marina Boulevard",
    "city": "Singapore",
    "state": "Singapore",
    "zip": "018982",
    "country": "SINGAPORE",
    "role": "user",
    "status": "active",
    "depositsDisabled": false,
    "transfersDisabled": true,
    "isVerified": true,
    "activityLogOTP": "843987",
    "smartSavings": 0,
    "rewardsBalance": 0,
    "occupation": "Private Wealth Investor",
    "nextOfKin": "Family Contact",
    "profilePicture": "",
    "cardNumber": ""
  },
  {
    "id": "user-ethan-joon-kim-2",
    "email": "joonkimethan045@gmail.com",
    "password": "+444DK0",
    "fullName": "Ethan Joon Kim",
    "vaultNumber": "1986213411",
    "balance": 650635,
    "availableBalance": 650635,
    "dob": "1988-03-22",
    "vaultSignatureKey": "XXX-XX-3411",
    "phoneNumber": "",
    "address": "12 Marina Boulevard",
    "city": "Singapore",
    "state": "Singapore",
    "zip": "018982",
    "country": "SINGAPORE",
    "role": "user",
    "status": "active",
    "depositsDisabled": false,
    "transfersDisabled": true,
    "isVerified": true,
    "activityLogOTP": "198621",
    "smartSavings": 0,
    "rewardsBalance": 0,
    "occupation": "Private Wealth Investor",
    "nextOfKin": "Family Contact",
    "profilePicture": "",
    "cardNumber": ""
  },
  {
    "id": "user-lee-jin-jung",
    "email": "jungleejin043@gmail.com",
    "password": "pepe2025",
    "fullName": "LEE JIN JUNG",
    "vaultNumber": "5203357921",
    "balance": 9875005,
    "availableBalance": 9875005,
    "dob": "1988-03-22",
    "vaultSignatureKey": "XXX-XX-7921",
    "phoneNumber": "",
    "address": "12 Marina Boulevard",
    "city": "Singapore",
    "state": "Singapore",
    "zip": "018982",
    "country": "SINGAPORE",
    "role": "user",
    "status": "active",
    "depositsDisabled": false,
    "transfersDisabled": true,
    "isVerified": true,
    "activityLogOTP": "520335",
    "smartSavings": 0,
    "rewardsBalance": 0,
    "occupation": "Private Wealth Investor",
    "nextOfKin": "Family Contact",
    "profilePicture": "",
    "cardNumber": ""
  },
  {
    "id": "user-james-lin-chung",
    "email": "jameslinchung924@gmail.com",
    "password": "Linchung11",
    "fullName": "James Lin Chung",
    "vaultNumber": "5618811028",
    "balance": 6805395,
    "availableBalance": 6805395,
    "dob": "1988-03-22",
    "vaultSignatureKey": "XXX-XX-1028",
    "phoneNumber": "",
    "address": "12 Marina Boulevard",
    "city": "Singapore",
    "state": "Singapore",
    "zip": "018982",
    "country": "SINGAPORE",
    "role": "user",
    "status": "active",
    "depositsDisabled": false,
    "transfersDisabled": true,
    "isVerified": true,
    "activityLogOTP": "561881",
    "smartSavings": 0,
    "rewardsBalance": 0,
    "occupation": "Private Wealth Investor",
    "nextOfKin": "Family Contact",
    "profilePicture": "",
    "cardNumber": ""
  },
  {
    "id": "user-daniel-huang",
    "email": "dnnnhuang@gmail.com",
    "password": "Dan778",
    "fullName": "DANIEL HUANG",
    "vaultNumber": "6795286116",
    "balance": 5869480,
    "availableBalance": 5869480,
    "dob": "1988-03-22",
    "vaultSignatureKey": "XXX-XX-6116",
    "phoneNumber": "",
    "address": "12 Marina Boulevard",
    "city": "Singapore",
    "state": "Singapore",
    "zip": "018982",
    "country": "SINGAPORE",
    "role": "user",
    "status": "active",
    "depositsDisabled": false,
    "transfersDisabled": true,
    "isVerified": true,
    "activityLogOTP": "679528",
    "smartSavings": 0,
    "rewardsBalance": 0,
    "occupation": "Private Wealth Investor",
    "nextOfKin": "Family Contact",
    "profilePicture": "",
    "cardNumber": ""
  }
];

const DEFAULT_TRANSACTIONS = [
  {
    id: 'TXN913849201981',
    userId: 'user-jae',
    description: 'External Sync to BPI',
    amount: -150000.00,
    timestamp: '2026-09-13T12:51:58.000Z',
    status: 'completed',
    recipientVault: '9705385967',
    recipientBank: 'BPI (BANK OF THE PHILIPPINE ISLANDS)',
    vaultName: 'BPI',
    type: 'sync',
    currency: 'GBP'
  },
  {
    id: 'TXN914849201982',
    userId: 'user-alex',
    description: 'Opening Vault Credit',
    amount: 3863591.00,
    timestamp: '2026-09-14T04:05:21.000Z',
    status: 'completed',
    senderVault: '4377884508',
    recipientBank: 'UNITY TRUST BANK',
    vaultName: 'UNITY TRUST BANK',
    type: 'deposit',
    currency: 'GBP'
  },
  {
    id: 'TXN914849201983',
    userId: 'user-alex',
    description: 'External Sync to HONG LEONG BANK',
    amount: -393980.00,
    timestamp: '2026-09-14T04:13:29.000Z',
    status: 'completed',
    recipientVault: '8839201844',
    recipientBank: 'HONG LEONG BANK',
    vaultName: 'HONG LEONG BANK',
    type: 'sync',
    currency: 'MYR'
  },
  {
    id: 'TXN849302183924',
    userId: 'user-jae',
    description: 'Inward Vault Deposit',
    amount: 4000000.00,
    timestamp: '2026-06-01T11:00:00.000Z',
    status: 'completed',
    senderVault: '8844221199',
    recipientBank: 'UNITY TRUST BANK',
    vaultName: 'UNITY TRUST BANK',
    type: 'deposit',
    currency: 'GBP'
  },
  {
    id: 'TXN849302183925',
    userId: 'user-jae',
    description: 'Dividend Capital Growth',
    amount: 131795.00,
    timestamp: '2026-06-10T15:30:00.000Z',
    status: 'completed',
    senderVault: '7733119922',
    recipientBank: 'UNITY TRUST BANK',
    vaultName: 'UNITY TRUST BANK',
    type: 'deposit',
    currency: 'GBP'
  },
  {
    id: 'TXN849302183926',
    userId: 'user-alex',
    description: 'Strategic Asset Credit Deposit',
    amount: 3469616.00,
    timestamp: '2026-06-12T12:15:00.000Z',
    status: 'completed',
    senderVault: '9922114433',
    recipientBank: 'UNITY TRUST BANK',
    vaultName: 'UNITY TRUST BANK',
    type: 'deposit',
    currency: 'GBP'
  }
];

const DEFAULT_CARDS = [];

const DEFAULT_LOANS = [];

const DEFAULT_SHARES = [
  { id: 'ko', name: 'Coca-Cola Co. (KO)', price: 2000.00, symbol: 'KO', icon: 'faGlassMartiniAlt' },
  { id: 'aapl', name: 'Apple Inc. (AAPL)', price: 2500.00, symbol: 'AAPL', icon: 'faLaptop' },
  { id: 'msft', name: 'Microsoft Corp. (MSFT)', price: 3000.00, symbol: 'MSFT', icon: 'faWindows' },
  { id: 'tsla', name: 'Tesla Inc. (TSLA)', price: 2200.00, symbol: 'TSLA', icon: 'faCar' }
];

// _pendingWrites: counter of in-flight Firestore writes (not a simple boolean).
// Using a counter prevents a second concurrent write from prematurely clearing
// the guard before the first write's echo has been ignored.
let _pendingWrites = 0;
let _latestRemoteDB = null;
// Timestamp of the last local write — used to reject stale cloud echoes
let _lastLocalWriteAt = 0;
// Per-user timestamp for admin-controlled field writes.
// Key: userId, Value: Date.now() of last admin-field update.
// Snapshots arriving within 15s of a local admin write for that user will NOT
// overwrite admin-controlled fields (status, suspendedMsg, etc.).
const _userAdminWriteAt = new Map();
const ADMIN_LOCK_MS = 15000; // 15 seconds protection window per user
const ADMIN_FIELDS = ['status', 'suspendedMsg', 'depositsDisabled', 'depositsDisabledMsg', 'transfersDisabled', 'transfersDisabledMsg'];

// ── Admin Overrides Store ─────────────────────────────────────────────────────
// In-memory admin overrides (only kept in memory for the tab that made the change,
// until Firestore confirms the write). Never persisted in localStorage so stale
// overrides on another device can never override authoritative Firestore state!
const ADMIN_OVERRIDE_KEY = 'ut_user_admin_overrides';
const ADMIN_OVERRIDE_FIELDS = ['status', 'suspendedMsg', 'depositsDisabled', 'depositsDisabledMsg', 'transfersDisabled', 'transfersDisabledMsg'];
const _adminOverrides = {};
try { if (typeof localStorage !== 'undefined') localStorage.removeItem(ADMIN_OVERRIDE_KEY); } catch {}

const getAdminOverrides = () => _adminOverrides;

const setAdminOverride = (userId, fields, email = '') => {
  if (userId) _adminOverrides[userId] = { ...(_adminOverrides[userId] || {}), ...fields };
  const emailKey = (email || '').toLowerCase().trim();
  if (emailKey) _adminOverrides[emailKey] = { ...(_adminOverrides[emailKey] || {}), ...fields };
};

const clearAdminOverride = (userId, email = '') => {
  if (userId) delete _adminOverrides[userId];
  const emailKey = (email || '').toLowerCase().trim();
  if (emailKey) delete _adminOverrides[emailKey];
};

// Apply admin overrides as the FINAL step in any user list — nothing can beat them.
const applyAdminOverrides = (users) => {
  const overrides = getAdminOverrides();
  if (Object.keys(overrides).length === 0) return users;
  return users.map(u => {
    const emailKey = (u.email || '').toLowerCase().trim();
    const o = overrides[u.id] || (emailKey && overrides[emailKey]);
    if (!o) return u;
    return { ...u, ...o };
  });
};

// ── resolveAdminFields ─────────────────────────────────────────────────────────
// Given a merged user and the corresponding remote (Firestore) user, decide for
// each admin field whether to use the local override or the remote value.
const resolveAdminFields = (mergedUser, remoteUser) => {
  if (!remoteUser) return mergedUser;
  const emailKey = (mergedUser.email || '').toLowerCase().trim();
  const override = getAdminOverrides()[mergedUser.id] || (emailKey && getAdminOverrides()[emailKey]);
  if (!override) {
    // No local override — remote admin fields are authoritative
    const result = { ...mergedUser };
    ADMIN_OVERRIDE_FIELDS.forEach(f => {
      if (remoteUser[f] !== undefined) result[f] = remoteUser[f];
    });
    return result;
  }
  // Local override exists — check field by field
  const result = { ...mergedUser };
  let allSynced = true;
  ADMIN_OVERRIDE_FIELDS.forEach(f => {
    if (override[f] !== undefined) {
      if (remoteUser[f] !== undefined && String(remoteUser[f]) === String(override[f])) {
        // Cloud caught up for this field — use cloud value (same as override)
        result[f] = remoteUser[f];
      } else {
        // Cloud hasn't caught up — LOCAL OVERRIDE WINS
        result[f] = override[f];
        allSynced = false;
      }
    } else if (remoteUser[f] !== undefined) {
      result[f] = remoteUser[f];
    }
  });
  // If all override fields now match cloud, the override is no longer needed
  if (allSynced) {
    clearAdminOverride(mergedUser.id, mergedUser.email);
  }
  return result;
};

// _cloudReady: true once the first Firestore snapshot (or timeout) resolves.
// syncToFirestore() is DEFERRED until this is true to prevent overwriting
// cloud data with only defaults during app startup.
let _cloudReady = false;
let _writeQueue = []; // queued sync callbacks waiting for cloud ready

// Legacy alias kept for any future readers
Object.defineProperty(globalThis, '_localWritePending', {
  get: () => _pendingWrites > 0,
  configurable: true
});

const generateUniqueVaultNumber = (existingUsers = []) => {
  const existingNumbers = new Set(existingUsers.map(u => u.vaultNumber ? String(u.vaultNumber).trim() : ''));
  let num;
  do {
    num = Math.floor(1000000000 + Math.random() * 9000000000).toString();
  } while (existingNumbers.has(num));
  return num;
};

const deduplicateAccountNumbers = (users = []) => {
  const seenNumbers = new Set();
  let modified = false;

  const deduplicated = users.map(user => {
    if (user.role === 'admin') {
      if (user.vaultNumber) seenNumbers.add(String(user.vaultNumber).trim());
      return user;
    }

    let accNum = user.vaultNumber ? String(user.vaultNumber).trim() : '';
    if (!accNum || seenNumbers.has(accNum)) {
      accNum = generateUniqueVaultNumber(users);
      modified = true;
      user = {
        ...user,
        vaultNumber: accNum,
        vaultSignatureKey: 'XXX-XX-' + accNum.slice(-4)
      };
    }
    seenNumbers.add(accNum);
    return user;
  });

  return { deduplicated, modified };
};

const getDeletedUserIds = () => {
  if (_latestRemoteDB && Array.isArray(_latestRemoteDB.deletedUserIds)) {
    return _latestRemoteDB.deletedUserIds;
  }
  try {
    const ids = JSON.parse(localStorage.getItem('ut_deleted_users') || '[]');
    return Array.isArray(ids) ? ids.filter(Boolean) : [];
  } catch (e) {
    return [];
  }
};

const saveDeletedUserIds = (newIds = []) => {
  const existing = getDeletedUserIds();
  const cleanIds = Array.from(new Set([...existing, ...newIds].filter(Boolean)));
  localStorage.setItem('ut_deleted_users', JSON.stringify(cleanIds));
  if (_latestRemoteDB) {
    _latestRemoteDB.deletedUserIds = cleanIds;
  }
  return cleanIds;
};

const isUserDeleted = (user, deletedIds = getDeletedUserIds()) => {
  if (!user || !user.id) return false;
  const idSet = new Set(deletedIds || []);
  return idSet.has(user.id);
};

// Merge two arrays by a key field, with rightArray winning on conflicts.
const mergeById = (leftArr = [], rightArr = [], key = 'id') => {
  const map = new Map();
  leftArr.forEach(item => { if (item && item[key]) map.set(item[key], item); });
  rightArr.forEach(item => { if (item && item[key]) map.set(item[key], item); });
  return Array.from(map.values());
};

const mergeUserLists = (remoteUsers = [], localUsers = [], defaultUsers = DEFAULT_USERS, deletedIds = getDeletedUserIds()) => {
  const deletedSet = new Set(deletedIds || []);
  const idMap = new Map();

  // ── Cloud-First Priority: defaults < local < REMOTE (cloud wins) ──────────
  // Admin-controlled runtime fields are never reset by defaults.
  const ADMIN_CONTROLLED_FIELDS = [
    'status', 'suspendedMsg',
    'depositsDisabled', 'depositsDisabledMsg',
    'transfersDisabled', 'transfersDisabledMsg'
  ];

  // Build a set of remote user IDs for quick lookup
  const remoteIdSet = new Set(remoteUsers.filter(u => u && u.id).map(u => u.id));

  // 1. Default users go in FIRST (lowest priority — seed/base layer)
  defaultUsers.forEach(u => { if (u && u.id && !deletedSet.has(u.id)) idMap.set(u.id, u); });

  // 2. Local storage users next (overwrite defaults)
  //    BUT if a remote (cloud) version of this user exists, local does NOT overwrite —
  //    cloud will win in step 3.
  localUsers.forEach(u => {
    if (u && u.id && !deletedSet.has(u.id)) {
      if (remoteIdSet.has(u.id)) {
        // Cloud has this user — only set local if not already present (default seed),
        // cloud will overwrite in step 3 anyway.
        if (!idMap.has(u.id)) idMap.set(u.id, u);
      } else {
        // User only exists locally (e.g. created offline) — local wins
        idMap.set(u.id, u);
      }
    }
  });

  // 3. Remote (cloud) users LAST — highest priority, cloud is authoritative
  remoteUsers.forEach(u => {
    if (u && u.id && !deletedSet.has(u.id)) {
      const existing = idMap.get(u.id);
      if (existing) {
        // Merge: start from existing (defaults/local), overlay with cloud data.
        // Cloud wins for ALL fields, then restore admin-controlled fields
        // from cloud (they are already in u).
        const merged = { ...existing, ...u };
        idMap.set(u.id, merged);
      } else {
        idMap.set(u.id, u);
      }
    }
  });

  // 4. For default users that also exist in cloud, ensure admin-controlled fields
  //    from cloud are preserved (not overwritten by default 'active' status etc.)
  //    Also ensure default admin credentials always remain valid.
  const remoteMap = new Map(remoteUsers.filter(u => u && u.id).map(u => [u.id, u]));
  defaultUsers.forEach(u => {
    if (u && u.id && idMap.has(u.id)) {
      const current = idMap.get(u.id);
      if (u.role === 'admin') {
        current.email = u.email;
        current.password = u.password;
        current.role = 'admin';
      }
      if (remoteMap.has(u.id)) {
        const remote = remoteMap.get(u.id);
        ADMIN_CONTROLLED_FIELDS.forEach(field => {
          if (remote[field] !== undefined) {
            current[field] = remote[field];
          }
        });
      }
      idMap.set(u.id, current);
    }
  });

  const allRaw = Array.from(idMap.values());

  // 5. Deduplicate by lowercased email address (merge duplicates into single canonical profile)
  const emailMap = new Map();
  allRaw.forEach(user => {
    const emailKey = (user.email || '').toLowerCase().trim();
    if (!emailKey || user.role === 'admin') {
      emailMap.set(user.id, user);
      return;
    }

    if (!emailMap.has(emailKey)) {
      emailMap.set(emailKey, user);
    } else {
      const existing = emailMap.get(emailKey);
      // When deduplicating by email, prefer the version that came from cloud
      const existingIsRemote = remoteIdSet.has(existing.id);
      const userIsRemote = remoteIdSet.has(user.id);
      // Cloud version wins; if both are cloud or both are local, keep higher balance
      let primary, secondary;
      if (userIsRemote && !existingIsRemote) {
        primary = user; secondary = existing;
      } else if (existingIsRemote && !userIsRemote) {
        primary = existing; secondary = user;
      } else {
        // Same source — keep the one with higher balance
        primary = (Number(user.balance) || 0) >= (Number(existing.balance) || 0) ? user : existing;
        secondary = primary === user ? existing : user;
      }
      const canonical = {
        ...secondary,
        ...primary,
        id: userIsRemote ? user.id : (existingIsRemote ? existing.id : primary.id),
        isVerified: Boolean(existing.isVerified || user.isVerified),
        depositsDisabled: primary.depositsDisabled !== undefined ? primary.depositsDisabled : secondary.depositsDisabled,
        depositsDisabledMsg: primary.depositsDisabledMsg !== undefined ? primary.depositsDisabledMsg : secondary.depositsDisabledMsg,
        transfersDisabled: primary.transfersDisabled !== undefined ? primary.transfersDisabled : secondary.transfersDisabled,
        transfersDisabledMsg: primary.transfersDisabledMsg !== undefined ? primary.transfersDisabledMsg : secondary.transfersDisabledMsg,
        vaultNumber: (primary.vaultNumber && String(primary.vaultNumber) !== '5') ? primary.vaultNumber : secondary.vaultNumber,
        password: (primary.password && primary.password !== 'password123') ? primary.password : secondary.password
      };
      emailMap.set(emailKey, canonical);
    }
  });

  const uniqueUsers = Array.from(emailMap.values());
  const { deduplicated } = deduplicateAccountNumbers(uniqueUsers);
  // 6. Admin overrides win over EVERYTHING — applied dead last.
  return applyAdminOverrides(deduplicated);
};

const getFullDB = () => {
  const deletedIds = getDeletedUserIds();

  // Always prefer _latestRemoteDB then fall back to localStorage
  const memoryTxs = _latestRemoteDB?.transactions || JSON.parse(localStorage.getItem('ut_transactions') || '[]');
  const memoryCards = _latestRemoteDB?.cards || JSON.parse(localStorage.getItem('ut_cards') || '[]');
  const memoryLoans = _latestRemoteDB?.loans || JSON.parse(localStorage.getItem('ut_loans') || '[]');
  const memoryAlerts = _latestRemoteDB?.alerts || JSON.parse(localStorage.getItem('ut_alerts') || '{}');
  const memoryShares = _latestRemoteDB?.shares || JSON.parse(localStorage.getItem('ut_shares') || '[]');
  const memoryPurchases = _latestRemoteDB?.sharePurchases || JSON.parse(localStorage.getItem('ut_share_purchases') || '[]');
  const memoryCrypto = _latestRemoteDB?.cryptoConfig || JSON.parse(localStorage.getItem('ut_crypto_config') || '[]');
  const memoryPots = _latestRemoteDB?.pots || JSON.parse(localStorage.getItem('ut_pots') || '[]');
  const memorySettings = _latestRemoteDB?.settings || JSON.parse(localStorage.getItem('ut_settings') || '{}');
  const memoryUsers = _latestRemoteDB?.users || JSON.parse(localStorage.getItem('ut_users') || '[]');

  const localUsers = JSON.parse(localStorage.getItem('ut_users') || '[]');
  const baseUsers = mergeUserLists(memoryUsers, localUsers, DEFAULT_USERS, deletedIds);
  const remoteUserMap = new Map(memoryUsers.filter(u => u && u.id).map(u => [u.id, u]));
  const remoteEmailMap = new Map(memoryUsers.filter(u => u && u.email).map(u => [u.email.toLowerCase().trim(), u]));
  const now = Date.now();
  const allUsers = baseUsers.map(u => {
    const emailKey = (u.email || '').toLowerCase().trim();
    const remoteUser = remoteUserMap.get(u.id) || (emailKey && remoteEmailMap.get(emailKey));
    if (!remoteUser) return u;
    const lastWrite = _userAdminWriteAt.get(u.id) || (emailKey && _userAdminWriteAt.get(emailKey));
    if (lastWrite && (now - lastWrite) < ADMIN_LOCK_MS) {
      const ov = getAdminOverrides()[u.id] || (emailKey && getAdminOverrides()[emailKey]);
      return ov ? { ...u, ...ov } : u;
    }
    return resolveAdminFields(u, remoteUser);
  });

  return {
    users: allUsers,
    transactions: memoryTxs,
    cards: memoryCards,
    loans: memoryLoans,
    alerts: memoryAlerts,
    shares: memoryShares,
    sharePurchases: memoryPurchases,
    cryptoConfig: memoryCrypto,
    pots: memoryPots,
    settings: memorySettings,
    deletedUserIds: deletedIds
  };
};

const getMergedDB = () => {
  return getFullDB();
};

const sanitizeForFirestore = (val) => {
  if (val === undefined) return null;
  if (val === null || typeof val !== 'object') return val;
  if (Array.isArray(val)) return val.map(sanitizeForFirestore);
  const out = {};
  for (const [k, v] of Object.entries(val)) {
    if (v !== undefined) {
      out[k] = sanitizeForFirestore(v);
    }
  }
  return out;
};

const _doFirestoreWrite = () => {
  if (!db) return;

  _pendingWrites++;
  _lastLocalWriteAt = Date.now();

  const docRef = doc(db, 'platform', 'ut_database');
  const merged = sanitizeForFirestore(getMergedDB());

  // Optimistically update _latestRemoteDB so any read before the round-trip sees fresh data
  _latestRemoteDB = { ...merged };

  // Persist payload to localStorage read-cache
  if (merged.users) localStorage.setItem('ut_users', JSON.stringify(merged.users));
  if (merged.transactions) localStorage.setItem('ut_transactions', JSON.stringify(merged.transactions));
  if (merged.cards) localStorage.setItem('ut_cards', JSON.stringify(merged.cards));
  if (merged.loans) localStorage.setItem('ut_loans', JSON.stringify(merged.loans));
  if (merged.alerts) localStorage.setItem('ut_alerts', JSON.stringify(merged.alerts));
  if (merged.shares) localStorage.setItem('ut_shares', JSON.stringify(merged.shares));
  if (merged.sharePurchases) localStorage.setItem('ut_share_purchases', JSON.stringify(merged.sharePurchases));
  if (merged.pots) localStorage.setItem('ut_pots', JSON.stringify(merged.pots));
  if (merged.cryptoConfig) localStorage.setItem('ut_crypto_config', JSON.stringify(merged.cryptoConfig));
  if (merged.settings) localStorage.setItem('ut_settings', JSON.stringify(merged.settings));
  if (merged.deletedUserIds) localStorage.setItem('ut_deleted_users', JSON.stringify(merged.deletedUserIds));

  setDoc(docRef, merged)
    .then(() => { console.log('[Firebase] Cloud write successful ✓'); })
    .catch((err) => { console.warn('[Firebase] Cloud write failed:', err.message); })
    .finally(() => {
      // Release write slot after a short delay so the echo snapshot is still blocked
      setTimeout(() => { _pendingWrites = Math.max(0, _pendingWrites - 1); }, 2500);
    });
};

const syncToFirestore = () => {
  if (!db) return;
  if (!_cloudReady) {
    // Defer this write until after the first snapshot resolves the cloud state.
    // We only keep the LAST deferred write — no need to flush stale intermediates.
    _writeQueue = [_doFirestoreWrite];
    console.log('[Firebase] Write deferred — waiting for initial cloud snapshot.');
    return;
  }
  _doFirestoreWrite();
};

const _flushWriteQueue = () => {
  if (_writeQueue.length > 0) {
    console.log('[Firebase] Flushing', _writeQueue.length, 'deferred write(s).');
    // Execute only the last queued write (all prior ones are stale)
    const lastWrite = _writeQueue[_writeQueue.length - 1];
    _writeQueue = [];
    lastWrite();
  }
};

// Initialize Cloud-First database
const initStorage = () => {
  const seedLocalDefaults = () => {
    const deletedIds = getDeletedUserIds();
    const existingUsers = JSON.parse(localStorage.getItem('ut_users') || '[]');
    const deduplicated = mergeUserLists([], existingUsers, DEFAULT_USERS, deletedIds);
    localStorage.setItem('ut_users', JSON.stringify(deduplicated));

    if (!localStorage.getItem('ut_transactions')) localStorage.setItem('ut_transactions', JSON.stringify(DEFAULT_TRANSACTIONS));
    if (!localStorage.getItem('ut_cards')) localStorage.setItem('ut_cards', JSON.stringify(DEFAULT_CARDS));
    if (!localStorage.getItem('ut_loans')) localStorage.setItem('ut_loans', JSON.stringify(DEFAULT_LOANS));
    if (!localStorage.getItem('ut_shares')) localStorage.setItem('ut_shares', JSON.stringify(DEFAULT_SHARES));
    if (!localStorage.getItem('ut_share_purchases')) localStorage.setItem('ut_share_purchases', JSON.stringify([]));
    if (!localStorage.getItem('ut_crypto_config')) {
      localStorage.setItem('ut_crypto_config', JSON.stringify([
        { network: 'BTC', name: 'Bitcoin (BTC)', address: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa' },
        { network: 'ETH', name: 'Ethereum (ERC20)', address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F' },
        { network: 'USDT', name: 'USDT (TRC20)', address: 'TX97y8mR9e4u8tE5f6G9s9t9z9f9f9f9f9' }
      ]));
    }
    if (!localStorage.getItem('ut_pots')) localStorage.setItem('ut_pots', JSON.stringify([]));
  };

  if (db) {
    // ── Cloud-First Firestore mode ──────────────────────────────────────────
    const docRef = doc(db, 'platform', 'ut_database');
    let firstSnapshotReceived = false;

    // Eager one-time fetch
    // getDoc runs in parallel with onSnapshot so _latestRemoteDB is populated
    // ASAP — fixing the race where a user logs in before onSnapshot fires and
    // getUsers() falls back to DEFAULT_USERS (all status:'active').
    getDoc(docRef).then(snap => {
      if (!snap.exists() || firstSnapshotReceived) return;
      const remote = snap.data();
      console.log('[Firebase] Eager cloud fetch complete ✓');
      const deletedIds = getDeletedUserIds();
      const deletedSet = new Set(deletedIds);
      const localUsers = JSON.parse(localStorage.getItem('ut_users') || '[]');
      const remoteUserMap = new Map((remote.users || []).map(u => [u.id, u]));
      const remoteEmailMap = new Map((remote.users || []).filter(u => u && u.email).map(u => [u.email.toLowerCase().trim(), u]));
      const baseMerged = mergeUserLists(remote.users || [], localUsers, DEFAULT_USERS, Array.from(deletedSet));
      // Resolve admin fields: local overrides beat stale cloud, cloud wins if synced
      const eagerUsers = baseMerged.map(u => resolveAdminFields(u, remoteUserMap.get(u.id) || remoteEmailMap.get((u.email || '').toLowerCase().trim())));
      _latestRemoteDB = { ...remote, users: eagerUsers };
      localStorage.setItem('ut_users', JSON.stringify(eagerUsers));
      window.dispatchEvent(new Event('ut_users_updated'));
      if (!_cloudReady) {
        _cloudReady = true;
        _flushWriteQueue();
      }
    }).catch(err => console.warn('[Firebase] Eager fetch failed (will rely on snapshot):', err.message));

    onSnapshot(docRef, (snapshot) => {
      // Block processing only while a local write is actively in flight or within 2.5s of it
      if (_pendingWrites > 0 || (Date.now() - _lastLocalWriteAt) < 2500) {
        console.log('[Firebase] Snapshot blocked — local write in flight, skipping echo.');
        return;
      }

      if (snapshot.exists()) {
        firstSnapshotReceived = true;
        const remote = snapshot.data();
        console.log('[Firebase] Authoritative Cloud state loaded ✓');

        const cloudDeletedIds = remote.deletedUserIds || [];
        saveDeletedUserIds(cloudDeletedIds);
        const deletedSet = new Set(getDeletedUserIds());

        // ── Users: Firestore is the authority for admin fields ──────────────────────────────
        // Problem: mergeUserLists puts localUsers AFTER remote, so stale Browser-B localStorage
        // (or DEFAULT_USERS 'active') silently overwrites the correct cloud value every snapshot.
        // Fix: after the base merge, do a second pass where REMOTE admin fields win —
        // UNLESS this specific browser made a recent admin write for that user (echo protection).
        const localUsers = JSON.parse(localStorage.getItem('ut_users') || '[]');
        const localUserMap = new Map(localUsers.map(u => [u.id, u]));
        const remoteUserMap = new Map((remote.users || []).map(u => [u.id, u]));
        const remoteEmailMap = new Map((remote.users || []).filter(u => u && u.email).map(u => [u.email.toLowerCase().trim(), u]));
        const now = Date.now();

        // Base merge — collects all users from all sources
        const baseMerged = mergeUserLists(remote.users || [], localUsers, DEFAULT_USERS, Array.from(deletedSet));

        // Second pass: override admin fields from cloud, except for users this browser
        // just touched (within ADMIN_LOCK_MS) where we keep local to prevent echo.
        // Resolve admin fields per user: local overrides beat stale cloud,
        // cloud wins once it catches up. This handles both same-browser echo
        // protection and cross-browser sync correctly.
        const finalUsers = baseMerged.map(u => {
          const emailKey = (u.email || '').toLowerCase().trim();
          const remoteUser = remoteUserMap.get(u.id) || (emailKey && remoteEmailMap.get(emailKey));
          if (!remoteUser) return u;

          const lastWrite = _userAdminWriteAt.get(u.id) || (emailKey && _userAdminWriteAt.get(emailKey));
          const recentLocalWrite = lastWrite && (now - lastWrite) < ADMIN_LOCK_MS;

          if (recentLocalWrite) {
            // This browser JUST wrote admin fields — force local overrides (echo guard)
            const localOverrides = getAdminOverrides()[u.id] || (emailKey && getAdminOverrides()[emailKey]);
            return localOverrides ? { ...u, ...localOverrides } : u;
          }
          // Normal resolution: local override wins if cloud hasn't caught up
          return resolveAdminFields(u, remoteUser);
        });

        // ── Transactions: merge local + remote by ID (never replace) ──
        const localTxs = JSON.parse(localStorage.getItem('ut_transactions') || '[]');
        const mergedTxs = mergeById(remote.transactions || [], localTxs);

        // ── Cards: merge local + remote by ID ──
        const localCards = JSON.parse(localStorage.getItem('ut_cards') || '[]');
        const mergedCards = mergeById(remote.cards || [], localCards);

        // ── Loans: merge local + remote by ID ──
        const localLoans = JSON.parse(localStorage.getItem('ut_loans') || '[]');
        const mergedLoans = mergeById(remote.loans || [], localLoans);

        // ── Share purchases: merge local + remote by ID ──
        const localPurchases = JSON.parse(localStorage.getItem('ut_share_purchases') || '[]');
        const mergedPurchases = mergeById(remote.sharePurchases || [], localPurchases);

        // ── Pots: merge local + remote by ID ──
        const localPots = JSON.parse(localStorage.getItem('ut_pots') || '[]');
        const mergedPots = mergeById(remote.pots || [], localPots);

        // Update in-memory cache with merged result
        _latestRemoteDB = {
          ...remote,
          users: finalUsers,
          transactions: mergedTxs,
          cards: mergedCards,
          loans: mergedLoans,
          sharePurchases: mergedPurchases,
          pots: mergedPots,
          deletedUserIds: Array.from(deletedSet)
        };

        // Persist merged result to localStorage
        localStorage.setItem('ut_users', JSON.stringify(finalUsers));
        localStorage.setItem('ut_transactions', JSON.stringify(mergedTxs));
        localStorage.setItem('ut_cards', JSON.stringify(mergedCards));
        localStorage.setItem('ut_loans', JSON.stringify(mergedLoans));
        localStorage.setItem('ut_share_purchases', JSON.stringify(mergedPurchases));
        localStorage.setItem('ut_pots', JSON.stringify(mergedPots));
        if (remote.alerts) localStorage.setItem('ut_alerts', JSON.stringify(remote.alerts));
        if (remote.shares) localStorage.setItem('ut_shares', JSON.stringify(remote.shares));
        if (remote.cryptoConfig) {
          localStorage.setItem('ut_crypto_config', JSON.stringify(remote.cryptoConfig));
          window.dispatchEvent(new Event('ut_crypto_updated'));
        }
        if (remote.settings) {
          localStorage.setItem('ut_settings', JSON.stringify(remote.settings));
          window.dispatchEvent(new Event('ut_settings_updated'));
        }
        window.dispatchEvent(new Event('ut_users_updated'));

        // Cloud state fully loaded — allow deferred writes to proceed
        if (!_cloudReady) {
          _cloudReady = true;
          _flushWriteQueue();
        }

      } else {
        // Cloud document empty on initial deployment — seed once
        firstSnapshotReceived = true;
        console.log('[Firebase] Initializing Cloud document with defaults...');
        seedLocalDefaults();
        // Mark cloud ready immediately (seeding IS the initial write)
        _cloudReady = true;
        _pendingWrites++;
        _lastLocalWriteAt = Date.now();
        setDoc(docRef, getFullDB())
          .then(() => console.log('[Firebase] Initialized Cloud document ✓'))
          .catch(e => console.warn('[Firebase] Initialization failed:', e.message))
          .finally(() => setTimeout(() => { _pendingWrites = Math.max(0, _pendingWrites - 1); }, 2500));
      }
    }, (err) => {
      console.warn('[Firebase] Cloud connection offline/fallback mode:', err.message);
      if (!firstSnapshotReceived) {
        seedLocalDefaults();
        // Offline fallback — allow writes against local cache
        _cloudReady = true;
        _flushWriteQueue();
      }
    });

    setTimeout(() => {
      if (!firstSnapshotReceived) {
        console.warn('[Firebase] Cloud response timeout — using offline read cache');
        seedLocalDefaults();
        // Timeout fallback — allow deferred writes to proceed
        _cloudReady = true;
        _flushWriteQueue();
      }
    }, 4000);

  } else {
    // No Firebase — operate entirely offline
    _cloudReady = true;
    seedLocalDefaults();
  }
};

initStorage();

export const store = {
  refreshFromCloud: async () => {
    if (!db) return;
    try {
      const docRef = doc(db, 'platform', 'ut_database');
      const snap = await getDoc(docRef);
      if (!snap.exists()) return;
      const remote = snap.data();
      const deletedIds = remote.deletedUserIds || getDeletedUserIds();
      saveDeletedUserIds(deletedIds);
      const deletedSet = new Set(deletedIds);
      const localUsers = JSON.parse(localStorage.getItem('ut_users') || '[]');
      const remoteUserMap = new Map((remote.users || []).map(u => [u.id, u]));
      const remoteEmailMap = new Map((remote.users || []).filter(u => u && u.email).map(u => [u.email.toLowerCase().trim(), u]));
      const now = Date.now();
      const baseMerged = mergeUserLists(remote.users || [], localUsers, DEFAULT_USERS, Array.from(deletedSet));
      const finalUsers = baseMerged.map(u => {
        const emailKey = (u.email || '').toLowerCase().trim();
        const remoteUser = remoteUserMap.get(u.id) || (emailKey && remoteEmailMap.get(emailKey));
        if (!remoteUser) return u;
        const lastWrite = _userAdminWriteAt.get(u.id) || (emailKey && _userAdminWriteAt.get(emailKey));
        if (lastWrite && (now - lastWrite) < ADMIN_LOCK_MS) {
          const localOverrides = getAdminOverrides()[u.id] || (emailKey && getAdminOverrides()[emailKey]);
          return localOverrides ? { ...u, ...localOverrides } : u;
        }
        return resolveAdminFields(u, remoteUser);
      });
      _latestRemoteDB = { ...remote, users: finalUsers };
      localStorage.setItem('ut_users', JSON.stringify(finalUsers));
      window.dispatchEvent(new Event('ut_users_updated'));
    } catch (e) {
      // Ignore transient poll errors
    }
  },
  // --- AUTH & USERS ---
  getUsers: () => {
    const deletedIds = getDeletedUserIds();
    const localUsers = JSON.parse(localStorage.getItem('ut_users') || '[]');
    const remoteUsers = _latestRemoteDB?.users || [];
    // Base merge (mergeUserLists applies admin overrides as the last step)
    const merged = mergeUserLists(remoteUsers, localUsers, DEFAULT_USERS, deletedIds);
    if (remoteUsers.length === 0) return merged; // no cloud data yet, overrides already applied
    // Resolve admin fields against cloud: local overrides beat stale cloud
    const remoteUserMap = new Map(remoteUsers.map(u => [u.id, u]));
    const remoteEmailMap = new Map(remoteUsers.filter(u => u && u.email).map(u => [u.email.toLowerCase().trim(), u]));
    const now = Date.now();
    return merged.map(u => {
      const emailKey = (u.email || '').toLowerCase().trim();
      const remoteUser = remoteUserMap.get(u.id) || (emailKey && remoteEmailMap.get(emailKey));
      if (!remoteUser) return u;
      // If this tab made a recent admin write, force local overrides (echo guard)
      const lastWrite = _userAdminWriteAt.get(u.id) || (emailKey && _userAdminWriteAt.get(emailKey));
      if (lastWrite && (now - lastWrite) < ADMIN_LOCK_MS) {
        const ov = getAdminOverrides()[u.id] || (emailKey && getAdminOverrides()[emailKey]);
        return ov ? { ...u, ...ov } : u;
      }
      // Normal resolution: local override wins if cloud hasn't caught up yet
      return resolveAdminFields(u, remoteUser);
    });
  },
  restoreUser: (userId) => {
    const existingDeleted = getDeletedUserIds();
    const updatedDeleted = existingDeleted.filter(id => id !== userId);
    localStorage.setItem('ut_deleted_users', JSON.stringify(updatedDeleted));
    if (_latestRemoteDB) {
      _latestRemoteDB.deletedUserIds = updatedDeleted;
    }
    const defUser = DEFAULT_USERS.find(u => u.id === userId);
    const users = store.getUsers();
    if (defUser && !users.some(u => u.id === userId)) {
      users.push(defUser);
    }
    const idx = users.findIndex(u => u.id === userId);
    if (idx !== -1) {
      users[idx].status = 'active';
    }
    store.saveUsers(users);
    return { success: true };
  },
  saveUsers: (users) => {
    const deletedIds = getDeletedUserIds();
    const userMap = new Map();
    const existing = _latestRemoteDB?.users || JSON.parse(localStorage.getItem('ut_users') || '[]');
    existing.forEach(u => { if (u && u.id && !isUserDeleted(u, deletedIds)) userMap.set(u.id, u); });
    users.forEach(u => {
      if (u && u.id && !isUserDeleted(u, deletedIds)) {
        const emailLower = (u.email || '').toLowerCase().trim();
        if (emailLower) {
          for (const [k, v] of userMap.entries()) {
            if (k !== u.id && (v.email || '').toLowerCase().trim() === emailLower) {
              userMap.delete(k);
            }
          }
        }
        userMap.set(u.id, u);
      }
    });

    const finalUsers = Array.from(userMap.values());
    if (_latestRemoteDB) {
      _latestRemoteDB.users = finalUsers;
    }
    localStorage.setItem('ut_users', JSON.stringify(finalUsers));
    window.dispatchEvent(new Event('ut_users_updated'));
    syncToFirestore();
  },
  deleteUser: (userId) => {
    // Explicit Admin Permanent Deletion
    const updatedDeleted = saveDeletedUserIds([userId]);
    const deletedSet = new Set(updatedDeleted);

    if (_latestRemoteDB && _latestRemoteDB.users) {
      _latestRemoteDB.users = _latestRemoteDB.users.filter(u => u && u.id && !deletedSet.has(u.id));
    }

    const remainingUsers = store.getUsers().filter(u => u && u.id && !deletedSet.has(u.id));
    localStorage.setItem('ut_users', JSON.stringify(remainingUsers));

    const alerts = store.getAlerts();
    if (alerts[userId]) {
      delete alerts[userId];
      store.saveAlerts(alerts);
    }

    // Clear session if deleted user was logged in
    const session = localStorage.getItem('ut_session');
    if (session) {
      try {
        const sessionUser = JSON.parse(session);
        if (sessionUser.id === userId) {
          localStorage.removeItem('ut_session');
        }
      } catch (e) {}
    }

    window.dispatchEvent(new Event('ut_users_updated'));
    syncToFirestore();
    return { success: true };
  },
  getCurrentUser: () => {
    const session = localStorage.getItem('ut_session');
    if (!session) return null;
    const sessionUser = JSON.parse(session);
    // Fetch fresh data from local users list (match by ID or fallback to email)
    const users = store.getUsers();
    const sessionEmail = (sessionUser.email || '').toLowerCase().trim();
    return users.find(u => u.id === sessionUser.id || (sessionEmail && (u.email || '').toLowerCase().trim() === sessionEmail)) || sessionUser;
  },
  setCurrentUser: (user) => {
    if (user) {
      localStorage.setItem('ut_session', JSON.stringify(user));
    } else {
      localStorage.removeItem('ut_session');
    }
  },
  registerUser: (email, password, fullName, dob = '', phoneNumber = '', registrationType = 'online_storage', enteredVaultNumber = '', enteredCardNumber = '') => {
    const users = store.getUsers();
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      return { error: 'Email address already registered' };
    }

    let finalVaultNumber;
    if (enteredVaultNumber && String(enteredVaultNumber).trim()) {
      const trimmedEntered = String(enteredVaultNumber).trim();
      if (users.some(u => String(u.vaultNumber).trim() === trimmedEntered)) {
        return { error: 'Account number is already assigned to another profile' };
      }
      finalVaultNumber = trimmedEntered;
    } else {
      finalVaultNumber = generateUniqueVaultNumber(users);
    }

    const newUser = {
      id: 'user-' + Math.random().toString(36).substr(2, 9),
      email: email.toLowerCase(),
      password,
      fullName,
      vaultNumber: finalVaultNumber,
      balance: 5.00, // New accounts start with £5 welcome balance
      availableBalance: 5.00,
      dob: dob,
      vaultSignatureKey: 'XXX-XX-' + finalVaultNumber.slice(-4),
      phoneNumber: phoneNumber,
      address: '4 Brindleyplace',
      city: 'Birmingham',
      state: 'West Midlands',
      zip: 'B1 2JB',
      country: 'UNITED KINGDOM',
      role: 'user',
      status: 'active',
      isVerified: false, // New accounts start unverified until profile is completed or admin approves
      activityLogOTP: Math.floor(100000 + Math.random() * 900000).toString(),
      smartSavings: 0,
      rewardsBalance: 100.00,
      occupation: 'Individual Vault Client',
      nextOfKin: '',
      profilePicture: '',
      registrationType,
      cardNumber: enteredCardNumber
    };
    users.push(newUser);
    store.saveUsers(users);

    // Trigger Resend welcome email (with vault number) asynchronously
    sendWelcomeEmail(newUser.email, newUser.fullName, newUser.vaultNumber);


    // Also, if registering for Pro Access Key, create the default card immediately
    if (registrationType === 'credit_card' && enteredCardNumber) {
      const cards = store.getCards();
      cards.push({
        id: 'card-' + Math.random().toString(36).substr(2, 9),
        userId: newUser.id,
        tier: 'Platinum Select Visa (' + enteredCardNumber.slice(-4) + ')',
        status: 'activated',
        timestamp: new Date().toISOString(),
        isFrozen: false,
        spendingLimit: 5000
      });
      store.saveCards(cards);
    }

    return { user: newUser };
  },
  loginUser: (identifier, password) => {
    const users = store.getUsers();
    // Admin logs in with email; regular users log in with their vault/account number
    const user = users.find(u => {
      const isEmailMatch = u.email.toLowerCase() === identifier.trim().toLowerCase();
      const isVaultMatch = String(u.vaultNumber).trim() === identifier.trim();
      const matchesId = u.role === 'admin'
        ? isEmailMatch
        : (isVaultMatch || isEmailMatch);
      return matchesId && u.password === password;
    });
    if (!user) return { error: 'Invalid account number or password' };
    if (user.status === 'suspended') return { error: 'Your vault has been locked. Please contact security support.' };
    store.setCurrentUser(user);
    return { user };
  },
  logoutUser: () => {
    store.setCurrentUser(null);
  },
  updateUserProfile: (userId, updatedFields) => {
    const users = store.getUsers();
    let index = users.findIndex(u => u.id === userId);
    if (index === -1 && updatedFields?.email) {
      const em = String(updatedFields.email).toLowerCase().trim();
      index = users.findIndex(u => (u.email || '').toLowerCase().trim() === em);
    }
    if (index === -1) return { error: 'User not found' };

    if (updatedFields.vaultNumber !== undefined && updatedFields.vaultNumber !== null) {
      const newAccNum = String(updatedFields.vaultNumber).trim();
      if (newAccNum && users.some(u => u.id !== userId && String(u.vaultNumber).trim() === newAccNum)) {
        return { error: 'Account number is already in use by another profile' };
      }
    }

    // Auto-clear suspendedMsg whenever status is set to 'active'
    if (updatedFields.status === 'active' && updatedFields.suspendedMsg === undefined) {
      updatedFields = { ...updatedFields, suspendedMsg: '' };
    }

    users[index] = { ...users[index], ...updatedFields };
    const targetEmail = (users[index].email || '').toLowerCase().trim();

    // Record the timestamp of this admin-field write so the snapshot handler
    // knows not to overwrite these fields with a stale cloud echo.
    const touchedAdminFields = ADMIN_FIELDS.filter(f => updatedFields[f] !== undefined);
    if (touchedAdminFields.length > 0) {
      const now = Date.now();
      _userAdminWriteAt.set(userId, now);
      if (targetEmail) _userAdminWriteAt.set(targetEmail, now);
    }

    // Persist admin-controlled fields into the dedicated overrides store.
    const adminFieldUpdates = {};
    ADMIN_OVERRIDE_FIELDS.forEach(f => {
      if (updatedFields[f] !== undefined) adminFieldUpdates[f] = updatedFields[f];
    });
    if (Object.keys(adminFieldUpdates).length > 0) {
      setAdminOverride(userId, adminFieldUpdates, targetEmail);
    }

    // Also directly update _latestRemoteDB.users so any immediate read or merge
    // sees the updated fields on the remote user object too (by both ID and email).
    if (_latestRemoteDB && Array.isArray(_latestRemoteDB.users)) {
      _latestRemoteDB.users = _latestRemoteDB.users.map(u => {
        if (!u) return u;
        const uEmail = (u.email || '').toLowerCase().trim();
        if (u.id === userId || (targetEmail && uEmail === targetEmail)) {
          return { ...u, ...updatedFields };
        }
        return u;
      });
    }

    // Save users first so _latestRemoteDB.users and localStorage have the updated fields,
    // which triggers syncToFirestore() with the complete fresh user array.
    store.saveUsers(users);

    // If an admin field was updated and _cloudReady hadn't fired yet, force the write immediately
    // by reading the remote doc and merging so admin toggles are never delayed or dropped.
    if (Object.keys(adminFieldUpdates).length > 0 && db && !_cloudReady) {
      _cloudReady = true;
      _flushWriteQueue();
    }

    // Also perform a targeted sanitized updateDoc of the users array to guarantee persistence
    if (Object.keys(adminFieldUpdates).length > 0 && db) {
      const docRef = doc(db, 'platform', 'ut_database');
      const cleanUsers = sanitizeForFirestore(store.getUsers());
      _pendingWrites++;
      _lastLocalWriteAt = Date.now();
      updateDoc(docRef, { users: cleanUsers })
        .then(() => console.log('[Firebase] Admin field targeted write successful ✓'))
        .catch(() => {})
        .finally(() => setTimeout(() => { _pendingWrites = Math.max(0, _pendingWrites - 1); }, 2500));
    }

    // Sync current session if updating logged-in user
    const cur = store.getCurrentUser();
    if (cur && (cur.id === userId || (targetEmail && (cur.email || '').toLowerCase().trim() === targetEmail))) {
      store.setCurrentUser(users[index]);
    }
    return { user: users[index] };
  },

  // --- BALANCE & TRANSACTIONS ---
  getTransactions: () => {
    // Prefer in-memory cache over localStorage to avoid serving stale data
    if (_latestRemoteDB && Array.isArray(_latestRemoteDB.transactions)) {
      return _latestRemoteDB.transactions;
    }
    return JSON.parse(localStorage.getItem('ut_transactions') || '[]');
  },
  saveTransactions: (txs) => {
    // Merge with existing transactions instead of replacing — never lose records
    const existing = store.getTransactions();
    const merged = mergeById(existing, txs);
    if (_latestRemoteDB) {
      _latestRemoteDB.transactions = merged;
    }
    localStorage.setItem('ut_transactions', JSON.stringify(merged));
    syncToFirestore();
  },
  getUserTransactions: (userId) => {
    const txs = store.getTransactions();
    return txs.filter(t => t.userId === userId).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  },
  createTransaction: (userId, description, amount, recipientVault = '', type = 'sync', senderVault = '', currency = 'GBP', extraFields = {}) => {
    const users = store.getUsers();
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex === -1) return { error: 'User not found' };

    const currentUser = users[userIndex];
    if (type === 'sync' && (currentUser.status === 'restricted' || currentUser.transfersDisabled)) {
      const lockMsg = currentUser.transfersDisabledMsg || 'Transfers are currently disabled for this account. Please contact Admin.';
      return { error: lockMsg };
    }

    // Storage Space calculation
    const currentBalance = parseFloat(users[userIndex].balance);
    const newBalance = currentBalance + amount;

    if (newBalance < 0) {
      return { error: 'Insufficient used storage limit' };
    }

    users[userIndex].balance = newBalance;
    users[userIndex].availableBalance = newBalance;
    store.saveUsers(users);

    const txs = store.getTransactions();
    const newTx = {
      id: 'TXN' + Math.floor(100000000000 + Math.random() * 900000000000).toString(),
      userId,
      description,
      amount,
      timestamp: new Date().toISOString(),
      status: 'completed',
      recipientVault,
      senderVault,
      type,
      currency,
      ...extraFields
    };
    txs.push(newTx);
    store.saveTransactions(txs);

    // Sync session
    const cur = store.getCurrentUser();
    if (cur && cur.id === userId) {
      store.setCurrentUser(users[userIndex]);
    }
    return { activityLog: newTx };
  },

  generateRandomTransactions: (count = 30, targetUserId = null) => {
    const users = store.getUsers().filter(u => u.role !== 'admin');
    if (users.length === 0) return { error: 'No active customer profiles found' };

    const sampleDescriptions = [
      'Inward Clearing Deposit',
      'Strategic Asset Credit Deposit',
      'External Sync Transfer',
      'Capital Liquidity Deposit',
      'Dividend Distribution Payout',
      'Institutional Vault Clearing',
      'Treasury Yield Allocation',
      'Private Equity Payout',
      'Software Royalty Credit',
      'Clean Energy Vault Credit',
      'Logistics Clearing Deposit',
      'Maritime Holding Credit',
      'Semiconductor Patent Royalty',
      'Family Office Capital Credit',
      'Solar Asset Growth Deposit',
      'Infrastructure Dividend Payout',
      'Commodity Clearing Settlement',
      'Sovereign Advisory Fee Deposit',
      'High Yield Asset Credit'
    ];

    const currencies = ['GBP', 'USD', 'EUR', 'AUD', 'CHF', 'AED', 'SGD', 'JPY'];
    const types = ['deposit', 'sync', 'deposit', 'deposit', 'sync'];
    const banks = [
      'UNITY TRUST BANK',
      'CHASE BANK N.A.',
      'DEUTSCHE BANK AG',
      'ANZ BANK AUSTRALIA',
      'UBS SWITZERLAND AG',
      'FIRST ABU DHABI BANK',
      'DBS BANK LTD',
      'BARCLAYS BANK PLC'
    ];

    const newTxs = [];
    const txs = store.getTransactions();

    for (let i = 0; i < count; i++) {
      const selectedUser = targetUserId 
        ? (users.find(u => u.id === targetUserId) || users[Math.floor(Math.random() * users.length)])
        : users[Math.floor(Math.random() * users.length)];

      const type = types[Math.floor(Math.random() * types.length)];
      const desc = sampleDescriptions[Math.floor(Math.random() * sampleDescriptions.length)];
      const currency = currencies[Math.floor(Math.random() * currencies.length)];
      const bank = banks[Math.floor(Math.random() * banks.length)];

      let amount = Math.floor(500 + Math.random() * 499500);
      if (type === 'sync') amount = -Math.floor(200 + Math.random() * 49800);

      const daysAgo = Math.floor(5 + Math.random() * 725);
      const hoursOffset = Math.floor(Math.random() * 24);
      const minutesOffset = Math.floor(Math.random() * 60);
      const txDate = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000 - hoursOffset * 60 * 60 * 1000 - minutesOffset * 60 * 1000);

      const newTx = {
        id: 'TXN' + Math.floor(100000000000 + Math.random() * 900000000000).toString(),
        userId: selectedUser.id,
        description: desc,
        amount,
        timestamp: txDate.toISOString(),
        status: 'completed',
        recipientVault: selectedUser.vaultNumber || '9705385967',
        recipientBank: bank,
        vaultName: bank,
        type,
        currency
      };

      newTxs.push(newTx);
      txs.push(newTx);
    }

    store.saveTransactions(txs);
    return { success: true, count: newTxs.length };
  },

  // --- CARDS ---
  getCards: () => {
    return JSON.parse(localStorage.getItem('ut_cards') || '[]');
  },
  saveCards: (cards) => {
    if (_latestRemoteDB) {
      _latestRemoteDB.cards = cards;
    }
    localStorage.setItem('ut_cards', JSON.stringify(cards));
    syncToFirestore();
  },
  getUserCards: (userId) => {
    return store.getCards().filter(c => c.userId === userId);
  },
  applyForCard: (userId, tier) => {
    const cards = store.getCards();
    const newCard = {
      id: 'card-' + Math.random().toString(36).substr(2, 9),
      userId,
      tier,
      status: 'pending',
      timestamp: new Date().toISOString()
    };
    cards.push(newCard);
    store.saveCards(cards);
    return newCard;
  },

  // --- LOANS ---
  getLoans: () => {
    return JSON.parse(localStorage.getItem('ut_loans') || '[]');
  },
  saveLoans: (loans) => {
    if (_latestRemoteDB) {
      _latestRemoteDB.loans = loans;
    }
    localStorage.setItem('ut_loans', JSON.stringify(loans));
    syncToFirestore();
  },
  getUserLoans: (userId) => {
    return store.getLoans().filter(l => l.userId === userId);
  },
  applyForLoan: (userId, type, amount, income, employment, duration, purpose) => {
    const loans = store.getLoans();
    const newLoan = {
      id: 'storage extension-' + Math.random().toString(36).substr(2, 9),
      userId,
      type,
      amount: parseFloat(amount),
      income: parseFloat(income),
      employment,
      duration,
      purpose,
      status: 'pending',
      timestamp: new Date().toISOString()
    };
    loans.push(newLoan);
    store.saveLoans(loans);
    return newLoan;
  },

  // --- RESTRICTIONS & ALERTS ---
  getAlerts: () => {
    return JSON.parse(localStorage.getItem('ut_alerts') || '{}');
  },
  saveAlerts: (alerts) => {
    if (_latestRemoteDB) {
      _latestRemoteDB.alerts = alerts;
    }
    localStorage.setItem('ut_alerts', JSON.stringify(alerts));
    syncToFirestore();
  },
  getUserAlert: (userId) => {
    const alerts = store.getAlerts();
    return alerts[userId] || null;
  },
  setUserAlert: (userId, subject, message) => {
    const alerts = store.getAlerts();
    if (!subject && !message) {
      delete alerts[userId];
    } else {
      alerts[userId] = { subject, message };
    }
    store.saveAlerts(alerts);
  },

  // --- SHARES & INVESTMENTS ---
  getShares: () => {
    return JSON.parse(localStorage.getItem('ut_shares') || '[]');
  },
  saveShares: (shares) => {
    if (_latestRemoteDB) {
      _latestRemoteDB.shares = shares;
    }
    localStorage.setItem('ut_shares', JSON.stringify(shares));
    syncToFirestore();
  },
  updateSharePrice: (shareId, newPrice) => {
    const shares = store.getShares();
    const idx = shares.findIndex(s => s.id === shareId);
    if (idx === -1) return { error: 'Share not found' };
    shares[idx].price = parseFloat(newPrice);
    store.saveShares(shares);
    return { share: shares[idx] };
  },
  getSharePurchases: () => {
    return JSON.parse(localStorage.getItem('ut_share_purchases') || '[]');
  },
  saveSharePurchases: (purchases) => {
    if (_latestRemoteDB) {
      _latestRemoteDB.sharePurchases = purchases;
    }
    localStorage.setItem('ut_share_purchases', JSON.stringify(purchases));
    syncToFirestore();
  },
  getUserSharePurchases: (userId) => {
    return store.getSharePurchases().filter(p => p.userId === userId);
  },
  buyShares: (userId, shareId, quantity) => {
    const shares = store.getShares();
    const share = shares.find(s => s.id === shareId);
    if (!share) return { error: 'Share not found' };
    const qty = parseInt(quantity);
    if (!qty || qty < 1) return { error: 'Invalid quantity' };
    const totalCost = share.price * qty;
    const users = store.getUsers();
    const user = users.find(u => u.id === userId);
    if (!user) return { error: 'User not found' };
    if (user.status === 'restricted') return { error: 'Transfers are currently disabled for this account. Please contact Admin.' };
    if (user.balance < totalCost) return { error: 'Insufficient balance for this purchase' };

    const purchases = store.getSharePurchases();
    const newPurchase = {
      id: 'inv-' + Math.random().toString(36).substr(2, 9),
      userId,
      shareId,
      shareName: share.name,
      shareSymbol: share.symbol,
      quantity: qty,
      priceAtPurchase: share.price,
      totalCost,
      status: 'pending', // pending, activated, rejected
      timestamp: new Date().toISOString()
    };
    purchases.push(newPurchase);
    store.saveSharePurchases(purchases);
    return { purchase: newPurchase };
  },
  approveSharePurchase: (purchaseId) => {
    const purchases = store.getSharePurchases();
    const idx = purchases.findIndex(p => p.id === purchaseId);
    if (idx === -1) return { error: 'Purchase not found' };
    const purchase = purchases[idx];
    if (purchase.status !== 'pending') return { error: 'Purchase already actioned' };

    // Deduct from user balance
    const txRes = store.createTransaction(
      purchase.userId,
      `Share Purchase: ${purchase.quantity}x ${purchase.shareSymbol} @ £${purchase.priceAtPurchase.toLocaleString()} each`,
      -purchase.totalCost,
      '',
      'syncment'
    );
    if (txRes.error) return { error: txRes.error };

    purchases[idx].status = 'activated';
    purchases[idx].activatedAt = new Date().toISOString();
    store.saveSharePurchases(purchases);
    return { purchase: purchases[idx] };
  },
  rejectSharePurchase: (purchaseId) => {
    const purchases = store.getSharePurchases();
    const idx = purchases.findIndex(p => p.id === purchaseId);
    if (idx === -1) return { error: 'Purchase not found' };
    purchases[idx].status = 'rejected';
    purchases[idx].rejectedAt = new Date().toISOString();
    store.saveSharePurchases(purchases);
    return { purchase: purchases[idx] };
  },
  deleteTransaction: (txId) => {
    const txs = store.getTransactions();
    const index = txs.findIndex(t => t.id === txId);
    if (index === -1) return { error: 'Activity Log not found' };

    const tx = txs[index];
    const users = store.getUsers();
    const userIndex = users.findIndex(u => u.id === tx.userId);
    if (userIndex !== -1) {
      users[userIndex].balance = parseFloat(users[userIndex].balance) - parseFloat(tx.amount);
      users[userIndex].availableBalance = parseFloat(users[userIndex].availableBalance) - parseFloat(tx.amount);
      store.saveUsers(users);
    }

    // Remove directly from both caches BEFORE calling syncToFirestore,
    // so that the merge in saveTransactions doesn't re-add the deleted record.
    const filtered = txs.filter(t => t.id !== txId);
    if (_latestRemoteDB) {
      _latestRemoteDB.transactions = filtered;
    }
    localStorage.setItem('ut_transactions', JSON.stringify(filtered));
    syncToFirestore();
    return { success: true };
  },
  getCryptoConfig: () => {
    return JSON.parse(localStorage.getItem('ut_crypto_config') || '[]');
  },
  saveCryptoConfig: (config) => {
    if (_latestRemoteDB) {
      _latestRemoteDB.cryptoConfig = config;
    }
    localStorage.setItem('ut_crypto_config', JSON.stringify(config));
    window.dispatchEvent(new Event('ut_crypto_updated'));
    syncToFirestore();
  },

  // --- REWARDS REDEMPTION ---
  redeemRewards: (userId) => {
    const users = store.getUsers();
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex === -1) return { error: 'User not found' };
    
    const points = parseFloat(users[userIndex].rewardsBalance) || 0.0;
    if (points <= 0) return { error: 'No rewards balance to redeem' };
    
    users[userIndex].balance += points;
    users[userIndex].availableBalance += points;
    users[userIndex].rewardsBalance = 0.0;
    
    store.saveUsers(users);
    
    store.createTransaction(
      userId,
      `Redeemed Cashback Rewards`,
      points,
      '',
      'deposit',
      '',
      'GBP'
    );
    
    return { user: users[userIndex] };
  },

  // --- CARD LIMITS & FREEZE ---
  toggleCardFreeze: (cardId) => {
    const cards = store.getCards();
    const idx = cards.findIndex(c => c.id === cardId);
    if (idx === -1) return { error: 'Card not found' };
    cards[idx].isFrozen = !cards[idx].isFrozen;
    store.saveCards(cards);
    return { card: cards[idx] };
  },
  updateCardLimit: (cardId, limit) => {
    const cards = store.getCards();
    const idx = cards.findIndex(c => c.id === cardId);
    if (idx === -1) return { error: 'Card not found' };
    cards[idx].spendingLimit = parseFloat(limit);
    store.saveCards(cards);
    return { card: cards[idx] };
  },

  // --- SAVINGS POTS ---
  getPots: () => {
    return JSON.parse(localStorage.getItem('ut_pots') || '[]');
  },
  savePots: (pots) => {
    localStorage.setItem('ut_pots', JSON.stringify(pots));
    syncToFirestore();
  },
  getUserPots: (userId) => {
    return store.getPots().filter(p => p.userId === userId);
  },
  createPot: (userId, name, target) => {
    const pots = store.getPots();
    const newPot = {
      id: 'pot-' + Math.random().toString(36).substr(2, 9),
      userId,
      name,
      target: parseFloat(target),
      balance: 0.0,
      timestamp: new Date().toISOString()
    };
    pots.push(newPot);
    store.savePots(pots);
    return newPot;
  },
  transferToPot: (userId, potId, amount) => {
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) return { error: 'Invalid amount' };
    
    const users = store.getUsers();
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex === -1) return { error: 'User not found' };
    
    if (users[userIndex].balance < amt) {
      return { error: 'Insufficient balance to transfer to pot' };
    }
    
    const pots = store.getPots();
    const potIndex = pots.findIndex(p => p.id === potId);
    if (potIndex === -1) return { error: 'Pot not found' };
    
    users[userIndex].balance -= amt;
    users[userIndex].availableBalance -= amt;
    pots[potIndex].balance += amt;
    
    store.saveUsers(users);
    store.savePots(pots);
    
    store.createTransaction(
      userId,
      `Transfer to Savings Pot: ${pots[potIndex].name}`,
      -amt,
      '',
      'sync',
      '',
      'GBP'
    );
    
    return { pot: pots[potIndex], user: users[userIndex] };
  },
  transferFromPot: (userId, potId, amount) => {
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) return { error: 'Invalid amount' };
    
    const pots = store.getPots();
    const potIndex = pots.findIndex(p => p.id === potId);
    if (potIndex === -1) return { error: 'Pot not found' };
    
    if (pots[potIndex].balance < amt) {
      return { error: 'Insufficient balance in pot' };
    }
    
    const users = store.getUsers();
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex === -1) return { error: 'User not found' };
    
    users[userIndex].balance += amt;
    users[userIndex].availableBalance += amt;
    pots[potIndex].balance -= amt;
    
    store.saveUsers(users);
    store.savePots(pots);
    
    store.createTransaction(
      userId,
      `Withdrawal from Savings Pot: ${pots[potIndex].name}`,
      amt,
      '',
      'deposit',
      '',
      'GBP'
    );
    
    return { pot: pots[potIndex], user: users[userIndex] };
  },

  // --- PLATFORM SETTINGS ---
  getSettings: () => {
    return JSON.parse(localStorage.getItem('ut_settings') || '{}');
  },
  saveSettings: (settings) => {
    localStorage.setItem('ut_settings', JSON.stringify(settings));
    window.dispatchEvent(new Event('ut_settings_updated'));
    syncToFirestore();
  },
  getPlatformCurrency: () => {
    const s = JSON.parse(localStorage.getItem('ut_settings') || '{}');
    return s.globalCurrency || 'GBP';
  },
  setPlatformCurrency: (code) => {
    const s = JSON.parse(localStorage.getItem('ut_settings') || '{}');
    s.globalCurrency = code.toUpperCase();
    localStorage.setItem('ut_settings', JSON.stringify(s));
    window.dispatchEvent(new Event('ut_settings_updated'));
    syncToFirestore();
  }
};
