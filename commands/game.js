const { MessageMedia } = require('whatsapp-web.js');
const path = require('path');
const fs = require('fs');

// Game configuration
const GAME_TIME_LIMIT = 30000; // 10 seconds
const gameState = new Map(); // Key: chatId, Value: game state object
const playerStreaks = new Map(); // Key: userId, Value: current streak

  // Cricket players data - will be populated from downloaded images
  const cricketers = [
    // Chennai Super Kings
    { name: "Matheesha Pathirana", file: "chennai_super_kings_Matheesha_Pathirana_Bowler.jpg" },
    { name: "Shreyas Gopal", file: "chennai_super_kings_Shreyas_Gopal_Bowler.jpg" },
    { name: "Nathan Ellis", file: "chennai_super_kings_Nathan_Ellis_Bowler.jpg" },
    { name: "Mukesh Choudhary", file: "chennai_super_kings_Mukesh_Choudhary_Bowler.jpg" },
    { name: "Noor Ahmad", file: "chennai_super_kings_Noor_Ahmad_Bowler.jpg" },
    { name: "Khaleel Ahmed", file: "chennai_super_kings_Khaleel_Ahmed_Bowler.jpg" },
    { name: "Shivam Dube", file: "chennai_super_kings_Shivam_Dube_AllRounder.jpg" },
    { name: "Ravindra Jadeja", file: "chennai_super_kings_Ravindra_Jadeja_AllRounder.jpg" },
    { name: "Ramakrishna Ghosh", file: "chennai_super_kings_Ramakrishna_Ghosh_AllRounder.jpg" },
    { name: "Kamlesh Nagarkoti", file: "chennai_super_kings_Kamlesh_Nagarkoti_AllRounder.jpg" },
    { name: "Jamie Overton", file: "chennai_super_kings_Jamie_Overton_AllRounder.jpg" },
    { name: "Deepak Hooda", file: "chennai_super_kings_Deepak_Hooda_AllRounder.jpg" },
    { name: "Anshul Kamboj", file: "chennai_super_kings_Anshul_Kamboj_AllRounder.jpg" },
    { name: "Sam Curran", file: "chennai_super_kings_Sam_Curran_AllRounder.jpg" },
    { name: "Vijay Shankar", file: "chennai_super_kings_Vijay_Shankar_AllRounder.jpg" },
    { name: "Ravichandran Ashwin", file: "chennai_super_kings_Ravichandran_Ashwin_AllRounder.jpg" },
    { name: "Rachin Ravindra", file: "chennai_super_kings_Rachin_Ravindra_AllRounder.jpg" },
    { name: "Urvil Patel", file: "chennai_super_kings_Urvil_Patel_WKBatter.jpg" },
    { name: "Ayush Mhatre", file: "chennai_super_kings_Ayush_Mhatre_Batter.jpg" },
    { name: "Andre Siddarth", file: "chennai_super_kings_Andre_Siddarth_Batter.jpg" },
    { name: "Vansh Bedi", file: "chennai_super_kings_Vansh_Bedi_WKBatter.jpg" },
    { name: "Shaik Rasheed", file: "chennai_super_kings_Shaik_Rasheed_Batter.jpg" },
    { name: "Rahul Tripathi", file: "chennai_super_kings_Rahul_Tripathi_Batter.jpg" },
    { name: "Devon Conway", file: "chennai_super_kings_Devon_Conway_Batter.jpg" },
    { name: "Dewald Brevis", file: "chennai_super_kings_Dewald_Brevis_Batter.jpg" },
    { name: "MS Dhoni", file: "chennai_super_kings_MS_Dhoni_WKBatter.jpg" },

    // Lucknow Super Giants
    { name: "Ravi Bishnoi", file: "lucknow_super_giants_Ravi_Bishnoi_Bowler.jpg" },
    { name: "William ORourke", file: "lucknow_super_giants_William_ORourke_Bowler.jpg" },
    { name: "Prince Yadav", file: "lucknow_super_giants_Prince_Yadav_Bowler.jpg" },
    { name: "Shamar Joseph", file: "lucknow_super_giants_Shamar_Joseph_Bowler.jpg" },
    { name: "Akash Singh", file: "lucknow_super_giants_Akash_Singh_Bowler.jpg" },
    { name: "Digvesh Singh", file: "lucknow_super_giants_Digvesh_Singh_Bowler.jpg" },
    { name: "M Siddharth", file: "lucknow_super_giants_M_Siddharth_Bowler.jpg" },
    { name: "Akash Deep", file: "lucknow_super_giants_Akash_Deep_Bowler.jpg" },
    { name: "Avesh Khan", file: "lucknow_super_giants_Avesh_Khan_Bowler.jpg" },
    { name: "Shardul Thakur", file: "lucknow_super_giants_Shardul_Thakur_AllRounder.jpg" },
    { name: "Ayush Badoni", file: "lucknow_super_giants_Ayush_Badoni_AllRounder.jpg" },
    { name: "Arshin Kulkarni", file: "lucknow_super_giants_Arshin_Kulkarni_AllRounder.jpg" },
    { name: "Rajvardhan Hangargekar", file: "lucknow_super_giants_Rajvardhan_Hangargekar_AllRounder.jpg" },
    { name: "Yuvraj Chaudhary", file: "lucknow_super_giants_Yuvraj_Chaudhary_AllRounder.jpg" },
    { name: "Shahbaz Ahamad", file: "lucknow_super_giants_Shahbaz_Ahamad_AllRounder.jpg" },
    { name: "Abdul Samad", file: "lucknow_super_giants_Abdul_Samad_AllRounder.jpg" },
    { name: "Mitchell Marsh", file: "lucknow_super_giants_Mitchell_Marsh_AllRounder.jpg" },
    { name: "Nicholas Pooran", file: "lucknow_super_giants_Nicholas_Pooran_WKBatter.jpg" },
    { name: "Matthew Breetzke", file: "lucknow_super_giants_Matthew_Breetzke_Batter.jpg" },
    { name: "Himmat Singh", file: "lucknow_super_giants_Himmat_Singh_Batter.jpg" },
    { name: "Aryan Juyal", file: "lucknow_super_giants_Aryan_Juyal_WKBatter.jpg" },
    { name: "Aiden Markram", file: "lucknow_super_giants_Aiden_Markram_Batter.jpg" },
    { name: "David Miller", file: "lucknow_super_giants_David_Miller_Batter.jpg" },
    { name: "Rishabh Pant", file: "lucknow_super_giants_Rishabh_Pant_WKBatter.jpg" },

    // Gujarat Titans
    { name: "Rashid Khan", file: "gujarat_titans_Rashid_Khan_Bowler.jpg" },
    { name: "Rahul Tewatia", file: "gujarat_titans_Rahul_Tewatia_Bowler.jpg" },
    { name: "Kulwant Khejroliya", file: "gujarat_titans_Kulwant_Khejroliya_Bowler.jpg" },
    { name: "Ishant Sharma", file: "gujarat_titans_Ishant_Sharma_Bowler.jpg" },
    { name: "Gurnoor Singh Brar", file: "gujarat_titans_Gurnoor_Singh_Brar_Bowler.jpg" },
    { name: "Gerald Coetzee", file: "gujarat_titans_Gerald_Coetzee_Bowler.jpg" },
    { name: "Manav Suthar", file: "gujarat_titans_Manav_Suthar_Bowler.jpg" },
    { name: "Prasidh Krishna", file: "gujarat_titans_Prasidh_Krishna_Bowler.jpg" },
    { name: "Mohammed Siraj", file: "gujarat_titans_Mohammed_Siraj_Bowler.jpg" },
    { name: "Kagiso Rabada", file: "gujarat_titans_Kagiso_Rabada_Bowler.jpg" },
    { name: "Shahrukh Khan", file: "gujarat_titans_Shahrukh_Khan_AllRounder.jpg" },
    { name: "Dasun Shanaka", file: "gujarat_titans_Dasun_shanaka_AllRounder.jpg" },
    { name: "Sai Sudharsan", file: "gujarat_titans_Sai_Sudharsan_AllRounder.jpg" },
    { name: "Karim Janat", file: "gujarat_titans_Karim_Janat_AllRounder.jpg" },
    { name: "Jayant Yadav", file: "gujarat_titans_Jayant_Yadav_AllRounder.jpg" },
    { name: "Sai Kishore", file: "gujarat_titans_Sai_Kishore_AllRounder.jpg" },
    { name: "Mohd Arshad Khan", file: "gujarat_titans_Mohd_Arshad_Khan_AllRounder.jpg" },
    { name: "Washington Sundar", file: "gujarat_titans_Washington_Sundar_AllRounder.jpg" },
    { name: "Mahipal Lomror", file: "gujarat_titans_Mahipal_Lomror_AllRounder.jpg" },
    { name: "Nishant Sindhu", file: "gujarat_titans_Nishant_Sindhu_AllRounder.jpg" },
    { name: "Kusal Mendis", file: "gujarat_titans_Kusal_Mendis_Batter.jpg" },
    { name: "Sherfane Rutherford", file: "gujarat_titans_Sherfane_Rutherford_Batter.jpg" },
    { name: "Anuj Rawat", file: "gujarat_titans_Anuj_Rawat_WKBatter.jpg" },
    { name: "Kumar Kushagra", file: "gujarat_titans_Kumar_Kushagra_WKBatter.jpg" },
    { name: "Shubman Gill", file: "gujarat_titans_Shubman_Gill_Batter.jpg" },

    // Sunrisers Hyderabad
    { name: "Eshan Malinga", file: "sunrisers_hyderabad_Eshan_Malinga_Bowler.jpg" },
    { name: "Jaydev Unadkat", file: "sunrisers_hyderabad_Jaydev_Unadkat_Bowler.jpg" },
    { name: "Zeeshan Ansari", file: "sunrisers_hyderabad_Zeeshan_Ansari_Bowler.jpg" },
    { name: "Simarjeet Singh", file: "sunrisers_hyderabad_Simarjeet_Singh_Bowler.jpg" },
    { name: "Rahul Chahar", file: "sunrisers_hyderabad_Rahul_Chahar_Bowler.jpg" },
    { name: "Mohammad Shami", file: "sunrisers_hyderabad_Mohammad_Shami_Bowler.jpg" },
    { name: "Pat Cummins", file: "sunrisers_hyderabad_Pat_Cummins_Bowler.jpg" },
    { name: "Nitish Kumar Reddy", file: "sunrisers_hyderabad_Nitish_Kumar_Reddy_AllRounder.jpg" },
    { name: "Abhishek Sharma", file: "sunrisers_hyderabad_Abhishek_Sharma_AllRounder.jpg" },
    { name: "Harsh Dubey", file: "sunrisers_hyderabad_Harsh_Dubey_AllRounder.jpg" },
    { name: "Wiaan Mulder", file: "sunrisers_hyderabad_Wiaan_Mulder_AllRounder.jpg" },
    { name: "Kamindu Mendis", file: "sunrisers_hyderabad_Kamindu_Mendis_AllRounder.jpg" },
    { name: "Harshal Patel", file: "sunrisers_hyderabad_Harshal_Patel_AllRounder.jpg" },
    { name: "Travis Head", file: "sunrisers_hyderabad_Travis_Head_Batter.jpg" },
    { name: "Heinrich Klaasen", file: "sunrisers_hyderabad_Heinrich_Klaasen_WKBatter.jpg" },
    { name: "Smaran Ravichandran", file: "sunrisers_hyderabad_Smaran_Ravichandran_Batter.jpg" },
    { name: "Sachin Baby", file: "sunrisers_hyderabad_Sachin_Baby_Batter.jpg" },
    { name: "Aniket Verma", file: "sunrisers_hyderabad_Aniket_Verma_Batter.jpg" },
    { name: "Abhinav Manohar", file: "sunrisers_hyderabad_Abhinav_Manohar_Batter.jpg" },
    { name: "Atharva Taide", file: "sunrisers_hyderabad_Atharva_Taide_Batter.jpg" },
    { name: "Ishan Kishan", file: "sunrisers_hyderabad_Ishan_Kishan_WKBatter.jpg" },

    // Rajasthan Royals
    { name: "Nandre Burger", file: "rajasthan_royals_Nandre_Burger_Bowler.jpg" },
    { name: "Ashok Sharma", file: "rajasthan_royals_Ashok_Sharma_Bowler.jpg" },
    { name: "Kwena Maphaka", file: "rajasthan_royals_Kwena_Maphaka_Bowler.jpg" },
    { name: "Fazalhaq Farooqi", file: "rajasthan_royals_Fazalhaq_Farooqi_Bowler.jpg" },
    { name: "Tushar Deshpande", file: "rajasthan_royals_Tushar_Deshpande_Bowler.jpg" },
    { name: "Kumar Kartikeya Singh", file: "rajasthan_royals_Kumar_Kartikeya_Singh_Bowler.jpg" },
    { name: "Akash Madhwal", file: "rajasthan_royals_Akash_Madhwal_Bowler.jpg" },
    { name: "Wanindu Hasaranga", file: "rajasthan_royals_Wanindu_Hasaranga_Bowler.jpg" },
    { name: "Maheesh Theekshana", file: "rajasthan_royals_Maheesh_Theekshana_Bowler.jpg" },
    { name: "Jofra Archer", file: "rajasthan_royals_Jofra_Archer_Bowler.jpg" },
    { name: "Yudhvir Singh Charak", file: "rajasthan_royals_Yudhvir_Singh_Charak_AllRounder.jpg" },
    { name: "Riyan Parag", file: "rajasthan_royals_Riyan_Parag_Batter.jpg" },
    { name: "Dhruv Jurel", file: "rajasthan_royals_Dhruv_Jurel_WKBatter.jpg" },
    { name: "Yashasvi Jaiswal", file: "rajasthan_royals_Yashasvi_Jaiswal_Batter.jpg" },
    { name: "Shimron Hetmyer", file: "rajasthan_royals_Shimron_Hetmyer_Batter.jpg" },
    { name: "Lhuandre Pretorius", file: "rajasthan_royals_Lhuandre_Pretorius_Batter.jpg" },
    { name: "Kunal Rathore", file: "rajasthan_royals_Kunal_Rathore_WKBatter.jpg" },
    { name: "Vaibhav Suryavanshi", file: "rajasthan_royals_Vaibhav_Suryavanshi_Batter.jpg" },
    { name: "Shubham Dubey", file: "rajasthan_royals_Shubham_Dubey_Batter.jpg" },
    { name: "Sanju Samson", file: "rajasthan_royals_Sanju_Samson_WKBatter.jpg" },

    // Punjab Kings
    { name: "Kyle Jamieson", file: "punjab_kings_Kyle_Jamieson_Bowler.jpg" },
    { name: "Pravin Dubey", file: "punjab_kings_Pravin_Dubey_Bowler.jpg" },
    { name: "Xavier Bartlett", file: "punjab_kings_Xavier_Bartlett_Bowler.jpg" },
    { name: "Kuldeep Sen", file: "punjab_kings_Kuldeep_Sen_Bowler.jpg" },
    { name: "Yash Thakur", file: "punjab_kings_Yash_Thakur_Bowler.jpg" },
    { name: "Vyshak Vijaykumar", file: "punjab_kings_Vyshak_Vijaykumar_Bowler.jpg" },
    { name: "Yuzvendra Chahal", file: "punjab_kings_Yuzvendra_Chahal_Bowler.jpg" },
    { name: "Arshdeep Singh", file: "punjab_kings_Arshdeep_Singh_Bowler.jpg" },
    { name: "Mitch Owen", file: "punjab_kings_Mitch_Owen_Batter.jpg" },
    { name: "Suryansh Shedge", file: "punjab_kings_Suryansh_Shedge_AllRounder.jpg" },
    { name: "Musheer Khan", file: "punjab_kings_Musheer_Khan_AllRounder.jpg" },
    { name: "Aaron Hardie", file: "punjab_kings_Aaron_Hardie_AllRounder.jpg" },
    { name: "Priyansh Arya", file: "punjab_kings_Priyansh_Arya_AllRounder.jpg" },
    { name: "Azmatullah Omarzai", file: "punjab_kings_Azmatullah_Omarzai_AllRounder.jpg" },
    { name: "Marco Jansen", file: "punjab_kings_Marco_Jansen_AllRounder.jpg" },
    { name: "Harpreet Brar", file: "punjab_kings_Harpreet_Brar_AllRounder.jpg" },
    { name: "Marcus Stoinis", file: "punjab_kings_Marcus_Stoinis_AllRounder.jpg" },
    { name: "Shashank Singh", file: "punjab_kings_Shashank_Singh_Batter.jpg" },
    { name: "Prabhsimran Singh", file: "punjab_kings_Prabhsimran_Singh_WKBatter.jpg" },
    { name: "Pyla Avinash", file: "punjab_kings_Pyla_Avinash_Batter.jpg" },
    { name: "Harnoor Pannu", file: "punjab_kings_Harnoor_Pannu_Batter.jpg" },
    { name: "Josh Inglis", file: "punjab_kings_Josh_Inglis_WKBatter.jpg" },
    { name: "Vishnu Vinod", file: "punjab_kings_Vishnu_Vinod_WKBatter.jpg" },
    { name: "Nehal Wadhera", file: "punjab_kings_Nehal_Wadhera_Batter.jpg" },
    { name: "Shreyas Iyer", file: "punjab_kings_Shreyas_Iyer_Batter.jpg" },

    // Delhi Capitals
    { name: "Mustafizur Rahman", file: "delhi_capitals_Mustafizur_Rahman_Bowler.jpg" },
    { name: "Kuldeep Yadav", file: "delhi_capitals_Kuldeep_Yadav_Bowler.jpg" },
    { name: "Dushmantha Chameera", file: "delhi_capitals_Dushmantha_Chameera_Bowler.jpg" },
    { name: "Mukesh Kumar", file: "delhi_capitals_Mukesh_Kumar_Bowler.jpg" },
    { name: "Mohit Sharma", file: "delhi_capitals_Mohit_Sharma_Bowler.jpg" },
    { name: "T Natarajan", file: "delhi_capitals_T_Natarajan_Bowler.jpg" },
    { name: "Mitchell Starc", file: "delhi_capitals_Mitchell_Starc_Bowler.jpg" },
    { name: "Madhav Tiwari", file: "delhi_capitals_Madhav_Tiwari_AllRounder.jpg" },
    { name: "Tripurana Vijay", file: "delhi_capitals_Tripurana_Vijay_AllRounder.jpg" },
    { name: "Manvanth Kumar", file: "delhi_capitals_Manvanth_Kumar_AllRounder.jpg" },
    { name: "Ajay Mandal", file: "delhi_capitals_Ajay_Mandal_AllRounder.jpg" },
    { name: "Vipraj Nigam", file: "delhi_capitals_Vipraj_Nigam_AllRounder.jpg" },
    { name: "Darshan Nalkande", file: "delhi_capitals_Darshan_Nalkande_AllRounder.jpg" },
    { name: "Ashutosh Sharma", file: "delhi_capitals_Ashutosh_Sharma_AllRounder.jpg" },
    { name: "Sameer Rizvi", file: "delhi_capitals_Sameer_Rizvi_AllRounder.jpg" },
    { name: "Axar Patel", file: "delhi_capitals_Axar_Patel_AllRounder.jpg" },
    { name: "Tristan Stubbs", file: "delhi_capitals_Tristan_Stubbs_WKBatter.jpg" },
    { name: "Abishek Porel", file: "delhi_capitals_Abishek_Porel_WKBatter.jpg" },
    { name: "Sediqullah Atal", file: "delhi_capitals_Sediqullah_Atal_Batter.jpg" },
    { name: "Donovan Ferreira", file: "delhi_capitals_Donovan_Ferreira_WKBatter.jpg" },
    { name: "Faf du Plessis", file: "delhi_capitals_Faf_du_Plessis_Batter.jpg" },
    { name: "Karun Nair", file: "delhi_capitals_Karun_Nair_Batter.jpg" },
    { name: "KL Rahul", file: "delhi_capitals_KL_Rahul_WKBatter.jpg" },

    // Kolkata Knight Riders
    { name: "Chetan Sakariya", file: "kolkata_knight_riders_Chetan_Sakariya_Bowler.jpg" },
    { name: "Varun Chakaravarthy", file: "kolkata_knight_riders_Varun_Chakaravarthy_Bowler.jpg" },
    { name: "Sunil Narine", file: "kolkata_knight_riders_Sunil_Narine_Bowler.jpg" },
    { name: "Harshit Rana", file: "kolkata_knight_riders_Harshit_Rana_Bowler.jpg" },
    { name: "Shivam Shukla", file: "kolkata_knight_riders_Shivam_Shukla_Bowler.jpg" },
    { name: "Spencer Johnson", file: "kolkata_knight_riders_Spencer_Johnson_Bowler.jpg" },
    { name: "Mayank Markande", file: "kolkata_knight_riders_Mayank_Markande_Bowler.jpg" },
    { name: "Vaibhav Arora", file: "kolkata_knight_riders_Vaibhav_Arora_Bowler.jpg" },
    { name: "Anrich Nortje", file: "kolkata_knight_riders_Anrich_Nortje_Bowler.jpg" },
    { name: "Andre Russell", file: "kolkata_knight_riders_Andre_Russell_AllRounder.jpg" },
    { name: "Ramandeep Singh", file: "kolkata_knight_riders_Ramandeep_Singh_AllRounder.jpg" },
    { name: "Moeen Ali", file: "kolkata_knight_riders_Moeen_Ali_AllRounder.jpg" },
    { name: "Anukul Roy", file: "kolkata_knight_riders_Anukul_Roy_AllRounder.jpg" },
    { name: "Venkatesh Iyer", file: "kolkata_knight_riders_Venkatesh_Iyer_AllRounder.jpg" },
    { name: "Luvnith Sisodia", file: "kolkata_knight_riders_Luvnith_Sisodia_WKBatter.jpg" },
    { name: "Manish Pandey", file: "kolkata_knight_riders_Manish_Pandey_Batter.jpg" },
    { name: "Angkrish Raghuvanshi", file: "kolkata_knight_riders_Angkrish_Raghuvanshi_Batter.jpg" },
    { name: "Rahmanullah Gurbaz", file: "kolkata_knight_riders_Rahmanullah_Gurbaz_WKBatter.jpg" },
    { name: "Quinton de Kock", file: "kolkata_knight_riders_Quinton_de_Kock_WKBatter.jpg" },
    { name: "Rinku Singh", file: "kolkata_knight_riders_Rinku_Singh_Batter.jpg" },
    { name: "Ajinkya Rahane", file: "kolkata_knight_riders_Ajinkya_Rahane_Batter.jpg" },

    // Royal Challengers Bangalore
    { name: "Yash Dayal", file: "royal_challengers_bangalore_Yash_Dayal_Bowler.jpg" },
    { name: "Mohit Rathee", file: "royal_challengers_bangalore_Mohit_Rathee_Bowler.jpg" },
    { name: "Abhinandan Singh", file: "royal_challengers_bangalore_Abhinandan_Singh_Bowler.jpg" },
    { name: "Lungisani Ngidi", file: "royal_challengers_bangalore_Lungisani_Ngidi_Bowler.jpg" },
    { name: "Nuwan Thushara", file: "royal_challengers_bangalore_Nuwan_Thushara_Bowler.jpg" },
    { name: "Bhuvneshwar Kumar", file: "royal_challengers_bangalore_Bhuvneshwar_Kumar_Bowler.jpg" },
    { name: "Suyash Sharma", file: "royal_challengers_bangalore_Suyash_Sharma_Bowler.jpg" },
    { name: "Rasikh Dar", file: "royal_challengers_bangalore_Rasikh_Dar_Bowler.jpg" },
    { name: "Josh Hazlewood", file: "royal_challengers_bangalore_Josh_Hazlewood_Bowler.jpg" },
    { name: "Blessing Muzarabani", file: "royal_challengers_bangalore_Blessing_Muzarabani_Bowler.jpg" },
    { name: "Manoj Bhandage", file: "royal_challengers_bangalore_Manoj_Bhandage_AllRounder.jpg" },
    { name: "Romario Shepherd", file: "royal_challengers_bangalore_Romario_Shepherd_AllRounder.jpg" },
    { name: "Swapnil Singh", file: "royal_challengers_bangalore_Swapnil_Singh_AllRounder.jpg" },
    { name: "Krunal Pandya", file: "royal_challengers_bangalore_Krunal_Pandya_AllRounder.jpg" },
    { name: "Mayank Agarwal", file: "royal_challengers_bangalore_Mayank_Agarwal_Batter.jpg" },
    { name: "Swastik Chhikara", file: "royal_challengers_bangalore_Swastik_Chhikara_Batter.jpg" },
    { name: "Jitesh Sharma", file: "royal_challengers_bangalore_Jitesh_Sharma_WKBatter.jpg" },
    { name: "Phil Salt", file: "royal_challengers_bangalore_Phil_Salt_WKBatter.jpg" },
    { name: "Virat Kohli", file: "royal_challengers_bangalore_Virat_Kohli_Batter.jpg" },
    { name: "Rajat Patidar", file: "royal_challengers_bangalore_Rajat_Patidar_Batter.jpg" },

    // Mumbai Indians
    { name: "Jasprit Bumrah", file: "mumbai_indians_Jasprit_Bumrah_Bowler.jpg" },
    { name: "Richard Gleeson", file: "mumbai_indians_Richard_Gleeson_Bowler.jpg" },
    { name: "Charith Asalanka", file: "mumbai_indians_Charith_Asalanka_Bowler.jpg" },
    { name: "Raghu Sharma", file: "mumbai_indians_Raghu_Sharma_Bowler.jpg" },
    { name: "MujeeburRahman", file: "mumbai_indians_MujeeburRahman_Bowler.jpg" },
    { name: "Arjun Tendulkar", file: "mumbai_indians_Arjun_Tendulkar_Bowler.jpg" },
    { name: "VSatyanarayana Penmetsa", file: "mumbai_indians_VSatyanarayana_Penmetsa_Bowler.jpg" },
    { name: "Reece Topley", file: "mumbai_indians_Reece_Topley_Bowler.jpg" },
    { name: "Ashwani Kumar", file: "mumbai_indians_Ashwani_Kumar_Bowler.jpg" },
    { name: "Deepak Chahar", file: "mumbai_indians_Deepak_Chahar_Bowler.jpg" },
    { name: "Karn Sharma", file: "mumbai_indians_Karn_Sharma_Bowler.jpg" },
    { name: "Trent Boult", file: "mumbai_indians_Trent_Boult_Bowler.jpg" },
    { name: "Raj Angad Bawa", file: "mumbai_indians_Raj_Angad_Bawa_AllRounder.jpg" },
    { name: "Mitchell Santner", file: "mumbai_indians_Mitchell_Santner_AllRounder.jpg" },
    { name: "Naman Dhir", file: "mumbai_indians_Naman_Dhir_AllRounder.jpg" },
    { name: "Hardik Pandya", file: "mumbai_indians_Hardik_Pandya_AllRounder.jpg" },
    { name: "N Tilak Varma", file: "mumbai_indians_N_Tilak_Varma_Batter.jpg" },
    { name: "Jonny Bairstow", file: "mumbai_indians_Jonny_Bairstow_WKBatter.jpg" },
    { name: "Bevon Jacobs", file: "mumbai_indians_Bevon_Jacobs_Batter.jpg" },
    { name: "Shrijith Krishnan", file: "mumbai_indians_Shrijith_Krishnan_WKBatter.jpg" },
    { name: "Robin Minz", file: "mumbai_indians_Robin_Minz_WKBatter.jpg" },
    { name: "Surya Kumar Yadav", file: "mumbai_indians_Surya_Kumar_Yadav_Batter.jpg" },
    { name: "Rohit Sharma", file: "mumbai_indians_Rohit_Sharma_Batter.jpg" }
  ];

// Function to extract team name from filename
function getTeamFromFilename(filename) {
  const parts = filename.split('_');
  if (parts.length >= 3) {
    // Return first two parts joined with underscore (e.g., "chennai_super_kings")
    return parts.slice(0, 2).join('_');
  }
  return null;
}

// Helper function to find image file with proper directory structure
function findImagePath(cricketer) {
  const teamName = getTeamFromFilename(cricketer.file);
  
  if (!teamName) {
    console.error(`Could not extract team name from file: ${cricketer.file}`);
    return null;
  }

  // Construct the proper path: ipl_players/team_name/filename
  const imagePath = path.join('ipl_players', teamName, cricketer.file);
  
  // Check if JPG exists
  if (fs.existsSync(imagePath)) {
    return imagePath;
  }
  
  // Try SVG as fallback
  const svgPath = path.join('ipl_players', teamName, cricketer.file.replace('.jpg', '.svg'));
  if (fs.existsSync(svgPath)) {
    return svgPath;
  }
  
  console.error(`Image not found for ${cricketer.name}:`);
  console.error(`  Tried JPG: ${imagePath}`);
  console.error(`  Tried SVG: ${svgPath}`);
  
  return null;
}

// helper: recursive search fallback (optional, keep near top)
function findFileRecursive(dir, predicate) {
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const ent of entries) {
      const full = path.join(dir, ent.name);
      if (ent.isFile()) {
        if (predicate(full)) return full;
      } else if (ent.isDirectory()) {
        const found = findFileRecursive(full, predicate);
        if (found) return found;
      }
    }
  } catch (error) {
    console.error(`Error reading directory ${dir}:`, error.message);
  }
  return null;
}

// Start a new game
async function startGame(msg, client) {
  const chatId = msg.from;
  const userId = msg.author || msg.from;
  
  // Clear any existing game
  clearExistingGame(chatId);

  // Select random cricketer
  const randomIndex = Math.floor(Math.random() * cricketers.length);
  const cricketer = cricketers[randomIndex];
  
  // Send image to chat
  try {
    // Find the correct image path
    let imagePath = findImagePath(cricketer);
    
    // If still not found, try recursive search as last resort
    if (!imagePath) {
      console.log(`Attempting recursive search for ${cricketer.name}...`);
      const baseDir = 'ipl_players';
      const nameWithoutExt = path.basename(cricketer.file, path.extname(cricketer.file));
      const lowerTarget = nameWithoutExt.toLowerCase();
      
      imagePath = findFileRecursive(baseDir, p => {
        const baseName = path.basename(p, path.extname(p)).toLowerCase();
        return baseName === lowerTarget;
      });
    }
    
    if (!imagePath || !fs.existsSync(imagePath)) {
      await client.sendMessage(chatId, `❌ Image not found for ${cricketer.name}. Please check if the image files are properly organized in the ipl_players directory structure.`);
      return;
    }
    
    console.log(`Loading image: ${imagePath}`);
    const media = MessageMedia.fromFilePath(imagePath);
    
    await client.sendMessage(chatId, media, {
      caption: `🏏 Guess this cricketer! You have ${GAME_TIME_LIMIT/1000} seconds...`
    });
  } catch (error) {
    console.error('Image load error:', error);
    await client.sendMessage(chatId, '❌ Failed to load image. Please try again.');
    return;
  }

  // Setup game state
  gameState.set(chatId, {
    cricketer,
    timer: setTimeout(() => endGame(chatId, client, false), GAME_TIME_LIMIT),
    startTime: Date.now(),
    answered: false
  });
}

// Handle player answer
async function handleAnswer(msg, client) {
  const chatId = msg.from;
  const userId = msg.author || msg.from;
  const game = gameState.get(chatId);
  
  if (!game || game.answered) return;

  // Get player streak
  const streak = playerStreaks.get(userId) || 0;
  const correctAnswer = game.cricketer.name.toLowerCase();
  const userAnswer = msg.body.toLowerCase().trim();
  
  // Check for exact match or partial match for names with multiple parts
  const isCorrect = userAnswer === correctAnswer || 
                   correctAnswer.includes(userAnswer) && userAnswer.length > 3;

  // Clear timer and mark as answered
  clearTimeout(game.timer);
  game.answered = true;

  // Calculate time taken
  const timeTaken = ((Date.now() - game.startTime) / 1000).toFixed(1);

  if (isCorrect) {
    // Update streak
    const newStreak = streak + 1;
    playerStreaks.set(userId, newStreak);
    
    // Send success message
    const streakMessage = newStreak > 1 ? 
      ` 🔥 Streak: ${newStreak} in a row!` : '';

    await client.sendMessage(
      chatId, 
      `✅ Correct! ${game.cricketer.name} (${timeTaken}s)${streakMessage}`
    );
  } else {
    // Reset streak
    if (streak > 0) playerStreaks.set(userId, 0);
    
    // Send failure message
    await client.sendMessage(
      chatId,
      `❌ Wrong! It was ${game.cricketer.name}\n` +
      (streak > 1 ? `⚡ Your streak of ${streak} was broken!` : '')
    );
  }
  
  // Cleanup
  gameState.delete(chatId);
}

// End game when time expires
async function endGame(chatId, client, isCorrect) {
  if (!gameState.has(chatId)) return;
  
  const game = gameState.get(chatId);
  if (game.answered) return;
  
  game.answered = true;
  clearTimeout(game.timer);
  
  await client.sendMessage(
    chatId,
    `⏰ Time's up! The cricketer was *${game.cricketer.name}*`
  );
  
  gameState.delete(chatId);
}

// Clear existing game
function clearExistingGame(chatId) {
  if (gameState.has(chatId)) {
    const game = gameState.get(chatId);
    clearTimeout(game.timer);
    gameState.delete(chatId);
  }
}

// Check if game is active
function isGameActive(chatId) {
  return gameState.has(chatId);
}

module.exports = {
  startGame,
  handleAnswer,
  isGameActive
};