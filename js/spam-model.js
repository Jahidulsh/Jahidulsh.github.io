// The team's spam model (TF-IDF and Naive Bayes) from the ai-course-project notebook, saved as numbers.
// Each line: how rare the words are, how much they point to spam, then the words.
// Training data: SMS Spam Collection by T. A. Almeida and J. M. Gomez Hidalgo, UCI Machine Learning Repository.
window.SPAM = { bias: -1.9657, words: `
7.47,1.48 00 admirer reveal
6.37,2.2 000
8.86,0.28 000pes 4few aid aig arise aroundn attitude attractive ava bam blessed btwn cage compass conected cuck dec dinero disasters erupt every1 everythin gnun goodtime hurricanes ifink inr intention jon keralacircle kr l8rs ld machines melnite ndship needle oli onam owned paces possessive prepaid refilled rowdy sentiment silly sink sirji spain surrounded sway tata teresa usmle visitors volcanoes way2sms
8.45,0.95 008704050406 08000407165 09061743806 150ppermesssubscription 153 1winaweek 88222 box326 cashto duchess getstop php skillgame star tscs
8.86,0.74 0089 07786200117 08081560665 08704439680 0870753331018 08715203028 09061104283 09061221061 09063442151 09064018838 09064019014 09066382422 09077818151 09090900040 09099726395 09701213186 100txt 1131 1win150ppmx3 23f 23g 28days 2price 2yr 300603 30s 3650 3aj 4882 50pm 50ppm 5226 7mp 84 85222 864233 99 9th aco akon asian axel bcm4284 box177 bulbs callfreefone calls1 cro1327 cumin d3wv digits disaster doggin dogs eh74rr entry41 etlp eurodisinc experiencehttp extreme eyed follows fund garden gbp1 go2 hava instant ls1 m221bp mad1 mad2 meetins morefrmmob musicnews nick nok notifications notxt ofã outbid passes plyr pã qjkgighjjgcbl santacalling scotsman seeds shinco shracomorsglsuplt sic simonwatson5120 smsrewards subs16 subsequent trav tsunami types unicef uâ videosound videosounds vouch4me wamma warranty winnersclub wither âªve
8.86,0.78 0121 07734396839 0789xxxxxxx 08002986030 0808 08714712379 08714712412 08715203652 08715203694 08718725756 09053750005 09061701444 09066362220 09090204448 09099726481 11pm 140ppm 145 18p 1winawk 2025050 310303 402 42810 447797706009 45 4742 50perweeksub 83110 83738 89105 advisors applausestore aã barry billing bob breaks careers chloe clubzed csc dena dialling hvae ibh incredible kickoff landmark ls278bb max6 minapn minded monthlysubscription n9dx nokia6600 o2fwd org passion renewed shortbreaks sparkling sppok tonexs trained tscs08714740323
8.86,0.79 01223585236 08450542832 08452810071 0871277810710p 08714712394 0871750 08717509990 09050000332 09050000460 09050001808 09058099801 09061701939 09066358361 09066364349 69988 77 7876150ppm 80160 84122 b4190604 box245c2150pm box434sk38wp150ppm18 clubmoby continued doit floppy gotbabes housewives hunks j89 knickers landlines m95 marketing mymoby nikiyu4 norcorp notified president professional proze ripped s89 snappy subscriptions svc tiger txt43 unsubscribed woods y87
8.86,0.72 01223585334 08701237397 0870141701216 08714342399 09041940223 09050280520 09061104276 09094100151 113 120p 1er 2c 2end 2exit 32 4utxt 50ea 50rcvd 69200 731 75max 7ws 8027 83338 89938 8ball activ8 backdoor bcm bookmark box61 bray cast chrgd coca cola devils dizzee dps eire fans fm footy fraction gbp5 gigolo golf gravel gsoh hack hotmix incorrect jersey la1 large lastest libertines lnly m60 mandy marley marvel mens mjzgroup neo69 nookii november oncall otbox phony pro racal rayman redeemable rt shagged spam spjanuary stadium stamped stereophonics strings strokes subscribe sullivan termsapply transferred ultimate w8in wicklow wings
8.86,0.03 0125698789 2hrs baaaaaaaabe blankets bothering brain bw cartons complacent comprehensive dang dehydrated destination doesnâ excited excused hahaha hme hugging ibuprofens initiate jewelry leo luton machi marandratha memory nigro noncomittal opposed orh panren paru pity popping props shelves sometext suggestions tomorro transfr wasnt
7.35,1.53 02
8.16,1.21 0207
8.86,0.77 02072069400 02085076972 07742676969 077xxx 07815296484 08700435505150p 08715203656 08715203685 08717507382 08718727868 08718730555 08718738002 08719180248 08719899230 09050000555 09050002311 09061743811 09066362206 09066364311 09066368327 09066368753 10th 15541 20m12aq 3000 32000 3lions 41782 42049 450 48922 4qf2 4xx26 50pmmorefrommobile2bremoved 526 62735 69876 74355 82050 83039 83370 9755 97n7qp accommodation accommodationvouchers b4280703 ba128nnfwfly150ppm babygoodbye bluetoothhdset bx champneys chaps claimcode closingdate04 cmon customersqueries dept dob dontcha doublemins doubletxt efreefone elvis expiry f4q foley gamb global golddigger hv9d legitimat ltdhelpdesk m39m51 mobypobox734ls27yf mustprovide netvision or2optout panasonic pdate_now phb1 posh presleys prizes prods pushbutton queries real1 replies resent resubmit sextextuk shag strt trial trivia unclaimed webeburnin xxuk yhl
8.45,1.0 02073162414 09050003091 88888 c52 explicit rcv secs valid12hrs voicemail
8.45,0.74 021 08452810073 09056242159 21870000 3680 674 80182 87575 ansr mailbox messaging purpose retrieve soiree tenants tyrone
6.91,1.73 03
6.99,1.66 04
8.86,0.5 0430 07781482378 07801543489 07808 07821230901 0796xxxxxx 07973788240 08081263000 08448350055 08702490080 08704439680ts 08707500020 08708800282 087123002209am 08712400603 0871277810810 087147123779am 08715203649 08715205273 08717111821 08717168528 08717890890ã 087187272008 08719181513 08719899217 09050001295 09057039994 09058091870 09058094455 09061701461 09061701851 09061743810 09064011000 09064017295 09065174042 09065989180 09066364589 09066368470 09071512432 09094646631 09094646899 09096102316 09099725823 09111032124 0quit 1000call 116 1172 118p 12hours 14tcr 150p16 150pw 169 1apple 1b6a5ecef91ff9 1cup 1lemon 1pm 1thing 1tulsi 24m 2814032 28thfeb 2channel 2kbsubject 2nhite 2p 2px 2years 300603t 30apr 32323 35p 37819 3xã 4217 430 44 440 4403ldnw1a7rw18 44345 45pm 4719 49 49557 4give 4msgs 4w 505060 515 523 5ish 5k 6031 62220cncl 6230 69101 69888nyt 69969 6times 6zf 7732584351 79 7am 7oz 8000930705 80155 81010 83332 85069 85233 8800 8883 8lb 945 98321561 ____ a21 abnormally abroad absolutly abuse accordin adp adrian adults affectionate agalla agidhane ahhh alaipayuthe alertfrom algarve allalo alle alto18 aluable amrca ams ana annoyin anonymous answr antelope anythiing appeal appear apples approve arab arguing arng artists ashes asjesus astrology asus asusual attention atural audiitions audrie australia authorise autocorrect avble avenge axis b4u b4utele bac baig bakra balls banter barbie bari barrel bash basketball basq batchlor batsman bbdeluxe bcaz bcm1896wc1n3xx bcmsfwc1n3xx beehoon beta beverage bfore bimbo biro bits blanket blimey blokes bmw board bold2 boobs boundaries bowa bpo brains brainy breaker breathing breezy bridgwater brilliantly brin brisk britney broadband brotherâ brown browse buddy buffy bundle burial bx526 callcost150ppmmobilesvary camp canname canã carryin cashbin categories cc100p census ceri certificate changing chapel chat80155 chatter cheered cherthala cheyyamo chick childporn chillaxin chinatown chinnu chiong chit chuckin clarify clark claypot clearer cliff clip clover cme cnn coaxing coccooning comb comingdown command compare compensation complementary compromised computers concentrating confirmd congratulation console contented contention convenience conversations convinced copied costumes cougar cr cr01327bt crckt creativity crossing cruisin cuppa dancce darkest darkness dbuk dd deals deepest definitly defo deltomorrow deluxe dent denying desk diapers diesel dime director disconnect diseases dismissial dizzamn dl dnot doctors dose dozens drama draws dreamz drivby drum drvgsto dryer dull dysentry eastenders echo ecstasy ed edrunk eerulli ego elaya elephant emc1 endless enemies engaged enjoyin enna entertaining enufcredeit eppolum ertini eshxxxxxxxxxxx ethnicity ettans everytime eviction evone evry1 exercise exp expert eã faber facilities fainting falling familiar feathery features ffectionate ffffuuuuuuu fieldof filthyguys finds fireplace fishhead fiting fixedline flame flavour flippin flirtparty flowers flung followin fond footbl forgive form formatting foward fps franyxxxxx freaked fredericksburg fridge fring fro frontierville funk gailxx gained garments gayle gbp4 gei general ger get4an18th gifts glo glorious gods gokila gon goodmate goods gprs gr8prizes graduated graphics gravy grazed greece grl grocers grumble gua gucci gumby habba haircut handing hanger hardest hates haul headset healthy hearin hearted hectic helens help08700621170150p heltini heroes hf8 hidden hire hitman hittng hlday hmv1 hogidhe hogli hogolo hont hooch hos hotmail housework html hudgi hugh hum hunting hypertension ias ibn ibored icon iff ignorant ihave ileave images impression independently ink inst install installation interflora interfued invaders ip isnã iyo jackpot jada jap jas jaya jeetey jelly jeri ji jo jp jsco jul julianaland justbeen k61 kalaachutaarama kalstiya kama kegger ken kfc kip kisi kl341 knees ko kodstini kodthini kuch kusruthi kvb l8 lacs lambda lambu lara laready latests laurie lavender lay lccltd leadership leaf leftovers leg lekdog lennon les level lighters lily lim limit limits lipo lips litres llc llspeak load lodging logon loo lookatme lubly m100 maaaan maangalyam madstini maggi magic malarky maneesha manege maps marsms masked matric matured maturity mc mcr meals meaningful meatballs mee meg mf mfl michael miiiiiiissssssssss millions milta minecraft misbehaved misfits misplaced mittelschmertz miwa mj ml mmmmmmm mmsto mofo mone monster motivate mouse mquiz msgrcvd18 multiply mush musta musthu mutai mw mys nahi namous nange nannys naseeb nat27081980 natalja necessity neglect nevering nevr nigh nightnight nordstrom nosy now1 noworriesloans ntimate oble oblivious oclock officer olympics opps oral ore orig outdoors outs oveable overa overdid overemphasise overheating owe owed owl owo paining pairs palm panalam paracetamol parachute parts passport pataistha path paths payasam payback pehle pendent perpetual pist planettalkinstant plate playin plural pmt pobox114 pobox12n146tf150p pooja porridge port portege pose positions possibility pract praps prasanth preponed prescripiton pressure prin princes printing prix priya prizeawaiting prizeswith problms prof profile profiles prone provider province psp psychic pt2 pthis publish punish punto pure purple px3748 qlynnbv raji rajini rawring rcd rct reache reacting realising reassurance rebel receipts receivea recorder reflex reformat refunded regretted rejected relaxing reliant relocate remembrs reminds repairs replys150 reppurcussions resend reslove responce reunion revealing rgent riddance rinu robinson robs rocking roomate ros rr rtf rto rubber rudi ruthful salmon salt sao sapna sathy satisfied scenery scraped scratches sdryb8i sections seekers seeking selfindependence senor senrd senses september serena server seventeen sexychat sez shadow shaping shared shb sheet shite shitin shldxxxx shortage shortcode shoul shove showed showered showrooms shu signin singapore sip sips skills skyving sleeps sliding slo smarter smeone smiley smsservices snd snoring snuggles sochte someday somone soonlots soooo source sources souveniers spark specs speedchat sphosting spiral spirit splashmobile splat sporadically spotty spouse squatting squeezed stage stalk stalking starshine starve stated steak steamboat sterling stewartsize sth stick stifled stil stink stone stopcost stopcs strain strongly struggling stu subscribers subscrition suffering suitemates sundayish surrender sutra swalpa swap swear sweatter swhrt syd t91 tablet tactful taka tddnewsletter technologies tensed ternal terrorist text82228 thanks2 thedailydraw thesmszone thirtyeight thnq thriller tips tiring tirunelvai tming tmorow toaday tobed tocall toking toll tones2u tonght toplay trackmarque trainners transcribing trauma treacle treasure treatin trek triple tron truble true18 trusting tulip tunji turned tuth txt82228 typical ugo um unconscious undrstnd unemployed unhappiness unrecognized urgently usa usher utter uttered vaguely valuing varaya vatian vco veggie velly velusamy verified vewy villa violet vipclub4u visa vu w1a wa14 waheeda walks waqt wasnã watches watchin watr wave webpage weighed whispers win150ppmx3age16 wkent wo woah woohoo wounds wright wrking wrongly wtlp x29 xoxo xxsp xxxxxx xxxxxxx yalrigu yam yelow yorge younger yourinclusive yourjob youâ yowifes ything zindgi zyada
7.94,1.18 05 costã moby optout
8.45,0.75 050703 0776xxxxxxx 08000938767 08708034412 09061213237 09063458130 09071512433 1250 177 2007 2stoptxt 4mths 80878 81618 callcost expressoffer m227xy mobilesdirect mobilesvary or2stoptxt oranges pole polyph removal smith subpoly upd8
8.45,1.15 0578
7.35,1.51 06
8.45,0.76 07 08712402050 08718738001 10ppm 123 326 40533 41685 acl03530150pm ag british hotels promo suzy sw73ss
8.86,0.89 07008009200 30th aom areyouunique fa
8.86,0.82 07046744435 08006344447 0870737910216yrs 08714714011 09058094454 09065394514 09065394973 151 82324 83435 annoncement fgkslpo fgkslpopw leading netun pause recieve shsex teletext videos
8.86,0.97 07090201529 08712402578 08712402779 08712402902 08712402972 88877 picsfree1
8.86,0.8 07090298926 07099833605 07732584351 08002988890 08712101358 08712103738 08717205546 08718726970 08718726971 08718726978 09058091854 09058094507 09058094583 09058098002 09061790125 09064019788 09065069120 09065069154 09095350301 1013 2006 3750 391784 400mins 6wu 820554ad0a1705572711 9280114 9307622 agent becausethey box385 box42wr29c chg chgs cst ecstacy erotic fifa goodies ig11 j5q k718 kit m6 mat mobsi oja pobox1 r836 regalportfolio ringtoneã rodger rp176781 strip textand trueã ukp w14rg xafter
8.45,0.9 07123456789 54 adam ads fastest growing liverpool mobno name1 name2 posts processed smsco txtno
8.86,0.81 0721072 087104711148 0871277810910p 08718727870150ppm 09061790126 09066660100 100p 195 2309 6669 85555 buddys outgoing phone750 presence restrictions romcapspam secured tarot unsecured
8.86,0.76 07753741225 07808247860 07808726822 087018728737 08715203677 08719181259 08719839835 08719899229 09061749602 09063440451 09066649731from 1225 14thmarch 1million 1yf 2667 28th 2stoptx 38 3xx 40411 42478 449071512431 450pw 50award 528 7zs 80 89123 9758 9996 ab alerts availa band bbc box334 box403 bridal charts cnupdates com1win150ppmx3age16subscription deck fones forã gage gsex help08714742804 horniest hp20 idew jorge kath keyword lf56 lingerie manchester matched matthew mcfly mgs newsletter nr31 okmail optin orno ou persolvo petticoatdreams pobox202 ppm150 ppt150x3 sang sara simpsons stop2stop summers tbs toppoly tune uptown vat w1t1jy wc1n weddingfriend wild
8.86,0.94 078 910
8.86,0.73 078498 08448714184 0870241182716 08719180219 09061744553 125 150ppmsg 1da 1st4terms 220cm2 2nights 2wt 30pp 3mobile 5free 68866 69866 8077 83021 87070 89080 9061100010 age23 aries bailiff blonde boltblue box1146 box139 chatlines club4 club4mobiles dirtiest flyng free2day freeentry g2 george gotto help08718728876 inclu increments jamz l8er la32wu landlineonly lapdancer lord mila mk45 mobcudb mtalk poly3 polyh rings servs sexiest smartcall soundtrack stdtxtrate stoptxtstopã subscriptn3gbp telediscount tkls tonights toxic txt250 txtx uve vpod web2mobile wildest wire3 xt
8.86,0.75 07880867867 07946746291 08700469649 087016248 08704050406 0871212025016 08712466669 08715500022 0906346330 09099726429 09099726553 1956669 2ez 4041 47 4goten 4jx 69855 69911 6days 75 7548 7634 7684 80122300p 83049 8714714 9153 amanda animation arrow badass bangb bangbabes box420 busty carlie chances clubsaisai cnl csh11 customercare daytime dorothy fink hmmross homeowners hoody hottest janinexx jocks kiefer lkpobox177hp51fl lyricalladie m8 minmobsmore monoc monos msgrcvd natalie natalie2k9 panther po19 polyc previously promised promotion quizclub ree regard renewing rg21 roses rpl rwm scallies scammers sexual sf skins snap speciale stopbcm stream subject sugababes theirs tsandcs twinks txtstar unbreakable unkempt untamed upgrading upgrdcentre virgins wan2 westlife xclusive zebra zouk
8.16,0.94 07xxxxxxxxx 0871 08715705022 abta box95qu
8.45,0.8 08 08000776320 08002888812 27 call09050000327
7.25,1.67 0800 custcare
6.99,1.74 08000839402
6.72,1.93 08000930705
7.94,0.9 08001950382
8.16,0.95 08002986906 downloads
8.86,0.86 0825 offering
8.86,0.93 083 08714712388 6089 bahamas dining donate lucy xxxmobilemovieclub
8.45,0.91 0844 3100 69696 84199 861 box39822 celeb m263uz pocketbabe prepayment w111wx yer
8.16,0.73 0845 2morow paris
8.86,0.71 08452810075over18 08701752560 08709501522 100percent 139 200p 2wu 450p 5wq 9yt accessible chik classic e14 filth genuine la3 saristar stop2 str8 w4
7.6,1.33 0870
8.45,0.99 08700621170150p 08718726270 09064012160 24hrs gent update_now
8.86,0.84 08701213186 09058097189 09071517866 09111030116 0a 150ppmpobox10183bhamb64xe barkleys coincidence companies conacted gnarls parties pobox12n146tf15 responsible suppliers
8.16,0.84 08701417012 alfie m8s nokias
8.45,0.89 08701417012150p 08712317606 2rcv 87121 hlp msg150p sports
8.16,0.89 08702840625 3qxj9 9ae eng hubby
8.45,1.04 08706091795 82242 datebox1282essexcm61xn helpline improved secretly
7.94,1.25 08707509020 1x150p 28 83600
8.86,0.85 08707808226 09050005321 09058094594 09058094599 09064015307 1stchoice 3pound banneduk cops dartboard doubles kiosk someonone stolen toilet trebles
8.45,0.71 08709222922 121 2005 31p 69669 8p addamsfa dracula exorcist ghost munsters peak satisfy twilight
7.6,1.29 08712300220
8.86,1.08 08712400200 08718738034
8.45,1.02 08712400602450p 61610 g696ga tones2you
8.86,0.88 08712404000 08717895698 08718711108 09058097218 09064017305 448712404000 88800 89034 mobstorequiz10ppm pobox75ldns7
7.94,1.2 08712405020 fantasy sk38xh
8.45,0.97 08712405022 13 1450 80608 ctxt euro mnths movietrivia mtmsg nokia6650
7.35,1.42 08712460324
8.45,0.94 08717898035 09066362231 2stop 45239 lionm lionp lions lux tkts tooth u4
7.47,1.32 08718720201 std tenerife
8.86,0.87 08718723815 09050000878 09050000928 7cfca1a blind henry lucozade rally wrc
8.16,0.96 087187262701 50gbp 89545 box97n7qp mtmsg18
8.16,0.93 08718727870 09066612661 3gbp 88600 cornwall cust upgrade
8.45,0.96 08718730666 09061209465 12mths 87021 872 89693 canary cdgt explosive gaytextbuddy granite matrix3 nasdaq phoenix potter readers starwars3 suprman textbuddy tnc
8.86,1.01 08719181503
8.16,1.11 09 newest textcomp
8.86,0.92 09050000301 449050000301 762 89070 946 goldviking horo wining
8.16,1.07 09050090044 29 max10mins mono pobox334 stockport toclaim
8.45,0.5 09058094565 09061702893 1500 advise babies bck blessings cappuccino chase confused convincing dhoni earn faith favour fills flies govt gram happend instituitions iq kg lyk maintain minmoremobsemspobox45po139wa mix opinions panic papers pen public recent resume ruin shining shock signing stretch ths vday wisdom worlds
8.86,0.83 09058094597 09058095107 09058095201 09066361921 447801259231 bubbletext folks maniac s3xy slower tattoos teenager tgxxrz topped
8.45,1.01 09061221066 3ss fromm hmv rstm sw7
8.45,0.81 09061743386 09066358152 80086 prompts txttowin
8.45,1.03 09061790121 09065171142 claims premium stopsms
8.86,0.9 09064012103 8552 banned blu
8.45,0.98 09065989182 125gift 2find 3hrs 83222 86888 refused subscribe6gbp txtstop x49
8.45,0.93 09066350750 09066380611 bears chosen customers loyal
5.91,0.6 10
6.0,1.99 100
6.0,2.5 1000 tone
7.94,0.5 1000s profit upto
8.45,0.32 1030 format
7.6,1.45 10am
8.45,0.73 10k 4info 84025 asp gender gold logos mth txtin
6.46,2.14 10p
6.78,0.35 11
8.86,0.13 1120 1205 30pm 330 adewale adi amla andres applyed arul asshole athome babyjontet based blacko bridge canâ cards conducts converter cried documents drunkard dump eckankar egbon el elaborate entey fakeye fassyole fatty fowler gate glands grams grandma guai hassling haughaighgtujhyguj heap heat hhahhaahahah hole hopeing host idps jide kittum lager lanre leonardo linux londn lowes maintaining mango mi missunderstding monkey muah mwahs nattil nig nimbomsons nino optimistic parade parent perform philosophical priority related rightio rough sd sickness sisters slp sonetimes splash squishy stapati stereo submitted sweater swollen systems tears tiime ummma unconvinced upping visiting vth wasnâ weightloss willpower wishin yeesh youphone youwanna yummmm
8.16,0.9 114 14 3uz germany m26 pence tcr
7.47,1.21 11mths
7.07,0.36 12
8.86,0.15 128 130 255 2bold aging atleast betta billy bull cable chief complaining differ dusk educational elections erode figuring floating footie gimmi goss grateful grumpy happier headâ honesty imat iriver justify karnan kolathupalayam lap losers lucyxx lying mirror missionary mums neville nooooooo outage pert phil poking poyyarikatur predicte products puzzles raiden reminded rugby shakespeare shouldnâ soz spys symptoms tip uhhhhrmm unjalur unmits victoria weren wewa
6.72,1.94 12hrs
7.76,1.24 1327 300 5wb cr9 croydon digital records sonyericsson txtauction
8.86,0.18 140 180 40mph 47per 63miles academic accounts afternon ahhhh appointments argentina assessment barolla beggar belong bettr bleak bong brainless brolly bsnl cakes century chad checkboxes christians complain creative ctagg ctargg cttargg ctter cttergg cutie cutter dancin dearer degrees der doke doll dramatic ericson finding florida foregate franxx fridays frwd go2sri goin2bed grr gymnastics gyno handsome heal helping hesitate hills humanities ilol inever interviews jd judgemental labor laden lanka laying leads learned lightly luks madoke memorable mention mentionned mint modl motivating muhommad nighters notebook nottingham nutter offc olowoyey only1more parkin patients penny persevered personally pharmacy posible qbank raised readiness rhode sacked sane sariyag satsgettin served shakara shifad shrub simulate slices somewhat specialisation srs starving stones sumfing syria tihs tke treats turkeys unlike uworld vehicle versus vijaykanth wavering weakness weã worc wrecked wuldnt yuo
8.86,0.2 1405 1680 1843 2morrowxxxx 3230 5years a30 afford algorithms amigos amore anythingtomorrow aretaking armenia attributed babysitting bandages bani bars bear beth bunkers burn burnt buyer cantdo carolina chachi charlie checkup chuck clash courage coveragd crushes das debating defeat depression determine divert edition ee entire essay establish everyboy everyones factory feng fondly foned fwiw goigng goodevening grave gre greatest heron hmmmm honestly horse iknow jenne jez jurong kanagu katexxx laughs least5times lindsay locks mailed max motor mylife myparents negative north nose outfor passable perfume peril phd phonebook pl pocay positive promptly quitting recharged replacing reservations risks rupaul safely shitstorm skateboarding smear somewhr spontaneously spreadsheet studentfinancial swann tai texas textbook thrown tiz todo varma vasai wadebridge wellda whilltake winds wocay workand wudn xxxxxxxx yeovil
8.86,1.19 146tf150p
8.16,-0.27 15 6pm alcohol callin display medicine supervisor xuhui
6.78,1.84 150 identifier
5.38,2.8 150p
7.94,1.21 150pm 24 revealed selection
6.15,2.37 150ppm
8.86,0.04 15pm alian anjola ashwini atten avalarr avo baller brdget casing ccna ceiling cheating coimbatore cumming doesdiscount dsn duo entertain favorite ffffffffff grab hdd hmph hollalater ikno incomm intrepid jones keypad lifebook listed lodge lolnice mathematics mornin mountains offline predict qet reassuring rencontre reverse scenario shangela shelf shitinnit slippery spiritual steyn sunlight synced tallahassee tantrum thanku ubi uncomfortable univ wicket windy wisheds yah
5.84,2.23 16
8.86,0.95 165 4fil connected gmw
5.77,2.67 18
8.16,0.92 18yrs randomly vip
8.45,-0.26 1hr applebees contents hon ship
8.86,0.21 1im 4got 95 aa abusers acknowledgement afghanistan africa animal approaches arrival arty astoundingly aunties avin barred beauties beneath breeze brighten canceled chinky coach collages collapsed comment cough crowd crying culdnt dabbles danger decades decking deposit derp dieting dippeditinadew disastrous dock dungerees duvet edison expects flute fooled forgt freaking freek french fresh friendships gandhipuram gifted goverment hairdressers handsomes hasbro haunt havn helps honest hoops hopes humans hundreds hype icky imprtant intrude iraq ironing itwhichturnedinto jump lands lifted limping logged loses lovingly macha mindset moseley myspace nauseous newquay newscaster ninish nitro nitz oath ooh pai pale pax peeps pile ploughing predictive promoting punch rightly rolled section seh signal smells sozi sq825 stable stagwood stands studio suggestion tactless talkbut talkin tmw tomeandsaid tomorw traveling tryin twat twittering unusual urgh victors viva wannatell warwick weds weiyi wenwecan wheel winterstone wishlist wtc
8.86,0.25 1mega 3days 3optical 5digital 6missed aboutas accomodations adds applying asthere behalf brandy breakin bribe bullshit buttheres caps careabout cave choices deserve dhina dhorte dileep disk dooms embarassing emerging exposes favor fiend firefox frndz gin gonnamissu gudni8 guessed hesitant impede intend itried2tell iwas khelate kintu knee kudi lage lengths loneliness lul marine mentioned merememberin misscall misundrstud muchand nipost nurses obese offered ofsi ogunrinde opponenter oyea pixels pulls rebtel rum scotch secondary shampain shes shijas sophas spelled stressed stressfull stunning tessy toss ubandu ups urmom usps vaazhthukkal venugopal weaknesses wicked wiskey yarasu yaxx
6.25,0.91 1st
8.86,0.33 1stone 4wrd aeronautics aeroplane astne ayn bilo calld colleg completes edhae education espe events evrey exmpel fishrman functions gving halla hurried innu irritated jsut konw lautech mitsake mundhe necesity ovr professors raed rael sack sagamu shola sitll splleing strtd takecare throwin vargu vital waht wihtuot witout wrnog wth wthout yalru zealand
7.07,0.34 20
6.99,1.77 200
6.42,2.12 2000
6.91,1.79 2003 mobileupd8
7.47,1.43 2004
7.47,1.47 20p
7.76,0.89 21
8.45,0.41 21st 6months evenings ganesh held mystery
8.45,0.6 22
8.45,0.72 220 7250 cm2
8.86,0.23 24th 2b act adjustable allo allows attach bawling beatings becaus braved built bâ casting challenging chastity colourful complexities cooperative cysts delicious developed device disturbance dlf earning failing failure fired flow flurries formal forth freely frndshp guesses harlem hides hunt hustle imposed inconvenience inmind involve japanese league lonlines lotz luvd manky memories mus n8 nhs openin outrageous ovarian poem postal prabu praveesh premarica prescribed problematic proverb qing recreation recycling scouse screen secrets shrink skinny smoothly squeeeeeze stability strips stuffed taught taxes terminated terry thet tranquility travelling triumphed tue verifying vibrant walsall watever writhing zhong zoom
7.6,0.1 25
6.66,1.92 250 private
8.86,0.7 250k 61200 78 88088 aberdeen active bergkamp breathe1 crazyin finest gamestar icmb3cktz8r7 img itcould kingdom macedonia margin mobs packs pobox365o4w45wq poboxox36504w45wq rodds1 scoring sleepingwith united yards ymca â¼1
7.47,1.34 25p
7.94,0.63 26
8.45,0.2 26th answered color continue cousin kent location mac monkeys necklace plane poop propose purity ques sacrifice setting suits thesis vale weigh wn
7.25,0.29 2day
8.86,0.24 2getha 4thnov affections affidavit aletter anal appendix aust awkward bakrid bao bettersn biatch bk boatin boggy boyf breather butting celebrated closeby courtroom cricket ctla cudnt dabooks docks donyt edward engagement ente feellikw fixd frank fuckinnice fulfil golden goodfriend gotmarried granted heã hiphop hppnss inspection interviw ishtamayoo js justfound juswoke kane korean latelyxxx lays lovejen macs njan noiã nursery occasion onbus ourbacks overdose oyster paranoid passwords paypal pockets possessiveness poured probthat protect raglan referin reflection reserves resolution rumbling rv rvx sashimi sensitive showers shud sib smsing sorrow spinout split stubborn sucker suckers sudn sugardad thatmum traditions twiggs uawake urfeeling values vilikkam voila vs young
8.45,-0.06 2geva anot canada crap desparate develop dot field inch jolly managed massive mouth pattern pouts scold stomps suppose sweetie tahan worst
8.16,0.08 2go citizen gona various vry wnt
8.86,0.38 2gthr aproach cruel decent dt evrydy gv happily joker lived lttrs lv propsd speeding terror threw thy truck
6.99,1.64 2lands suite342
8.45,-0.33 2marrow abj andros hsbc kicks spoiled
8.16,0.17 2moro lido listening
8.45,0.77 2morro 600 discreet randy select smashed verify visionsms web
8.16,-0.11 2morrow cramps dai dress floor fran option prolly
8.86,0.07 2mro 6ish andre badrith bbq bffs bookshelf brum burden carly clas crammed designation developer doinat dual dub dudes endowed enketa evo finishd flew flood frequently harder irritation je kickboxing ktv leanne maraikara narcotics nbme pathaya pleassssssseeeeee posting prediction raping relieved risk rounds route rushing semiobscure sportsx srsly stressful swashbuckling tunde urn virgil wallet watched westonzoyland yi
7.76,-0.38 2mrw hopefully shouldn sighs
6.25,0.89 2nd
7.15,-0.13 2nite
7.76,1.22 2optout
8.16,0.47 2u booking lounge
8.86,0.09 2u2 4the acting aldrine amk amrita anderson ayo bellearlier bhayandar callon cheek chk cliffs copies corect coulda dangerous dict didntgive dogwood edwards embarrassed gauge greatness half8th hangin hoo jacuzzi jeremiah jontin kavalan knocking loosing mapquest mary mathews matters melle mising mushy nearby offcampus onluy openings ouch pants peripherals piggy pookie prominent quiteamuzing raviyog ridden rtm scool shaking shindig shorts situations slaaaaave slurp smell speling summon sunoco tait thinkthis tobacco travelled upcharge vibrate woo
8.45,0.17 2waxsto capital cn dan huge mails mb noun planet staring toshiba
8.45,0.26 2wks aburo application contacts countin envelope europe given itã kz nimya shipping skyped ultimatum
8.86,0.11 2yrs aids ak alibi ammo bot brison carlin cheetos citylink computational corporation crab crashing dialogue dimension disappeared dismay dramastorm err esaplanade evaluation flatter footprints fourth girlie happenin heavily jaklin jog kaitlyn keen lacking lingo mallika meat notes nã ors panties particular patent phasing pints prashanthettan punj radiator randomlly reltnship restock restrict scrumptious settling sherawat sitter stool supreme swell tats te thinl tightly toughest ummifying uses watts wikipedia worms
6.84,-0.46 30
8.45,0.69 300p
7.47,1.54 3030
8.45,0.23 30ish ba bone carefully commercial cruise desperate force fucked gpu gravity habit jen kid miserable rub treated
8.16,0.76 31 luxury
8.45,0.27 33 lou survey xam
7.25,1.76 350
7.76,1.12 3510i 87077
7.94,1.01 36504
8.45,0.78 373 6hl beg polo w1j zoe
8.86,0.32 382 5wkg 61 66 67441233 6ph avoids becz belongs bus8 concern cres emotion ere fated fuelled grief irene othrwise prayrs prior shoranur suffer undrstndng
7.94,-0.26 3d considering meaning mite spk
7.76,0.65 3g
8.16,1.06 3lp halloween
8.86,0.02 3miles accomodate ajith apeshit balloon bognor canteen cheque decorating dine dled eachother enjoying faggot gloucesterroad grasp icic infact jetton limited missions nigpun noisy ofcourse overtime pshew resubbing retired ryder sayy shade sleepwell snatch sometme southern spice splendid supplies surly thnx tix tmorrow tops twins uup virtual youdoing
8.16,1.05 3mins uks wc1n3xx
8.45,0.31 3rd expired goal wrote
8.86,0.27 3wks 4years accent acid affection bcums bevies buzzzz byã camry choosing comfey couch countinlots dental doug downon evil fancied freshers gr8fun gray guidance guitar haventcn hcl hu impress inperialmusic insects itxt iwana johnã kettoda landing leafcutter likeyour listening2the listn loooooool manda mecause mileage minnaminunginte molested navigate needy nething nmde nurungu okden okies olayiwola othrs ovulate plumbing realizes remixed require requires samantha shake skint soundã spoon suman telephonic tex theacusations thew toyota uin units updat vettam vibrator visitor wahleykkum watchng watevr waz werebored western wotu
8.45,0.82 40
7.76,1.45 400
8.86,0.12 400thousad 60 absolutely aquarius arnt arranging assistance assumed ay backwards ball battle brief buttons cedar charming chop concerned configure conserve corvettes court cps dip dogbreath dolls domain dontmatter downstem drastic drizzling entirely extract flea forgiveness geoenvironmental gotany grooved groovy groovying imin implications inpersonation internal involved jackson jungle kochi lark logging meive mis multis nusstu october oga outages outl8r pansy patrick piah pisces powerful printer providing qi rcb receiptsâ recognises secure sory soryda sounding specify spin springs stash suddenly swayze tarpon tau the4th urgoin vitamin weapon wesleys whatâ witin xxxxxxxxxxxxxx ystrday yupz
7.6,1.31 40gb
8.86,0.0 420 goggles inconvenient jot lololo rip uterus waaaat woot
7.94,1.3 434
8.45,-0.01 48 700 amused argue cartoon clever complaint constant desires didnã discussed dough dressed fab forum freedom guessing hugs individual kay lower mess painting pap petey snogs trains yellow
8.45,0.02 4a bird calculation cares celebration clearing craziest depressed effects excuses installing jokes msn northampton parking prepared recognise remembr rocks sac violated wld
8.45,-0.07 4d 65 aka attached aunts cleared decisions ding eta forums gently island joanna necessary potato program thread turning waheed windows
8.45,-0.08 4eva adventure arent aww burning causing covers disturbing divorce doubt event lag lion loxahatchee mistakes moving ned paragon sales slightly slip tortilla up4 whenevr wkg
8.45,0.06 4get chest dancing fret havenã jobs quiet reminding restaurant solve spring student theres tok
8.16,1.13 4t 81151 89555 provided textoperator
8.16,-0.05 4th banks shirts
8.45,0.87 4txt
7.35,0.11 4u
8.86,0.26 4ward abel accounting agency air1 alaikkum aphexã arguments boughtã braindanceã cereals cloud como couldnã crucial delayed disclose dreading duffer edukkukayee evr fed frauds gari gopalettan hall hellogorgeous hesitation hilarious himso hopeu housing icicibank intha ipaditan jaz lancaster listened2the nails neway nitw nver ofstuff ollu participate particularly payee plaid ponnungale raksha renting sinco slowing texd thou torrents vague varunnathu weekdays
5.68,1.93 50
5.94,2.35 500
6.61,1.92 5000
7.47,1.5 50p
8.16,1.1 50perwksub members tscs087147403231winawk
8.86,0.19 50s achan agents ali alot amma analysis announced appy apt asssssholeeee asthma attack begins belt bennys blastin blog breakfast bunch cashed chex chile clocks clue contains cribbs cya darker data dawns db dedicate dedicated desparately destiny drops elliot emily engalnd exorcism experiment faded fifth finalise fizz flying frankie gays glory hadn hamper hannaford hat helpful hero hypotheticalhuagauahahuagahyuhagga ijust imposter invitation jack jam jumpers kissing lamp liking liquor locaxx loko lotto lyf lyfu mandara meow mia mtnl muchxxlove mumbai musical occur ocean olave onwords parantella pc1323 permissions phews phyhcmk pleasant portal prayers pretend progress pubs quizzes rajnikant ralphs realised refreshed sandiago satanic sc seing semi sg shanghai sittin smiled snowboarding specialise stairs statements styling subletting surname swan talked theyre token tram trishul ujhhhhhhh vic view wad wahay walkabout wating weasels weddin wheat woozles worrying yoyyooo âªm âªt
7.76,-0.59 530 ho ym
8.16,1.32 542
8.86,-0.02 545 aptitude attending attracts blur epi forwarding ga guessin hen kotees lasting lit melody multimedia objection pounded prestige rhythm swimsuit teams thinked wall
8.45,-0.11 5min base cherish diamonds filling killing lo lush nic oil pool prescription replacement snake snowman stays trade transport tues vomiting weirdest
8.86,0.14 5mls 650 730 850 abeg adding african andrews answerin apes barcelona bitching bollox browser burgundy captaining cer chords cupboard cyclists ditto dodgey durham easiest equally explicitly feed giggle jjc massages nationwide newport nora nudist nvq okors outreach person2die pesky possibly prometazine pump reserved roles saeed savings scrappy snickering soc soil spiffing sponsors spot sunroof surf syrup t4get2text tendencies thanx4 themed tim tol tp uneventful westshore withdraw wknd workage yuou zeros
8.16,0.86 5p titles
8.45,-0.09 5pm agree cld coping effect frying inshah juan meets piss racing realise repair shore teacher teaching youre
8.86,0.3 5th 6th 7th alwa fal fals fold heaven luvs madodu nammanna nav personality pours pretsorginta pretsovru ritten strict wnevr wonders yen
7.76,1.2 5we ip4
7.94,0.94 60p december
7.76,1.16 62468 ec2a eerie inviting
8.45,0.16 630 blame classes concentrate invest missin pandy reasonable ruining tooo
8.86,-0.19 645 attended beerage buzy christmassy continent coughing dependents ew grinder pocked requirements scratching significance
8.86,0.96 69698 stories
8.45,0.92 69888 82468 frog saucy supply
8.16,-0.4 6hrs aah bless buff kadeem sorting
8.86,0.69 71 83118 colin farrell highest maximum mre swat
8.16,1.14 7250i 80082 euro2004 postcode sipix w1jhl
6.61,2.0 750
8.16,1.09 786 84128 8wp com1win150ppmx3age16 minmobsmorelkpobox177hp51fl sk3 tcs unredeemed
8.45,-0.23 7ish charles cheat completed forms gibbs heading literally odi penis rewarding successful
7.47,1.33 7pm bluetooth ntt
6.51,2.05 800
7.76,1.08 80062
6.84,1.86 8007
7.94,1.39 80488
8.16,0.97 81303 billed deliveredtomorrow nat tlp
7.76,1.07 82277 xchat
7.76,1.25 83355
8.45,0.68 83383 bids
8.86,1.04 84484
8.45,1.2 85 textpod
7.94,1.19 85023 costa sol
7.76,1.23 86021 tariffs vodafone
6.84,1.54 86688
7.15,1.66 87066
8.16,0.98 87131 k52
7.94,1.14 87239
7.94,1.24 88039 skilgme
8.45,1.37 88066
8.45,-0.22 8am apart bros bruv church curious impatient manage tank
8.45,0.39 8pm eye sticky telephone
7.47,-0.96 8th
7.25,0.3 900
8.45,0.05 930 9t airtel amt billion clothes dem epsilon expression fake hearts kothi lov mei melt pimples pride print promises tech thot upstairs wifi wipro
8.45,0.48 9am benefits downloaded nos
8.16,-0.28 9ja arrested drunk ikea outstanding shorter stops thanksgiving
8.16,0.01 9pm lie
8.86,-0.03 _thanks administrator anand basket bathroom bike buyers cl coco harri permission poo resizing rimac sathya syllabus thankyou theoretically
8.86,0.43 aaniye athletic chef companion courageous dependable determined exterminator healer listener organizer pest psychiatrist psychologist pudunga stylist sympathetic venaam
8.86,-0.13 aaooooright borderline performed sos uniform
8.45,-0.12 aathi beauty bread flip hor innocent mag makin reaction remains shoppin superior vivek
8.86,0.06 abbey addicted adsense anyones appropriate approved arr associate belligerent bowls breaking burrito capacity careless champ chic completing craving cstore declare deficient dentists deny downs elama errors eruku fedex fffff firsg fletcher fne gam glasgow grinule gurl invention iron kanji kitty loosu mudyadhu naal needa nike non ofice oscar payments postponed rajas rats rdy rumour sday shant shaved sindu smaller someplace sorts steal stocked sts studies tamilnadu themes thout timin unni wer
8.86,0.22 abdomen absence accidant actin albi antibiotic apologetic aslamalaikkum badly beeen blanked brb brothers casualty checkmate chess cocksuckers consistently cooped coupla dads dao daywith diamond digi dino ears employer evaporated eventually exchanged fails fallen famous forced fried gail ghodbandar gong greeting grownup gudnyt gut gynae headstart hits huiming includes ipads irritates janx jerry jod joys kaypoh keris kill l8tr lifeis links looovvve maat mahfuuz mandan merely mufti muht nicky nosh novelty olol oooooh ortxt persian phrase plum poorly practicum presents punishment relationship rummer shah shahjahan shanil shiny slovely smacks smidgin somewheresomeone spares spoilt spun stealing stuff42moro stuffing temper thkin throws tohar tolerance tookplace tosend unconditionally uncut warming waves wherevr worthless wrenching wrld yaxxx
7.94,-0.41 abi def donã exactly
8.45,-0.1 ability aunt beloved broken chocolate everyday howard jogging nitros onion sachin sells slots steam stores sux uncles valuable woken
7.07,-0.72 abiola
6.25,-1.5 able
8.86,0.16 abstract accumulation achieve adress afew ahold alternative ammae arestaurant asa avenue babysit barmed barring beendropping begun bian blogging blogspot byatch calculated cardin causes characters chickened cloth commit cusoon deepak deeraj differences dom dosomething drpd dying emergency exhibition fixes glass gota gran grandmas happiest helloooo honi howdy hp hungover ibm immed impressively influx invoices jade jb kills korli lists liver lool lunsford magazine magicalsongs manual marking massage minus monkeespeople monkeyaround motive mumhas mutations nachos natwest nelson occurs onlyfound paragraphs parish paul pei performance permanent pierre pokkiri pos predicting quarter rajitha ranju recorded registration reset residency sensible seperated shell shun simpler sooo spelling squid steering sudden suffers sunscreen supose surgical surya taxt that2worzels theplace thesedays tie tor troubleshooting tui ud ultimately ummmmmaah unconsciously uncountable underdtand unfolds unhappy unintentionally uv want2come welcomes wenever werethe whassup wildlife wizzle woodland woould youi zaher zogtorius
6.33,-1.45 abt
7.15,1.62 ac
7.76,-0.42 acc belly
8.86,0.01 accenture anyplaces arrived bleh bookedthe breadstick browsin celebrations coat coherently compulsory concentration consensus consent converted dammit dhanush disconnected entrepreneurs gobi grown hut ignoring infections lakhs lyrics mumtaz netflix noise offense peoples puppy riley scarcasim selflessness slacking subtoitles useless voted wahala
7.94,-0.37 accept bet marriage needed raise
7.47,0.88 access
8.16,0.5 accident upload
7.94,-0.06 accidentally including
8.16,0.09 accordingly purchase
6.05,0.3 account
7.94,-0.04 ache dirty selling spoke wkend
8.86,0.1 acnt admission ambitious anjie anna apnt aspects baaaaabe batt beers bhaskar blowing broth buen cab carpark checkin cheesy cozy defer degree dehydration dice diddy disappointment doesnã eightish elaborating environment ext falconerf fats fires firmware fluids formally fortune frosty gauti gaze geting haiyoh harish idc infra jaykwon luckily mack messed million misss nagar neighbor nz pan pases peach perspective playng prasad prevent puts que ramen religiously rob safety salad sef sehwag skirt smash smokin somerset starring steps stoners stripes tasts terrific thasa theater thuglyfe tiempo timi toothpaste tootsie transfred truro weaseling webadres wetherspoons wi wlcome workout youuuuu zac
8.45,-0.2 acted ela jacket jia sar talent trips uh window yck
7.94,1.08 action bx420 linerental msgrcvdhg
7.76,1.05 activate callsã
8.45,-0.13 activities bar drms furniture heads lately messaged moves oreo otside prabha printed salon silence truffles
8.45,-0.03 actor belovd breathe caroline darlings drove edu headin ing magical mmmmmm named nus occupy sentence sooooo thgt unnecessarily
8.45,0.09 actual admit annie christ count department drinking dumb indians jeans nb nydc parco responsibility salam swoop
6.08,-1.52 actually
7.76,-0.45 ad discuss salary
7.35,-0.84 add wednesday
7.76,0.31 added
8.16,-0.14 addie chicken exhausted gap gary relation runs shesil understanding vijay
6.46,-0.9 address
8.45,-0.05 admin appreciated batch combine demand engin ey faggy goodnoon selfish
8.16,-0.04 adore becoz remembered upset
8.45,0.01 adoring blessing cali clearly cook delete exeter hospitals keeps ny reg schools sh some1 sum threats tirunelvali warning
7.94,1.04 adult inclusive pobox84
7.76,-0.36 advance respect scared vote wear
8.86,-0.09 adventuring ello escalator investigate lifting lined lobby repent responsibilities skye wherre
7.76,-0.51 advice pictures pissed
8.86,0.08 advising antha apologize apology auntie beach bsn chapter chez classmates computerless corrct correctly cosign dane dats dengra dogg emigrated expected fudge gek1510 hearing hillsborough hopeful huai hussey inner jules kaila kalainar lunchtime manageable maths mesages mike motherfucker needing noooooooo nri oreos organise papa perf placed plumbers pocy rahul returning shattered shijutta soladha sonathaya tagged talents tescos thenampet tigress wheellock wrench wrks youã
8.45,-0.14 affair avoiding befor changes despite kidding lock officially ps river sarcastic shoes sian slice teaches tiwary toot wrk
8.16,-0.02 affairs behave bein essential favourite
7.94,0.02 afraid bday meetin nyc ppl research
6.55,-1.4 aft
6.29,-1.46 afternoon
8.86,0.41 afternoons approaching childrens dasara festival fools independence mornings rememberi republic sankranti shivratri teachers ugadi
7.76,-0.5 aftr report smiles
6.99,0.73 age balance
7.35,1.6 age16
7.76,-0.21 ages respond
6.91,-1.16 ago hmmm
5.97,-1.96 ah
7.35,-0.69 aha
7.6,-0.43 ahead
7.6,-0.42 ahmad hrs website
6.02,-1.98 aight
7.94,-0.56 ain aiyar
7.94,-0.55 aint centre
7.6,-0.56 air cover turns
7.76,0.18 airport
7.94,-0.03 aiya experience
7.6,-0.67 aiyah teach
7.6,-0.59 aiyo l8r
7.35,-0.83 al frens paper poor write
8.16,-0.22 album argh building collecting freezing management natural welp
7.94,1.16 alert
7.35,-0.97 alex lemme
8.86,0.05 algebra arithmetic bomb caveboy coin colany conveying crashed cuddled cultures deduct dessert dined disagreeable dust efficient emailed envy evey fetching forfeit funs fuuuuck gosh grandfather hep hui identification immunisation impressed isaiah linear logoff mentor murali occupied onum ooooooh os packing percent percentages photoshop refund retard saibaba spose submitting tellmiss temales throwing tlk torture waliking wined yavnt yifeng yoville
8.16,-0.1 alive interesting ptbo rays wa
7.76,-0.44 allah hop joy marry opportunity
8.86,0.17 allday ambrith angels arabian archive asda asia awww bhaji blown brats brownies canlove cheery contribute convince costume counts craigslist cricketer deer dha embassy everyso evry exposed farting friendsare fumbling gep gower greatly guild houseful howda lecturer length li madurai marrge mathe meaningless method mina morrow mountain nanny nearer nickey nobbing obedient okday opened oxygen panicks pears platt ps3 pulling ratio reapply repeating resolved resort resuming ringing roller salesman samachara slob smoked snowball sorta spacebucks spaces spageddies sprint srt steed sterm supports thekingshead timings treadmill warned washob weirdy whereare witot
8.45,0.47 allow prem wks
8.45,-0.28 allowed audrey avoid east oooh pack phoned purse sweets talks
6.33,-1.79 alright
7.47,-0.79 alrite players
8.86,-0.06 alter fellow finn function heater importantly intentions opposite outsider pleasured programs restocked significant teju textin toledo totes vomitin wendy whens
8.45,0.29 alwys easter enemy gaps itz jolt le loose owns pg soul successfully
7.94,0.44 amazing
8.16,-0.24 american fees fml handle suntec
8.86,0.29 ami amplikater arngd atrocious bambling bcz bend beneficiary best1 bites bstfrnd champlaxigating chores clos1 conclusion cons crack crore cthen curfew cutefrnd dear1 description dificult dirt dvg ennal entropication exist fidalfication fightng frnt fusion getsleep gibe hail havnt honeybee iccha imagination inlude irulinae iter jeevithathile jet jstfrnd junna kaaj kicchu korche korte laughed laxinorficated lifpartnr lvblefrnd masteriastering mist mns neekunna neft nonetheless notixiquating nuclear oblisingately opted parchi poet politicians prakasam prakasamanu presnts previews pros prsn references reserve rules saves sayin sneham snot studdying sweetest swiss swtheart tackle thia thirunelvali trends tul unfortuntly unintentional vinobanagar walkin wotz woul
5.66,-1.95 amp
8.45,0.57 amy
7.15,-1.12 angry
8.45,0.14 anniversary claire cuddling durban eveb improve
7.76,1.55 announcement
8.45,-0.27 annoying bec borrow language opening scrounge xin
7.25,0.42 ans
6.78,0.14 answer
7.94,-0.23 answering grand inform journey waitin
7.94,-0.29 answers egg hill spending
8.45,-0.15 anthony bite buffet chip confuses consider dealer desert distract hex holy langport malaria module tee telly vodka
8.16,-0.37 anti gimme incident likes returns stress url
7.76,-0.48 anybody common matter shirt wouldn
7.35,-1.02 anymore
8.16,-0.21 anythin audition feet iam impossible irritating period science settle speed version
6.72,0.24 anytime
7.94,-0.43 anyways deleted
7.94,-0.16 apartment competition ham ran
8.45,-0.35 apo mca thx
8.16,-0.18 apologise connect fight frndship ful ground loss
7.6,0.88 app
7.94,-0.49 apparently
6.22,1.61 apply
7.94,-0.32 appointment sooner texted
7.47,-0.52 appreciate
8.45,0.19 approx birthdate cancelled cm cooked custom ericsson filled goodo hang hint jiayin laundry modules pre sem sigh taxi unfortunately
8.16,0.05 apps preferably rang step tis
7.94,-0.57 appt gentle inches wearing
7.6,-0.34 april willing
7.35,-0.72 ar bak mistake simple
8.45,0.88 arcade
6.46,-1.54 ard
6.99,0.21 area
7.76,-0.43 aren obviously pple share
8.16,-0.12 argument childish insha realized record
8.86,0.35 arises bras dwn facts fox frndsship gardener hari known lesser neighbour pillows questioned strewn tag taj vegetables wifes
8.45,-0.21 arm closes
7.6,-0.49 armand father medical
7.94,-0.11 arms basic cud ended hip
7.6,0.03 arrange
7.47,0.83 arrive
8.45,1.1 arsenal ls15hb
8.16,-0.32 art challenge eggs finishes okey roast software stranger tree urgnt
8.45,0.03 arts easily foot ke loans mokka paperwork sharing temp
8.45,-0.17 arun biola blank bruce dokey edge forgotten gotten minimum screamed sleepy speaking walls wind
7.07,0.33 asap extra
8.45,-0.25 ashley dance delay fights gf hrishi lip nervous taste
5.13,-2.67 ask
7.6,-0.62 askd problems sup
6.29,-0.95 asked
7.6,-0.13 askin
7.07,-1.22 asking
8.16,-0.09 asks cuddle erm macho miracle pages payoh shy sorted staff toa
7.76,-0.73 asleep stock
6.99,-0.92 ass uncle
7.94,-0.24 assume ure
8.86,0.31 astronomer comfort disc dormitory election enters gastroenteritis getiing girlfrnd grahmbell hitler illness invnted limiting margaret nte orc phne rearrange recount reduce reffering replace sold starer storming telphone vill wt
7.6,-0.89 ate
8.45,0.1 atlanta cared cheese connections evn lies stayed strange tayseer tissco west
8.45,0.12 atlast cabin cutting finance hamster ola potential siva slide swatch wee ws yunny
7.94,-0.39 atm hasn interview masters pongal rd screaming thangam
6.37,1.95 attempt
7.94,-0.54 attend celebrate
8.86,0.36 attraction makiing praises proove sambar sorrows
7.07,1.44 auction
8.16,0.81 august symbol
8.16,-0.47 aunty confirmed fish greetings madam mall
8.16,-0.44 auto farm fuckin hug sry
8.45,0.07 av genius gm kidz lib lk secretary
6.72,-0.56 available
8.16,-0.26 avatar flaked garage jan low morn prospects stuck
7.47,0.0 ave lover wiv
8.16,-0.25 avent bishan boye stomach
6.66,1.61 await
7.35,1.52 awaiting
7.47,-0.72 awake bugis
6.61,1.96 award
6.08,2.41 awarded
6.33,-0.92 away
6.55,-1.56 awesome
8.86,-0.12 ax millers newspapers
6.91,-0.22 b4
5.21,-1.66 babe
7.6,0.19 babes
6.12,-1.5 baby
6.08,-1.74 bad
7.6,-0.9 bag
8.16,0.21 bags
8.86,0.34 bajarangabali dodda hanuman hanumanji idu inde ivatte janarige kalisidare keluviri mahaveer maretare maruti matra nalli neglet odalebeku olage ondu pavanaputra poortiyagi problum ramaduth sankatmochan siguviri
8.45,-0.04 bang control curry ese executive ipad mahal ms necessarily plm recovery shoving soo sweetheart traffic usb
6.99,-0.3 bank
8.86,-0.01 bare bcum boooo ciao combination cts daaaaa detailed employee financial ft fucks genus guides heehee increase ingredients jabo jos kilos lasagna neighbors nuther proper remb rows sculpture showr shrek stitch studyn tallent tongued trouser wasting
7.6,-0.35 barely
7.94,-0.36 basically bud series songs sunny
8.16,-0.38 bat birla butt keys si soft
7.15,-1.0 bath gave picking
7.15,-1.09 bathe woke
7.94,0.21 bathing suite
7.47,-0.55 battery dnt gee mode
8.45,0.04 bay brah dobby flaky forevr hes imp indyarocks isnâ lst messy postcard revision silently speechless testing tsunamis
7.25,-0.63 bb
8.45,0.3 bbd ear flowing nothin nowadays oi
8.45,0.24 bc bills broad buses canal definite fear hoped ovulation rgds se spile strike tap thm woulda
7.35,-0.37 bcoz
8.86,-0.04 beads chinchillas conference crickiting crucify curtsey cutest dentist ducking erutupalam flim guoyang hanks hitter honeymoon hooked jerk lotsly lovin missy operate outfit payed practising required rounder samus shoulders sized suganya thandiyachu trash va whatsup wondar
6.66,-1.03 beautiful
6.15,-1.75 bed
8.45,-0.02 bedrm build deus devouring dictionary didnâ eek express msging murder nit peaceful praying ranjith stayin tease tension theory yelling
7.76,0.0 bedroom country
7.94,-0.38 beer takin
8.45,-0.16 begging bluff bottle bro bã deciding drunken fujitsu gain gudnite joining mas mental puttin reboot royal sleepin temple
7.76,-0.19 begin
6.55,-1.25 believe
8.45,-0.36 belive funeral tacos
8.16,-0.29 bell boat fullonsms
8.16,0.02 ben falls losing nichols scary
5.79,-1.06 best
5.79,-2.03 better
8.45,0.51 beware
7.76,-0.63 bf boring gals thatã
8.16,1.45 bid
6.0,-1.42 big
8.16,0.04 bigger dresser havin switch walmart
8.16,0.28 biggest previous rooms wins
7.76,-0.0 bin replied totally
7.76,0.02 birds
8.16,0.24 birth picture seven sight value
6.37,-1.33 birthday
5.79,-2.0 bit
7.76,-0.54 bitch drug fetch sec
7.47,1.42 biz
7.35,0.08 black
7.94,0.05 blackberry evng idiot taken
8.86,-0.07 blah earliest image lovly pickle screwd uploaded wondarfull x2
8.16,0.18 blake career chain concert
8.45,0.21 block crisis neck payment rice
8.86,0.39 blocked corrupt deposited directors imf itna karo ki lac padhe projects pura suply taxless
8.16,0.3 bloke likely
8.86,-0.16 bloo
7.94,-0.19 blood milk sen sugar
7.94,-0.35 bloody smokes tm
8.86,0.99 bloomberg
8.45,0.43 blow driver feelin
7.35,-0.53 blue gettin wishing
8.86,-0.08 bluray catches denis drugdealer holby neshanth styles velachery wesley
7.76,-0.17 body
7.47,-0.68 bold omw possible
6.66,1.84 bonus
7.6,-0.16 boo learn yest
6.42,-0.67 book
7.15,-0.68 booked fact spend
8.16,-0.17 books nature
8.45,0.28 boost callers calm grace loveme oru practicing
8.16,-0.43 booty doors handed husband market onwards roommates slippers
8.86,0.91 bootydelious knock recpt spider sptv sue sun0819
6.46,-1.03 bored
8.45,0.25 borin cochin division error hol ideal kaiez range shocking sumthin
8.16,-0.36 born flash insurance oic pop proof quickly vava
7.6,-0.4 boss hell thts
8.16,-0.15 boston catching doggy fighting petrol roads shut table tomarrow usc
7.47,-0.65 bother la
7.76,0.04 bought issues
6.78,-0.82 bout used
7.94,-0.53 bowl technical
6.08,1.07 box
8.45,1.13 box334sk38ch
6.51,-1.28 boy
8.45,0.08 boyfriend correction fan fly geeeee jenny killed mcat poker repeat rights singing spl wasted whr
7.76,0.35 boys
6.72,-1.09 boytoy
7.6,0.13 brand
6.72,-0.34 break
8.45,0.66 breath
8.16,-0.35 bright dubsack escape middle understood
8.16,0.12 brilliant confidence
6.33,-1.78 bring
7.94,0.26 bringing
7.76,-0.11 brings
8.45,0.18 bristol cookies dorm en galileo hurting main sheffield solved stylish
7.76,-0.4 broke lik simply somethin
8.16,-0.5 brothas finishing networking tirupur
6.66,-1.01 brother
7.94,0.82 brought
8.86,-0.05 brownie busetop clarification faglord freaky genes hiding hostile opener puzzeles scorable shhhhh stuffs urination whore womdarfull yetty
7.35,-0.3 bslvyl
6.29,0.42 bt
7.76,-0.56 btw num
7.47,-0.77 bucks planned present
7.6,-0.25 budget nights texting
7.76,-0.23 buns social
8.45,0.49 burger
8.45,0.34 burns rec vid
6.18,-1.96 bus
8.16,-0.58 business practice
6.46,-1.25 busy
5.49,-1.84 buy
7.35,-0.77 buying xy
7.76,-0.53 buzz donâ lead ma mad ru
7.76,-0.86 bye
7.6,-0.46 cafe
7.76,-0.12 cake
7.6,-0.33 cal kb
8.16,-0.62 calicut railway
8.16,-0.45 california rofl settled
7.15,1.52 call2optout
8.16,1.12 callback ibhltd ldnw15h wallpaper
6.15,-1.23 called
6.91,1.53 caller
8.45,0.11 callertune channel crash diwali figures jokin latr licks minor minuts patty priscilla raj rents shouted somtimes
6.61,-0.28 calling question
6.55,0.59 calls
7.94,0.62 cam
6.78,1.87 camcorder
6.33,-1.24 came
6.25,1.43 camera
7.6,-0.65 campus er lady
7.35,0.56 cancel
7.6,-0.53 cancer
8.16,-0.03 cann ne
8.45,-0.43 captain
5.86,-2.15 car
6.72,-0.35 card
8.16,-0.33 cardiff docs painful
5.39,-1.92 care
7.94,0.16 careful child
8.16,-0.2 caring dearly file loud regarding
6.66,-1.32 carlos
8.16,0.03 carry jason
7.76,-0.34 cars flat hun romantic sura
6.99,-0.94 case grins
5.33,1.2 cash
8.45,-0.45 castor
7.94,-0.25 cat machan showing
7.25,-0.8 catch
8.16,-0.3 caught invite kindly mmmm spell tape university
6.61,-1.18 cause
7.76,-0.67 cbe checked
7.6,1.04 cc
7.35,1.02 cd
7.94,1.17 cds
7.47,-0.7 cell cold deep
8.16,0.13 center created dick eaten shot transaction
8.16,-0.08 certainly clock death distance embarassed jane scotland
8.16,0.52 cha names
6.05,0.64 chance
6.46,-1.6 change
7.6,-0.28 changed
8.16,0.25 character skip stars
6.72,-0.07 charge
7.07,1.72 charged
7.94,-0.18 charges idk legal pig throw
8.16,1.3 charity
8.45,0.79 chart index indicate tms widelive wml
8.16,-0.0 chasing history
5.72,0.65 chat
8.16,0.16 chatting fit popped remain wales
7.25,-0.05 cheap
7.76,0.29 cheaper
8.16,-0.31 chechi generally returned terrible transfer yeh
5.91,-1.4 check
7.25,-0.94 checking lazy
8.45,-0.0 cheer exhaust garbage hallaq partnership prince pushes tight
7.35,-0.7 cheers
6.91,-1.32 chennai
6.66,-1.35 chikku
7.6,0.55 children
8.16,-0.23 chill chillin haiz lil seconds walked
8.16,-0.16 china clear colleagues headache iouri jealous prefer rich tablets
7.76,-0.49 chinese
7.94,0.69 choice
6.72,0.62 choose
7.07,-0.84 christmas iâ
7.47,-0.33 cine
7.47,0.26 cinema
7.76,0.6 city laid
5.02,3.18 claim
5.79,-2.02 class
7.47,-0.23 clean
7.94,-0.52 cleaning kisses prepare skype
7.6,0.7 click dvd
6.78,-0.8 close
7.94,-0.07 closed total
7.94,-0.42 closer drivin fren
6.66,1.89 club
8.45,-0.29 coast infront sake specific
8.16,0.32 cock gossip pink transfered
6.15,2.0 code
7.35,-0.65 coffee hand rain tampa
8.16,-0.13 coins lousy map
6.25,0.87 collect
8.45,0.15 collected dealing dial hm hyde inconsiderate mel mojibiola nag position property pull recession sary size slap telugu
6.37,2.08 collection
6.72,-1.23 college
6.61,1.12 colour
8.45,0.46 colours privacy
5.47,1.25 com
4.24,-3.15 come
7.94,-0.31 comedy theatre
6.66,-0.46 comes
7.07,-1.0 comin kate
5.64,-2.32 coming
8.16,0.69 community
7.15,0.89 comp
6.72,-0.81 company
7.47,-0.45 complete tea
7.47,-0.17 completely
7.07,1.71 complimentary
8.86,-0.1 compliments famamus pressies sabarish spoil spoons tall vegas weirdo
6.99,-0.01 computer
7.94,1.27 comuk
8.45,0.63 condition
7.94,0.66 conditions
7.07,-0.62 confirm
8.45,-0.18 conform cooking dollar nalla recharge relatives respectful shipped waited
6.84,0.05 congrats
6.91,1.81 congratulations
7.76,-0.16 connection yun
8.16,-0.07 constantly itâ juicy major responding response soup violence
5.42,1.39 contact
7.76,1.42 contacted
6.84,2.06 content
7.6,0.77 contract
7.94,-0.33 convey fever laughing letters mmm sore surprised
5.81,-1.77 cool
7.6,-0.55 copy works
7.15,-0.21 correct
5.25,-2.16 cos
6.12,0.54 cost
8.45,0.85 costing
7.76,0.61 costs
7.76,-0.65 couldn
6.91,-0.77 couple
6.91,-1.02 course
6.72,-1.13 coz
7.07,-0.63 crave
6.84,-0.26 crazy
7.94,-0.65 cream result roger
6.84,0.5 credit
8.16,0.41 credited football xxxx
7.35,1.47 credits
8.45,-0.41 creep piece
8.45,-0.34 creepy gist
7.94,0.47 cross giv smart
5.91,2.42 cs
8.16,0.75 csbcm4235wc1n3xx lines maxã
6.99,-0.41 cum
7.6,0.47 cup
7.76,0.12 current law tells
6.99,0.63 currently
5.66,0.94 customer
7.07,-1.07 cut understand
7.47,-0.35 cute
7.47,-0.39 cuz
7.94,1.1 cw25wx
4.71,-2.99 da
6.15,-1.83 dad
7.35,-1.01 daddy idea library sell
7.76,0.7 daily
7.6,-0.61 damn isnt role
7.94,-0.6 dare
8.16,0.38 dark
6.78,-0.91 darlin
7.76,0.34 darling
7.07,-0.92 darren
6.0,-1.7 dat
6.61,0.04 date
7.94,0.17 dates
6.72,2.1 dating
8.16,0.7 dave
4.34,-1.8 day
5.94,-0.48 days
7.25,-0.72 dead mon
7.25,-0.87 deal disturb
5.0,-1.76 dear
7.35,-1.0 decide door noon
6.78,-1.23 decided
6.61,-1.41 decimal
8.16,-0.42 decision innings persons
7.6,-0.06 definitely return
7.47,1.14 del
8.45,0.4 delhi mega renewal
7.94,-0.3 deliver hella jesus
7.94,0.99 delivered
6.61,1.97 delivery
6.18,-1.49 den
7.47,-0.66 depends inside midnight south yijue
7.76,-0.29 derek jazz opinion
6.29,-0.34 details
8.45,0.22 detroit fo forgets goodnite grow helen mmmmm nasty plaza properly silver touched
7.6,-0.5 dey fingers pilates
8.45,-0.31 di pouch ryan topic
4.81,-2.78 did
5.77,-2.11 didn
6.18,-1.62 didnt
7.07,-0.98 die safe
7.6,0.06 died john
8.16,-0.46 diet foreign knowing normally stamps
8.16,-0.39 diff dignity fool gentleman
8.45,0.0 difference lovers peace sends wise wuld
7.15,-0.96 different
6.99,-1.15 difficult
8.45,-0.19 difficulties dr eighth fringe kappa mids pee probs reckon steve unknown useful
7.35,-1.06 din
5.94,-2.11 dinner
7.6,-0.87 dint
6.99,1.21 direct
7.6,-0.71 directly single
6.37,-1.26 dis yesterday
7.35,0.9 discount
8.16,-0.49 dislikes ideas senthil surfing
8.16,0.91 dload hl java noline pod rentl videochat videophones
7.94,-0.21 doc
7.25,-0.78 doctor hoping
6.12,-1.55 does
6.72,-1.22 doesn
7.25,-1.02 doesnt
7.47,-0.71 dog
7.35,1.66 dogging
7.15,-0.78 doin felt
5.13,-2.66 doing
7.76,-0.22 dollars expecting feels
4.68,-2.22 don
8.45,-0.37 donno miles unbelievable
4.72,-1.97 dont
6.72,0.98 double
7.07,-0.07 download
5.86,1.48 draw
7.25,-0.2 dream
6.99,-1.17 dreams
6.61,-1.32 drink tho
8.45,-0.32 drinkin elaine exe success
7.94,0.19 drinks sing
6.61,-1.65 drive
6.46,-1.15 driving
6.72,-1.38 drop
7.76,-0.75 dropped
7.15,-0.89 drugs rakhesh wasn
7.94,-0.45 dry searching
6.42,-1.52 dude
8.86,-0.0 dudette fundamentals hourish iphone macleran prices purchases rayan rebooting reception shouting spatula
5.6,-2.06 dun
6.08,-1.76 dunno
6.84,-1.15 earlier
6.08,-1.78 early
7.76,-0.46 earth gal rem ttyl
7.94,-0.7 easier
6.29,-0.09 easy
5.97,-1.73 eat
7.6,-0.85 eatin
7.47,-0.53 eating
8.45,-0.39 ebay
6.99,-0.99 eh hold
8.86,-0.15 eldest physics prakesh
8.45,-0.24 electricity sarasota sarcasm status tmrw tool
7.15,-0.76 em
6.72,-1.43 email
8.86,-0.11 enc nuerologist obey priest
5.97,-0.25 end
7.35,1.17 ending
7.15,0.4 ends
7.6,0.08 energy married
7.47,1.05 england
7.76,-0.47 english holding stopped tuition waking
5.86,-0.46 enjoy
7.94,0.72 enjoyed
7.15,0.91 enter
7.35,0.92 entered
7.6,1.24 entitled
6.61,2.01 entry
8.16,0.31 enuff sn
7.25,-0.73 especially
7.94,0.13 esplanade village
6.66,-0.34 eve
6.29,-0.98 evening
7.76,-0.77 everybody
7.07,-0.89 ex
7.94,-0.51 exact thursday wylie
7.15,-1.11 exam
7.76,-0.7 exams
7.25,-0.53 excellent
7.94,0.49 exciting
7.47,-0.97 excuse holla
7.94,-0.12 expect
7.76,-0.27 expensive relax
6.72,1.89 expires
7.94,-0.4 explain hands oni reasons ron weâ
7.35,-0.67 eyes goodnight interested short
6.51,-1.31 face
7.35,-0.98 facebook
8.16,0.22 failed membership wud
8.16,-0.06 fair fathima height moments philosophy pieces students
7.76,0.43 fall team
6.51,-1.18 family
8.16,1.25 fancies
6.84,0.75 fancy
7.94,0.95 fantasies
7.15,1.03 fantastic
6.72,-1.2 far
6.78,-0.78 fast
7.94,-0.01 faster tt
7.47,-0.59 fat tuesday worries wun
7.6,-0.39 fault
8.45,0.65 fav
8.16,-0.01 fave gang score sheets
7.6,-0.7 fb
7.6,-0.29 feb loves mid
7.94,-0.44 february gorgeous weak
5.54,-2.11 feel
6.46,-1.26 feeling wants
8.16,0.27 fell james menu
8.16,0.19 female flight
7.35,-0.91 figure usual
7.94,-0.05 files
7.15,-0.56 film
8.16,0.33 films requests wedding women
8.45,1.08 filthy
6.78,1.46 final
6.84,-0.92 finally
5.7,-2.3 fine
5.84,-2.04 finish
6.55,-1.59 finished
7.76,-0.64 fix
7.35,-0.04 fixed
8.16,1.31 flag
7.76,1.13 flights
7.76,0.54 flirt
8.45,0.52 flirting
7.94,0.03 flower str wishes
8.16,0.67 follow iscoming spanish
8.16,0.78 followed
7.6,0.35 following
6.99,-0.03 fone
6.46,-1.51 food
7.25,-0.82 forever hospital
6.84,-0.6 forget
8.45,-0.38 forgiven
6.15,-1.79 forgot
7.47,-0.41 forward hw
7.47,0.5 forwarded
6.84,-1.0 fr
7.94,-0.28 freak infernal leona pie queen
4.23,1.17 free
8.16,0.99 freefone reminder
6.84,1.93 freemsg
7.94,1.43 freephone
6.91,-0.61 fri
6.84,-1.05 friday
5.64,-0.9 friend
5.86,-1.47 friends
6.84,-0.81 friendship
7.15,-0.84 frm knew
6.91,-0.05 frnd
7.15,-0.64 frnds
6.22,-1.81 fuck
6.78,-1.08 fucking
6.15,-0.4 fun
8.45,0.45 funky scores
7.35,-0.71 funny spent
7.6,0.59 future
7.6,-0.37 fyi
6.66,-0.26 game gr8
6.91,1.35 games
6.91,-1.15 gas
8.16,-0.64 gautham
7.35,0.77 gay
8.16,1.0 gbp
6.61,-1.15 gd saying
7.47,-0.73 ge
7.76,-0.26 geeee twice
7.07,-0.88 gets
5.64,-1.4 getting
7.47,1.3 getzed
6.46,0.76 gift
6.29,-1.01 girl
6.72,-0.04 girls
7.76,-0.33 gives site tear
7.35,-0.42 giving
7.15,-0.99 glad isn stupid
7.76,-0.41 gn
8.45,0.7 goals hide
6.12,-1.54 god
6.29,-1.54 goes
6.46,-1.5 goin
4.46,-2.68 going
6.72,-1.4 gone
5.51,-2.27 gonna
4.18,-2.2 good
6.84,-1.17 goodmorning mate mu wonderful
7.76,-0.35 google
4.15,-2.81 got
7.47,0.63 goto
6.99,-1.32 gotta
4.95,-1.96 great
7.76,0.48 green
7.94,-0.15 greet intelligent teeth
7.6,-0.72 group
4.13,-3.48 gt
5.79,2.63 guaranteed
5.86,-1.79 gud
5.91,-1.11 guess
7.76,-0.09 guide
8.16,0.14 guilty messenger regular suggest taylor
6.29,-1.59 guy
6.02,-0.95 guys
6.99,-1.1 gym
7.15,-0.88 ha
6.37,-1.19 haf
5.64,-2.23 haha
7.76,-0.03 hai living
6.46,-1.56 hair
5.94,-0.5 half
7.6,1.27 handset
7.94,-0.61 hanging letter
6.51,-1.73 happen
6.72,-1.29 happened hurt
7.47,-0.84 happening
7.47,-0.58 happens past shuhui trouble
7.25,-0.66 happiness
5.19,-2.35 happy
6.84,-1.01 hard
8.16,0.63 hardcore norm
8.45,0.13 hardly lane lotta practical push sum1 thoughts whn
8.45,1.27 harry ringtoneking santa
7.94,-0.46 hate jess quit wtf
6.51,-1.22 hav
6.37,-1.16 haven
6.33,-1.76 havent
5.89,-1.99 having
6.61,-1.61 head
6.12,-1.21 hear
7.07,-0.61 heard
6.12,-1.13 heart
7.76,-0.06 heavy
6.91,-0.96 hee
5.79,-1.1 hello
5.62,-0.28 help
4.83,-2.21 hey
7.35,1.43 hg
4.81,-1.67 hi
7.47,0.44 high
6.84,-0.52 hit
7.25,-0.57 hiya
6.84,-0.96 hmm
8.45,0.38 hockey hv instantly popcorn
7.6,1.2 holder
5.89,0.97 holiday
8.16,0.2 hols issue note realize yummy
4.49,-3.33 home
7.35,-0.56 honey
7.94,-0.64 hook lecture
4.86,-2.12 hope
7.47,1.53 horny
7.76,-0.32 horrible indian season white
7.76,-0.52 hostel moms
6.51,0.75 hot
7.47,-0.16 hotel
6.18,-1.76 hour
6.61,-0.73 hours
5.94,-1.8 house
6.78,-1.02 hows
7.94,-0.47 howz spoken
7.6,-0.57 hr power sit wats
6.51,1.97 http
6.51,-1.64 huh
6.91,-0.87 hungry smiling
7.94,-0.02 hunny moral
7.47,-0.38 hurry
7.6,-0.44 hurts
7.94,1.23 ibiza
8.16,-0.19 ic knackered nap rule thatâ tog winning xavier
7.25,-0.76 ice
6.51,-1.13 id
7.94,0.04 ignore
7.15,-0.79 il
5.81,-1.65 ill
5.23,-1.74 im
7.6,-0.45 imagine pleasure
7.6,-0.83 imma
7.35,0.98 immediately
6.33,0.17 important
8.16,0.61 in2
8.16,0.46 include
6.99,-0.73 india sending
6.91,0.92 info
7.07,1.03 information
7.76,-0.15 informed
7.47,-0.69 instead
8.16,0.53 instructions
7.47,-0.51 internet
7.76,-0.18 intro style
7.15,0.27 invited
7.15,1.57 ipod
7.6,-0.79 ish
8.16,0.57 islands
7.76,-0.71 italian
8.45,0.59 items removed
7.35,-0.78 ive
8.16,0.07 iz prey saved shld yor
7.47,-0.9 izzit
7.6,-0.38 iã rose
8.16,1.26 jamster
7.76,-0.04 january
6.84,-1.45 jay
7.76,-0.28 jiu kerala pin yan
5.89,-1.95 job
6.22,0.31 join
7.35,-0.24 joined
7.47,-0.42 joke
7.6,-0.76 joking putting
7.94,0.45 jordan
7.6,-0.02 jst kick super
8.86,-0.14 juliana noice perumbavoor solihull wrkin
8.16,0.4 july
7.94,0.12 june wanting
6.05,-1.54 jus
3.74,-1.25 just
6.33,-1.5 juz
7.6,-0.66 kallis keeping
7.6,-0.05 kano
8.16,0.51 karaoke
7.6,0.3 kept
7.94,-0.1 key sha
7.76,-0.57 kids nw
6.72,-1.0 kind
7.25,-0.39 kinda lose men
7.47,0.25 king
6.18,-1.45 kiss
4.11,-1.97 know
7.25,-0.54 knows th
7.07,-1.2 knw
7.94,-0.5 lab regards rush taunton vomit
7.6,0.23 ladies
6.72,2.04 land
6.12,2.08 landline
7.07,-1.19 laptop
5.91,-1.8 lar
7.94,1.03 largest vary
5.54,-2.27 late
4.97,-2.81 later
6.08,1.6 latest
7.15,-0.46 laugh normal pete
7.47,1.41 ldew
7.47,1.39 ldn
5.58,-1.88 leave
7.6,-0.48 leaves
6.61,-1.4 leaving
7.47,-0.87 lect
6.08,-1.45 left
8.16,0.06 legs mini moved played
6.15,-1.49 leh
6.37,-1.58 lei making
6.66,-1.29 lesson
7.25,-0.44 lessons
5.26,-1.95 let
6.61,-1.24 lets
5.91,-1.91 liao
8.16,-0.54 lick standing
5.46,-1.51 life
8.16,0.68 lifetime
7.76,-0.37 lift
7.07,-0.82 light
4.17,-2.26 like
7.47,-0.85 liked
5.89,1.25 line
7.15,0.73 link
7.6,-0.78 list
6.91,-0.43 listen
6.15,-0.83 little
6.0,0.06 live
7.94,-0.34 lives travel
4.13,-2.93 ll
7.47,-0.91 lmao
7.07,-0.76 loads
7.47,0.19 loan
7.6,0.85 local
7.76,1.17 locations
6.91,0.4 log
7.6,0.17 login
7.76,1.46 logo
5.23,-2.6 lol
7.6,0.94 london
7.76,-0.01 lonely
5.79,-1.97 long
7.35,-0.82 longer planning
6.12,-0.97 look
7.76,-0.2 looked uni yogasana
7.6,-0.12 lookin space teasing
6.22,-0.65 looking
7.47,-0.5 looks naughty
4.59,-3.15 lor
6.91,-0.49 lost
6.0,-1.72 lot
8.45,0.54 lotr warner xxxxx
6.66,-1.1 lots
7.76,-0.08 lovable
4.46,-1.95 love
7.25,-0.58 loved
6.99,-1.11 lovely smoke
7.6,-0.3 loverboy
6.66,-0.96 loving
7.6,1.34 loyalty
4.13,-3.46 lt
6.99,0.06 luck
6.66,0.39 lucky
5.97,-2.15 lunch
6.25,-0.79 luv
8.16,0.11 maga measure
6.99,-0.97 mah
8.16,0.36 maid monthly murdered murderer
6.29,-1.8 mail
5.0,-1.32 make
6.61,-1.13 makes
8.16,0.88 male norm150p w45wq
5.94,-1.48 man
6.99,-1.16 march wrong
7.35,-0.54 mark
7.07,0.01 match
7.76,1.18 matches
7.15,0.74 mates
8.45,-0.3 math placement seat serving shitload spare
7.47,1.03 maximize
6.91,-0.75 mayb
6.08,-1.55 maybe
7.94,0.25 meal
6.51,-1.53 mean
6.46,-1.4 means
6.84,-1.04 meant
8.16,0.6 med
7.76,-0.14 meds
5.21,-1.83 meet
5.89,-2.28 meeting
7.25,-1.01 meh
7.6,0.79 member
7.47,-0.61 merry sofa
5.23,-0.04 message
6.46,0.31 messages
7.15,-0.51 met
5.53,0.08 min
6.0,-1.49 mind
5.72,0.9 mins
6.72,0.05 minute
6.15,-1.18 minutes
5.33,-1.7 miss
6.42,-0.77 missed
6.66,-0.91 missing set
7.15,-1.23 mm
8.16,0.55 mnth subs
7.35,-0.43 mo pizza
7.6,-0.1 moan
6.51,1.81 mob
4.83,2.02 mobile
7.25,1.5 mobiles
7.47,-0.74 model sucks
7.94,-0.09 moji perfect
6.78,-1.4 mom
7.15,-0.09 moment
7.07,-1.17 monday
5.51,-1.47 money
5.97,-0.81 month
7.25,-0.23 months
7.76,-0.66 mood
7.47,0.13 moon photo
5.36,-2.38 morning
8.16,-0.51 morphine
7.47,-0.31 mother
7.07,1.67 motorola
6.51,-1.08 movie
7.47,-0.75 movies
7.47,0.9 mp3 sub
6.99,-0.52 mr
7.35,-0.8 mrng
7.25,-0.71 mrt
5.01,-0.08 msg
6.78,0.49 msgs
8.16,0.15 mt rude
7.76,1.11 mths
7.94,1.26 mtmsgrcvd18
6.55,-1.53 mum
8.16,-0.48 mummy parked swimming
6.72,1.56 music
7.15,-0.82 muz wine worried
7.25,-1.15 na
7.15,-1.01 nah
7.76,0.06 naked
8.16,0.1 nan pending
6.55,1.96 national
8.16,0.0 nd
7.47,-0.95 near road
8.16,0.37 nearly
4.49,-2.15 need
6.91,-0.83 needs whats
6.51,0.62 net
7.94,1.29 netcollex
6.25,1.56 network
8.16,1.03 networks
6.66,-0.92 neva
4.74,0.13 new
6.72,0.49 news
7.07,-0.73 ni8
5.66,-2.05 nice
7.35,-0.64 nigeria promise
4.94,-1.97 night
6.46,-1.45 nite
7.76,1.14 no1
6.51,-1.42 noe
5.72,2.29 nokia
6.78,-1.32 nope
7.47,0.29 notice
6.61,-1.01 nt
7.94,0.96 ntwk
5.1,-0.61 number
6.99,1.11 numbers
7.76,-0.83 nvm
7.47,-0.48 nxt
7.15,-0.11 nyt
7.6,1.37 o2
6.12,1.02 offer
7.25,1.24 offers
6.22,-1.22 office
7.94,0.74 official
4.87,-2.73 oh
4.02,-3.32 ok
6.22,-1.9 okay
6.99,-1.43 okie
6.51,-0.64 old
7.35,-0.55 omg
7.25,-0.04 ones
6.42,-1.51 online
7.15,-1.18 oops
6.66,-1.0 open
7.07,1.58 operator
6.91,1.71 opt
6.29,1.58 orange
7.07,-0.87 orchard rest
6.51,0.48 order
7.94,0.97 ordered
6.78,-1.37 oredi
7.94,0.51 original
6.37,-1.35 oso
6.78,-1.34 outside pretty
7.94,-0.62 outta
8.45,0.37 ow
7.94,0.06 oz
6.25,-2.01 pa
7.94,0.11 package
7.47,-0.64 page vikky
7.6,-0.47 paid swt
6.37,-1.65 pain
7.07,-1.1 parents
6.91,-0.79 park
7.6,0.96 partner
6.78,-1.2 party smth
7.07,0.05 pass
7.94,-0.08 passed
7.94,-0.14 passionate places
7.76,-0.07 password pleased woman
6.22,-1.75 pay
7.35,-0.2 paying
7.35,0.66 pc
5.84,-1.67 people
6.02,-1.25 person
7.6,-0.15 personal
8.16,0.34 ph sed
4.83,-0.48 phone
7.15,1.0 phones
7.76,-0.69 photos roommate
6.84,0.4 pic
5.44,-2.15 pick
7.47,0.57 picked
6.72,0.73 pics
7.47,-0.07 pix
5.58,-1.57 place
6.18,-1.77 plan
7.15,-1.04 plans
6.08,-0.19 play
6.91,1.01 player
7.76,-0.58 playing
7.76,-0.87 plenty
5.08,-1.74 pls
6.37,-0.2 plus
6.78,-0.9 plz
6.72,-0.38 pm
6.22,1.23 po
7.07,1.69 pobox
7.76,1.01 pobox36504w45wq
8.45,1.12 pobox45w2tg150p
6.91,-1.21 point yar
6.55,1.03 points
8.16,0.23 police
6.78,1.89 poly
7.94,0.93 polyphonic subscriber
7.35,1.37 polys
8.16,1.19 porn
8.16,-0.41 possession smoking
6.91,-0.23 post
7.6,-0.23 posted
7.47,0.85 pound
6.72,1.42 pounds
7.94,1.06 ppm
7.15,-0.95 pray
8.45,1.16 premier
7.47,-0.21 press
6.37,1.05 price
6.08,-2.1 princess
5.25,3.09 prize
6.84,-1.31 prob
6.02,-2.07 probably
6.0,-1.95 problem
7.6,-0.74 process
6.91,-1.2 project
6.61,-0.67 pub
7.6,-0.84 pussy raining seriously
7.6,-0.52 qatar
7.47,0.01 quality
7.25,0.13 questions
7.35,-0.57 quick
5.97,-1.56 quite
7.07,1.47 quiz
7.94,0.1 quote
7.76,1.3 quoting voda
7.94,-0.27 radio regret shame wah
7.6,-0.41 random walking wed
6.22,1.97 rate
7.25,1.32 rates
7.6,1.35 rcvd
6.12,-1.23 reach
7.25,-1.24 reached
7.35,-1.03 reaching
6.91,-0.91 read
7.25,-0.49 reading
5.86,-1.36 ready
5.97,-0.36 real
8.16,0.64 reality
5.14,-2.29 really
7.76,-0.3 realy
6.99,-0.89 reason
8.16,0.74 recd
7.76,0.55 receipt
6.12,1.1 receive
7.94,0.54 received results truly
7.94,0.27 receiving
7.47,-0.12 recently
7.25,0.36 red
6.99,1.67 redeemed
7.94,1.32 ref
7.47,0.41 reference
8.45,0.36 register sufficient underwear
7.47,-0.08 registered
7.94,0.14 released
6.05,-1.78 remember
7.76,-0.61 remind timing
7.25,0.45 remove
7.25,-0.51 rent
7.07,1.64 rental
4.76,1.11 reply
7.47,0.16 replying
7.6,1.41 representative
7.76,0.24 request
7.76,0.1 review
7.35,1.68 reward
7.76,-0.74 ride
5.22,-2.14 right
6.51,-0.4 ring
6.33,2.1 ringtone
7.35,1.23 ringtones
6.55,-1.31 rite words
7.35,-0.45 rock
6.05,-1.97 room
7.35,-0.52 round slave
6.72,1.04 row
7.35,0.68 rply
7.35,-0.88 rs
6.46,-1.31 run
7.76,0.23 running
6.61,-1.25 sad
6.61,1.95 sae
5.27,-2.49 said
7.35,0.44 sale
7.94,0.0 sam
6.15,-1.22 sat
6.91,-0.08 saturday
7.76,1.62 savamob
7.15,0.41 save
6.33,-1.52 saw
5.17,-2.39 say
6.29,-1.56 says times
6.51,-1.51 sch
7.94,0.58 schedule shortly
6.37,-1.64 school
7.6,-0.03 scream
6.84,-0.72 sea
6.84,-0.71 search
6.66,-1.24 second
7.07,1.08 secret
6.99,-0.85 seeing
6.99,-1.25 seen
6.33,0.91 selected
7.6,0.12 self
7.25,-1.18 semester
4.44,-0.6 send
8.45,0.33 sender
7.47,-0.67 sense
5.46,-1.15 sent
7.94,0.83 sept
5.62,2.36 service
6.66,1.74 services
8.16,0.35 settings
6.99,1.53 sex
6.46,0.64 sexy
6.15,-1.86 shall
7.47,-0.49 shd
5.94,-1.62 shit
7.94,-0.63 shoot
6.61,-0.66 shop
6.12,-0.46 shopping
7.07,-0.68 shower
6.0,1.38 shows
7.25,-1.12 sick
7.47,0.17 sign
7.6,-0.31 silent
7.6,-0.08 sim
7.94,1.28 singles
6.02,-1.62 sir
6.66,-1.42 sis
6.78,-0.89 sister
7.25,-0.86 sitting
7.47,-0.57 situation
8.45,0.67 sky
5.56,-2.26 sleep
6.72,-1.48 sleeping
7.35,-0.81 slept truth
7.07,-0.85 slow
7.6,-0.69 slowly yoga
7.15,-0.83 small
6.22,-1.48 smile
5.72,0.88 sms
6.99,-1.21 snow
7.07,-0.26 somebody
7.25,-0.41 song
7.47,0.52 sony
5.49,-1.85 soon
4.79,-2.35 sorry
7.07,-0.79 sort
7.07,-0.8 sound
6.66,-0.97 sounds
7.6,1.32 sp
6.12,-0.74 speak
6.02,-0.28 special
7.35,1.25 specially
8.16,1.29 spook
7.6,1.03 sport
7.6,1.49 spree
7.25,-0.47 st
7.35,-0.61 stand
7.6,1.39 standard urawinner
6.15,-0.61 start
6.61,-0.96 started
7.35,0.65 starting
7.47,-0.06 starts
6.72,1.67 statement
7.47,-0.43 station
6.37,-1.0 stay
7.25,-0.5 staying
4.73,0.98 stop
7.15,0.72 store
7.07,-0.95 story
7.76,-0.1 straight
7.25,-0.11 street
7.47,0.22 strong
7.15,-0.97 study
7.25,-0.92 studying
5.77,-2.07 stuff
8.16,1.17 subscribed
7.76,1.37 subscription
7.6,1.17 summer
6.72,-0.86 sun
7.25,-1.03 sunday
7.6,0.8 sunshine
8.45,0.42 superb virgin
7.07,-0.5 support
7.07,-1.08 supposed
5.33,-2.48 sure
7.6,-0.8 surely
7.15,0.34 surprise
6.18,-1.59 sweet
6.99,-1.18 swing
7.47,-0.32 ta
6.91,-0.1 takes
6.61,-0.95 taking
5.74,-1.23 talk
6.91,-1.45 talking
7.6,-0.63 tat yay
7.94,0.31 tb
7.15,0.83 tc
6.91,-1.04 tel type
4.72,-2.17 tell
6.99,-1.19 telling
7.94,0.48 term
7.35,0.45 terms
6.51,-1.49 test
8.16,0.26 tests
4.49,0.19 text
6.18,0.64 texts
6.15,-1.68 thank
5.25,-1.08 thanks
6.12,-1.81 thanx
5.89,-1.9 thats
7.76,1.31 themob unsub
5.42,-2.26 thing
5.72,-1.44 things
4.7,-2.45 think
7.35,-1.09 thinkin
6.55,-1.51 thinking tomo
7.07,0.78 thinks
5.68,-1.82 thk
7.76,-0.39 thnk unsold
5.7,-1.87 thought
8.45,0.56 thousands
7.94,-0.22 throat yetunde
7.25,-0.98 tht
7.76,0.32 thurs
8.45,-0.52 tick
7.76,-0.05 ticket
7.15,-0.14 tickets
6.29,-1.62 til
6.55,-1.01 till
4.25,-2.06 time
6.99,-1.06 tired
7.94,0.85 title
6.22,-1.78 tmr
7.76,1.21 tncs
4.57,-1.61 today
6.66,1.2 todays
5.62,-2.27 told
8.16,0.43 tom
5.16,-1.7 tomorrow
6.51,2.07 tones
5.49,-2.12 tonight
7.25,-1.04 tonite
8.45,0.53 tons
6.66,-1.11 took
7.6,-0.75 torch
6.46,-1.22 tot
6.72,-1.07 touch
7.6,-0.77 tough
7.76,0.2 tour
6.22,-1.36 town
7.6,-0.19 track
7.25,-0.6 train
7.35,-1.21 training
6.72,-1.34 treat
6.46,1.2 tried
6.55,-0.65 trip
6.46,-1.04 true
7.25,-0.91 trust
5.7,-1.28 try
5.79,-0.5 trying
7.25,1.46 ts
7.94,0.09 turn
6.18,-0.57 tv
4.62,1.94 txt
7.35,0.54 txting
7.07,1.59 txts
7.6,-0.64 tyler
6.99,-1.08 ugh
5.47,2.54 uk
7.47,-1.0 umma
7.76,0.16 unable
7.94,0.41 unique
7.25,-0.95 unless
6.91,0.5 unlimited
6.72,1.9 unsubscribe
6.78,0.77 update
3.98,-0.4 ur
5.41,2.44 urgent
7.35,-0.9 urself
5.77,-0.98 use
7.25,1.26 user
7.07,-1.24 usf
7.25,-0.29 using
7.6,-0.2 usually
7.47,-0.36 valentine weight
7.35,0.07 valentines
6.42,2.05 valid
7.25,0.91 valued
5.03,-1.72 ve
6.12,1.95 video
6.91,0.05 visit
7.35,-0.76 vl
7.15,-0.85 voice
6.78,1.34 voucher
6.84,1.87 vouchers
7.94,0.89 w1
7.25,1.39 w1j6hl
5.41,-2.2 wait
5.64,-0.41 waiting
6.29,-1.7 wake
6.66,-1.12 walk
5.56,-1.87 wan
7.07,-1.02 wana
5.89,-0.82 wanna
4.34,-1.7 want
6.29,-1.42 wanted
7.47,1.58 wap
7.15,-0.23 warm
7.6,-0.04 waste
4.96,-2.64 wat
6.08,-1.7 watch
6.08,-1.9 watching
7.15,-0.98 water
5.03,-2.62 way
7.47,-0.81 weather
7.25,-0.81 weed wondering
4.98,-0.34 week
6.05,-1.09 weekend
7.35,0.31 weekends
6.51,1.92 weekly
6.78,0.4 weeks
7.94,-0.2 weird
6.99,0.51 welcome
6.61,-1.3 wen
5.72,-2.0 went
7.76,0.05 wet
8.16,-0.56 whos
7.07,-0.19 wid
6.25,-1.51 wif
6.84,-0.84 wife
6.66,-1.21 wil
5.54,1.93 win
6.91,1.7 winner
5.79,-1.62 wish
6.91,-0.99 wit
6.12,1.34 wk
7.25,1.47 wkly
5.16,1.11 won
7.07,-1.03 wonder
6.08,-1.77 wont
6.02,0.43 word
5.1,-2.21 work
7.47,-0.93 workin
6.18,-1.91 working
6.25,-1.27 world
6.37,-1.42 worry
7.6,-0.68 worse
6.99,1.03 worth
6.33,-1.39 wot
6.99,-0.65 wow
5.11,2.81 www
6.51,0.86 xmas
6.66,-0.61 xx
6.05,-0.14 xxx
5.64,-2.14 ya
7.35,0.15 yahoo
5.08,-2.64 yeah
5.77,-1.55 year
6.42,-0.6 years
7.15,-0.91 yep
5.02,-1.29 yes
6.02,-1.6 yo
6.91,1.46 yr
7.47,0.33 yrs
5.81,-2.07 yup
7.6,1.09 zed
` };
