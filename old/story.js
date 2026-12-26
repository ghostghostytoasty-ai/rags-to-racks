/* Rags to Racks: story data. Pure data, no logic.
   {b} = brand name, {p} = name of one of the player's pieces, {w} = the thing a customer wants.
   fx money is in "one normal sale" units. fol is [flat, percent of current followers]. */

const CAST={
 nana:{n:'Nana Odette',tag:'Neighbor, knits, bites',type:'nana'},
 toby:{n:'Toby',tag:'Future skate legend',type:'toby'},
 mika:{n:'Mika',tag:'Famous on Fitly',type:'mika'},
 zed:{n:'Zed',tag:'Collector of few words',type:'zed'},
 rex:{n:'Rex',tag:'Reseller, always "broke"',type:'rex'},
 coach:{n:'Coach Bruna',tag:'Gym coach, indoor shouter',type:'coach'},
 prof:{n:'Professor Plume',tag:'Genius, lost his glasses',type:'prof'},
 dj:{n:'DJ Lowbat',tag:'Plays nights, naps days',type:'dj'},
 chef:{n:'Chef Tomo',tag:'Noodle cook, big heart',type:'chef'},
 goth:{n:'Raven',tag:'Poet, allergic to beige',type:'goth'},
 biker:{n:'Big Lou',tag:'Loud bike, soft heart',type:'biker'},
 twin:{n:'Bo (and Jo)',tag:'One twin, two opinions',type:'twin'},
 critic:{n:'Ms. Vale',tag:'Fashion critic, feared',type:'critic'},
 star:{n:'The Mask',tag:'Secret pop star',type:'star'},
 grub:{n:'Mr. Grub',tag:'Landlord, professional sigher',type:'landlord'},
 dex:{n:'Dex',tag:'Ex-best-friend, runs VANTA',type:'rival'},
 kloud:{n:'KLOUD',tag:'Hype duo, zero chill',type:'rival'},
 moreau:{n:'Madame Moreau',tag:'Old luxury, older grudges',type:'rival'},
 mega:{n:'Mr. Mega',tag:'Copies everything, fast',type:'rival'}
};

const TALK={
 any:{
  hi:['Ooh, what is all this?','Just looking. Probably.','Is this the famous table?','I smell fresh cotton.','My friend sent me. Hi.','I have ten minutes and a wallet.','Do you make these yourself?','I was going to buy lunch.','Wow, a shop with legs.','Hello, tiny empire.','I only stopped to tie my shoe.','My wardrobe is a cry for help.','Okay, this looks dangerous.','Is this a line? I love lines.','I promised I would not shop today.','My dog walked me here.'],
  want:['Got the {w}?','The {w}, please.','Still got the {w}?','How much for the {w}?','I need the {w}. Need.','That {w} looked at me.','I came for the {w}.','Tell me about the {w}.','The {w}. Before I think.','Me plus the {w}. Discuss.','I dreamed about the {w}.','Quick! The {w}!','Psst. The {w}.','May I meet the {w}?','Me in the {w}. Wow.','The {w}, no onions.'],
  love:['Wait, that is all?','Yes. Yes. Yes.','Is that the real price?','My wallet is smiling.','I would hug you, but the line.','That is cheaper than my lunch!','Say it again, slowly.','Did you forget a number?','Best day since pizza day.','Take my money already!','I feel like I am stealing.','I am telling everyone.','Oh, I like it here.','Bargain! I mean, hmm, okay.','My bank just waved at me.','Blink twice if you are okay.'],
  meh:['Hmm. Fair.','Okay, that is a price.','I can live with that.','My wallet shrugged.','Fine, but I will sigh.','That is about right.','Let me pretend to think.','Not cheap. Not mean.','I have paid worse for socks.','Keep talking. Not too much.','I will skip one coffee.','Alright, alright.','My left hand says yes.','That sounds like a grown-up price.','I see where this is going.','Reasonable. Annoying, but fair.'],
  sweat:['Is it hot out here?','That is my bus money.','Easy now. Easy.','My wallet just coughed.','Do I need both my shoes?','We are climbing, huh.','I had plans for that money.','I may have to sell my bike.','Is there gold in the seams?','My eye is twitching. Ignore it.','You can stop there. Really.','Gulp.','I can hear my rent crying.','Does it also do dishes?','I am sweating on your table.','Careful. I bruise easily.'],
  mad:['I will wear a curtain. Goodbye!','My cat pays less for boxes!','For that price it should wear me!','Good day! I said good day!','I am walking away. Dramatically.','I could buy a goat for that!','Nope. Nope. Nope. Nope.','Keep it! Marry it!','I am telling my mom!','I will knit my own! Somehow!','My wallet has left without me!','Is that a price or a phone number?','I am going home to hug my money.','You had me. Then you lost me.','I only wanted to feel something!','Outrageous! Nice table, though.'],
  deal:['Deal!','Sold. To me!','Wrap it. No, I will wear it.','Pleasure doing fashion with you.','I am a new person now.','Do not tell my savings.','Mine, mine, mine.','Goodbye, old clothes.','I feel taller already.','My mirror is going to flip.','See you tomorrow. Oh no.','Keep the bag. Save a tree.','Worth it. I think. Yes!','Handshake? Fist bump? Bow?','I am walking home the long way.','Good shop. Good human.'],
  perfect:['That is every coin I had. Wow.','How did you know my limit?!','Are you reading my mind?','To the cent. Spooky.','You are good. Too good.','One more and I was gone!','I was this close to running.','My exact budget. Witchcraft!','Did my wallet talk to you?','I respect you. And fear you.','Bullseye. I hate that. Deal!','You should play chess.','Masterful. I feel robbed. Again!','Right on the edge! Thrilling!','I have bus fare left. Exactly.','Teach me your ways.']
 },
 nana:{
  hi:['Stand up straight, dear.','I brought soup and opinions.','Who ironed this? A goat?'],
  want:['The {w}. No nonsense.','Show me the {w}, dear.','The {w}. Lined? Be honest.'],
  love:['Too cheap! Respect yourself.','Silly price. Lovely child.','I will pay it and feel guilty.','You will starve, dear.'],
  meh:['Fair. I check, you know.','That is an honest price.','Hmm. Your hem says yes.'],
  sweat:['In my day that bought a cow.','I have a stick, dear.','Careful. I know where you live.','I live next door. Remember that.'],
  mad:['I will knit one out of spite!','No soup for you. Ever!','I heard you cry at films! Bye!','Shame! On you and your buttons!'],
  deal:['There. Buy a vegetable.','Good. Now eat something.','It will do. That means I love it.'],
  perfect:['Ooh, you clever little fox.','Exactly my pension treat money!','You haggle like my sister. Good.']
 },
 toby:{
  hi:['I have four dollars!','Watch this! Ow. Okay, hi.','Do you sponsor people? Like me?','I can almost do a kickflip.'],
  want:['Pro skaters wear the {w}.','Can the {w} survive gravel?','The {w}! The {w}!'],
  love:['That is allowance money! Yes!','I can still buy gum!','Is this real life?!','I am going to faint. Cool.'],
  meh:['Let me count my coins again.','Do you take buttons?','I found a coin in my shoe. So yes.'],
  sweat:['That is like nine allowances.','I would have to wash cars.','My piggy bank has a family!'],
  mad:['I will draw one on my skin!','I will be famous without you!','Rolling away! Ow! Still leaving!'],
  deal:['I will never take it off. Ever.','This adds two inches of ollie.','Mom will say wash it. No way.'],
  perfect:['That is all my birthday money!','Every coin! Even the sticky one!','Whoa. You guessed my piggy bank.']
 },
 mika:{
  hi:['Hi, you are live! Smile!','The light here is so sad. Love it.','Is this your good side? Oh no.'],
  want:['My fans picked the {w}.','The {w}. So main shelf.','The {w}. Tilt it. More.'],
  love:['Cheap AND cute? Content!','Nobody tell the comments.','I will say I discovered you.'],
  meh:['Okay, but you do my angles.','Fine, that is one sponsored smile.','It is a price. It has a vibe.'],
  sweat:['Pausing the live real quick.','The chat is typing "yikes".','That is a whole ring light!','My manager is me. I say no.'],
  mad:['Unfollowing you in real life!','One star! And a sad filter!','Cut! Cut! End the live!'],
  deal:['Unboxing in three, two...','Tagging you. You are welcome.','My closet just got a plot twist.'],
  perfect:['Clip that! Clip that right now!','The chat is losing its mind!','You ate that. I paid for it.']
 },
 zed:{
  hi:['...','Hm.','You. I have heard of you.','I look with my eyes. Mostly.'],
  want:['The {w}. Slowly.','The {w}. The rare one.','The {w}. Gold? Say gold.'],
  love:['You do not know what you have.','I will not correct you.','...oh.'],
  meh:['Expected.','Mm.','The stitching agrees.','Continue.'],
  sweat:['Rare things have limits too.','My eyebrow moved. Notice it.','Hmmmm. That is four extra Ms.'],
  mad:['I will collect silence instead.','...no.','My vault rejects you.','You broke the quiet. Goodbye.'],
  deal:['It will live behind glass.','Room 4. Shelf 2. Forever.','Good.'],
  perfect:['...respect.','I blinked. That is rare.','You saw me. Nobody sees me.']
 },
 rex:{
  hi:['Friend! Best friend! Bulk price?','I am broke. Look at my watch.','Quick chat? Quick discount?'],
  want:['The {w}. For a cousin.','I could "rescue" the {w}.','Who dumped the {w} here?'],
  love:['Terrible price! I accept! Fast!','Ouch! Robbery! Ten more, please!','Do not search it online. Deal?'],
  meh:['I will lose money. I never do.','Half? No? Worth a try.','Look, a loose thread. Discount?','My cousin sells it for a sandwich.'],
  sweat:['Whoa, leave some profit for me!','I have eleven kids. Since today.','My poor watch is crying.'],
  mad:['I will find another best friend!','You just lost Rex! Tell your kids!','No margin? No Rex!'],
  deal:['Sold! I mean, sadly, yes.','Listed online before I left.','A pleasure robbing... meeting you.'],
  perfect:['Zero profit?! Who ARE you?','You out-Rexed Rex.','I need to sit down on my stock.']
 },
 coach:{
  hi:['MORNING! It is always MORNING!','Drop and give me a discount!','Nice table! Have you squatted it?'],
  want:['Can the {w} do burpees?','Give me the {w}! And TEN!','The {w}! For CHAMPIONS!'],
  love:['THAT IS A WARM-UP PRICE!','Feel that? That is SAVING!','I could do a cartwheel! WATCH!'],
  meh:['Solid form. Keep breathing.','Good effort! B plus!','A steady price. Core tight.'],
  sweat:['I feel the burn! In my wallet!','Heavy price! Bend your knees!','My coins need a water break!'],
  mad:['LAP! Around the BLOCK! AWAY!','Even my abs said no!','That price skipped leg day!'],
  deal:['HIGH FIVE! Sorry, too strong.','TEAMWORK! Hydrate!','I will sweat in this with PRIDE!'],
  perfect:['PERSONAL BEST! For BOTH of us!','You went to the LIMIT!','No pain, no... okay, some pain!']
 },
 prof:{
  hi:['Is this the library?','Have you seen my glasses?','Ah! Lecture hall nine. No?','I left the oven on. In 1998.'],
  want:['The {w}, for science.','The {w}! Did I lose this?','Theory: the {w} suits me.'],
  love:['Statistically, a miracle!','My math says buy six. Or one.','Fascinating! I can afford it!'],
  meh:['Within the margin of error.','Plausible. Quite plausible.','Let me carry the two... yes.'],
  sweat:['That curve is rather steep.','I must cite my wallet: "ouch".','Is that the price or the year?'],
  mad:['I object! With footnotes!','Peer review says no!','I am leaving! Which way is out?'],
  deal:['Eureka! Where do my arms go?','I shall lose this with great care.','Payment! Or is this a bus ticket?'],
  perfect:['Precisely my grant money!','A flawless calculation. Bravo.','I must write a paper about you.']
 },
 dj:{
  hi:['Is it morning? Gross.','Yo. Whisper. I just woke up.','Your table has a nice hum.'],
  want:['Yo. Drop the {w}.','The {w}, for my 3 am set.','Can the {w} glow?'],
  love:['Oh, that price SLAPS.','Rewind! Say that again!','Smooth. Like butter on vinyl.'],
  meh:['Okay, decent groove.','Mid tempo. I can dance to it.','I nod. That is a yes nod.'],
  sweat:['Whoa, turn it down a bit.','Bit loud, that number.','The bass is hitting my bank.'],
  mad:['Track skipped. Bye.','Boo! I am booing! Boo!','That price killed the dance floor.'],
  deal:['And the crowd goes wild.','I will shout you out at 3 am.','Fresh cut. Literally.'],
  perfect:['THE DROP! You nailed the drop!','Perfect mix. I got goosebumps.','Encore! No wait, I am broke.']
 },
 chef:{
  hi:['You look thin. Noodles?','Sorry, I smell of garlic. Always.','Five minutes! The broth waits!'],
  want:['The {w}. Soup-proof, yes?','The {w}. For no reason!','My apron is tired. The {w}!'],
  love:['Delicious price!','I will send you dumplings!','So generous! Extra egg for you!'],
  meh:['Good. Needs a pinch less.','Balanced. Like good broth.','Mm. I taste fairness.'],
  sweat:['Too spicy! Too spicy!','That is forty bowls of noodles!','The pot is boiling over, friend.'],
  mad:['No egg for you! No egg!','Burnt! This deal is burnt!','I take back the dumplings!'],
  deal:['Chef\'s kiss! Mwah!','Come by. Bowl on the house.','I will try not to cook in it.'],
  perfect:['Seasoned to perfection!','Exactly today\'s tip jar!','You have the hands of a chef.']
 },
 goth:{
  hi:['The sun is out. My condolences.','I felt a darkness. It was shade.','Your sign is too cheerful.'],
  want:['The {w}. Black as my toast.','Got the {w} in sorrow?','I wrote a poem. "Oh, {w}."'],
  love:['I almost smiled. Tell no one.','Joy. How embarrassing.','A tiny candle lights in me.'],
  meh:['Life is expensive, then lunch.','I feel nothing. So, fine.','Acceptable, like drizzle.'],
  sweat:['Now that is truly dark.','The abyss has a price tag.','Even my poems cost less.'],
  mad:['I vanish! Where is my cape?','I shall haunt your comments.','Doom! Also, no thank you.'],
  deal:['It matches my soul. And boots.','I will wear it to stare at rain.','Beautiful. Like a closed door.'],
  perfect:['You looked into my very wallet.','Exquisite suffering. Thank you.','I felt that. In rhyme.']
 },
 biker:{
  hi:['Parked on a flower. Feel awful.','VROOM. Sorry. Hi.','Is that a kitten sticker? Aww.'],
  want:['The {w}. Extra arm room.','The {w}. Do you gift wrap?','The gang wants the {w}.'],
  love:['I am not crying. It is bugs.','You are too kind. Group hug?','That is a sweetheart price.'],
  meh:['Fair road. Smooth road.','Yeah. That rides okay.','I will allow it, buttercup.'],
  sweat:['Bumpy. Getting bumpy.','That is a new exhaust pipe!','Engine is overheating, pal.'],
  mad:['I am going home to my kittens!','VROOM! That was an angry one!','You hurt my feelings. Big ones.'],
  deal:['Gonna wear it to book club.','The gang will be so jealous.','Thanks, petal. Ride safe.'],
  perfect:['Full tank, exact change. Wow.','You drive a hard, lovely bargain.','Toughest deal since the bake sale.']
 },
 twin:{
  hi:['We are here! He is parking.','Jo says hi. I say hello.','We share a brain. My day today.'],
  want:['The {w}, please. For two.','Jo wants the {w}. Me too!','The {w}. We take turns.'],
  love:['We both said yes! First time ever!','Half each? That is nothing!','Jo is squealing. I feel it.'],
  meh:['I say yes. Jo says "hmm".','One vote yes, one vote lunch.','We will allow it. Both of us.'],
  sweat:['Jo just fainted. I sensed it.','That is two of our one wallet!','We need a twin meeting. Now.'],
  mad:['We are leaving! In two directions!','Double no! No squared!','Jo is mad too. Wherever Jo is.'],
  deal:['I get Mondays. Jo gets laundry.','Two thumbs up! One is mine.','Now we fight over who wears it.'],
  perfect:['His half, my half. To the cent!','You read BOTH our minds?','We are twice impressed.']
 },
 critic:{
  hi:['Do not mind me. Everyone does.','I came to frown. Begin.','A folding table. How brave.'],
  want:['The {w}. In silence.','The {w}. Impress me.','I came to doubt the {w}.'],
  love:['Underpriced. Like all true art.','I nearly clapped. Nearly.','Hush. Do not ruin this.'],
  meh:['It exists. So does the price.','Adequate. That is a compliment.','I shall lower one eyebrow.'],
  sweat:['Bold. Bolder than the stitching.','Is the ego included?','My pen is getting sharper.'],
  mad:['I shall review this in ALL CAPS.','Zero stars. I invented zero.','My scarf and I are leaving.'],
  deal:['I will deny I bought this.','Fine. I was moved. Slightly.','You have a future. Do not gloat.'],
  perfect:['Finally. Someone with nerve.','No notes. I ALWAYS have notes.','Precisely. How dare you.']
 },
 star:{
  hi:['Shh. I am nobody. In sequins.','Please hold on tight. Habit.','Is anyone filming? No? Phew.'],
  want:['The {w}. I am so normal.','Can I dance in the {w}?','The {w}. Exact change.'],
  love:['I could sing! I must not sing.','La la... I mean, nice price.','You are kinder than my fans.'],
  meh:['On time and on budget.','That is fair. Mind the gap.','Good rhythm, that price.'],
  sweat:['High note. Very high note.','Even my wigs cost less.','Next stop: too expensive.'],
  mad:['The show is over! Exit left!','End of the line! All off!','I will write a sad song about you!'],
  deal:['You never saw me. Kiss kiss.','I will wear it at the big one.','A star is dressed!'],
  perfect:['Standing ovation! Quietly!','You hit the note. Exactly.','Right on schedule. Chef\'s... bus.']
 }
};

const EVENTS=[
/* ---------- (a) TOBY: four dollars ---------- */
{id:'toby1',from:'toby',day:2,once:true,text:`Toby, 11, empties his pockets: $4, a button, half a cookie. "One tee, please. I'm going to be a pro skater. I start Tuesday."`,choices:[
 {t:'Give him the tee',fx:{cash:-1,fol:[6,0],flag:'toby1'},out:`He puts it on over his coat. "I owe you $4! I never forget!" Then he comes back for the cookie.`},
 {t:'Swap for the cookie',fx:{cash:-.7,hype:1,flag:'toby1'},out:`"I got it for half a cookie AND I owe $4!" he tells the whole street. Loudly. For an hour.`},
 {t:'Full price, champ',fx:{cash:1,flag:'tobyno'},out:`He pays in coins borrowed from his grandma. It takes nine minutes. You feel every one.`}]},
{id:'tobysad',from:'toby',day:6,need:'tobyno',not:'toby1',once:true,text:`Toby rolls past in a trash bag. He drew your {b} logo on it in marker. "Limited edition," he says. He is very proud of it.`,choices:[
 {t:'Give him a real one',fx:{cash:-1,fol:[10,2],flag:'toby1',unflag:'tobyno'},out:`He hugs you. He crinkles. He keeps the trash bag on under it, "for rain".`},
 {t:'Buy the trash bag',fx:{cash:-2,fol:[25,4],flag:'toby1',unflag:'tobyno'},out:`You hang it on the stall. Three people ask the price. Toby gets a real tee too. "I still owe you $4," he says.`},
 {t:'Ask him to stop',fx:{limit:4,unflag:'tobyno'},out:`The brand looks tidy again. The street feels a bit quieter. You check the trash cans twice.`}]},
{id:'toby2',from:'toby',day:8,need:'toby1',once:true,text:`Toby built a ramp from your empty boxes. "Can I jump over your stall? It is free advertising. Also I already told everyone."`,choices:[
 {t:'Let him jump',p:.55,win:{fx:{hype:3,fol:[30,5],flag:'toby2'},out:`He flies. He lands. He looks more surprised than anybody. The crowd goes bananas.`},lose:{fx:{cash:-1,fol:[20,2],flag:'toby2'},out:`He lands in the clothes rail, wearing six shirts. "New trick," he says from inside.`}},
 {t:'Build a safe ramp',fx:{time:-6,fol:[15,2],flag:'toby2'},out:`You lose some selling time and gain a real ramp. He names it Gary.`},
 {t:'Helmet, then flyers',fx:{hype:1,time:4,flag:'toby2'},out:`He hands out flyers in a huge helmet. He looks like a friendly mushroom. People stop.`}]},
{id:'toby3',from:'toby',day:14,need:'toby2',once:true,text:`The City Skate Cup costs three sales to enter. Toby offers you ten percent of his fame. "It's worth nothing now. That's how you get in cheap."`,choices:[
 {t:'Pay the fee',fx:{cash:-3,flag:'tobycup'},out:`He signs the contract in crayon. Under "job" he writes "gravity".`},
 {t:'Sew a lucky outfit',fx:{time:-8,hype:1,flag:'tobycup'},out:`You sew all morning. He raises the fee himself, selling lemonade to people who like the outfit.`},
 {t:'"Maybe next year"',fx:{cash:1,limit:4},out:`He nods and swaps his fee jar for your spare boxes. Gary the ramp gets a second floor.`}]},
{id:'toby4',from:'toby',day:24,need:'tobycup',once:true,text:`The skate final is on every screen in town. Toby rolls out in {b}, the same tee he never takes off. One wheel is wobbling.`,choices:[
 {t:'Cheer like a maniac',fx:{fol:[300,18],hype:4,flag:'tobywin'},out:`He wins! He points at his chest, at your logo, at the camera. Four million people see {b}.`},
 {t:'Run him a new wheel',fx:{time:-10,fol:[200,14],perk:true,flag:'tobywin'},out:`You slide in with a wheel. He wins by one point. The TV keeps calling you "the wheel person".`},
 {t:'Set up a stall outside',fx:{cash:5,stock:-2,fol:[120,8],flag:'tobywin'},out:`He wins! Everyone runs out wanting that tee. You sell plenty, but only hear the big moment.`}]},
{id:'toby5',from:'toby',day:29,need:'tobywin',once:true,text:`Toby puts a gold trophy on your table. Then he counts out four dollars. "For the tee," he says. "Now we're even."`,choices:[
 {t:'Frame the $4',fx:{perk:true,fol:[40,3]},out:`It hangs over your sewing machine. It is the best money you ever made, and you can never spend it.`},
 {t:'Buy noodles for two',fx:{hype:2,guest:'toby'},out:`Chef Tomo refuses to charge the champion. So you still have the $4. Toby calls that "infinite money".`},
 {t:'"Keep it. Wheel fund."',fx:{fol:[60,5]},out:`He gives it to a small kid at the skate park who has only $3. That one starts Tuesday too.`}]},

/* ---------- (b) DEX and VANTA ---------- */
{id:'dex1',from:'dex',day:3,once:true,text:`Dex sends a photo of his new shop, VANTA. "Funny story! Your sketchbook was in my bag. Along with your ideas. And your stapler."`,choices:[
 {t:'Tell the whole street',fx:{fol:[12,4],hype:1,flag:'dex1'},out:`People love a drama. Someone starts a "Free The Stapler" club. It has badges.`},
 {t:'Angry sewing',fx:{stock:2,time:-4,flag:'dex1'},out:`You sew two pieces in pure rage. The stitches are perfect. The cushion is not okay.`},
 {t:'"New phone. Who dis?"',fx:{limit:6,flag:'dex1'},out:`He types for eleven minutes, then sends one thumb. You feel ice cold and very classy.`}]},
{id:'dex2',from:'dex',day:7,need:'dex1',once:true,text:`VANTA is selling your {p}. Same cut, double the price. Dex even copied the coffee stain. He calls it "a detail".`,choices:[
 {t:'Sell "the original"',fx:{limit:8,flag:'dex2'},out:`You add a sign: WITH REAL COFFEE. People pay extra for the truth, and a faint smell.`},
 {t:'Undercut him',fx:{limit:-10,hype:3,time:5,flag:'dex2'},out:`Your prices drop and the line doubles. Across the road, Dex is pretending to dust.`},
 {t:'Plant a fake design',p:.6,win:{fx:{fol:[40,8],hype:2,flag:'dex2'},out:`He copies it by morning: a hoodie with three sleeves. VANTA calls it "the future". You call it lunch.`},lose:{fx:{fol:[5,-3],flag:'dex2'},out:`Three-sleeved hoodies are a hit. People carry snacks in the extra one. You invented it and got nothing.`}}]},
{id:'dex3',from:'dex',day:12,need:'dex2',once:true,text:`Dex posts a video: "Top 5 Saddest Stalls". You are number 1, number 2 and number 4. Number 3 is a trash can.`,choices:[
 {t:'Put it on a banner',fx:{hype:2,fol:[25,5],flag:'dex3'},out:`"VOTED NUMBER 1!" says your banner. Nobody asks what for. The trash can is a great neighbor.`},
 {t:'Post a comeback',p:.5,win:{fx:{fol:[70,12],flag:'dex3'},out:`You post one photo: him, asleep on YOUR sketchbook in class. The internet picks a side. Yours.`},lose:{fx:{fol:[0,-6],hype:1,flag:'dex3'},out:`You film a fierce speech with the camera backwards. It is four minutes of your nose hair.`}},
 {t:'Hush. Open early.',fx:{time:9,flag:'dex3'},out:`While he checks his likes, you check your cash box. The cash box is winning.`}]},
{id:'dex4',from:'dex',day:17,need:'dex3',once:true,text:`Dex wants to buy {b}. The check is huge. So is his grin. "You'd be my assistant. You'd get a lanyard."`,choices:[
 {t:'Eat the check',fx:{fol:[60,8],hype:2,flag:'dex4'},out:`You chew for a long time. Someone films it. It tastes of ink and freedom.`},
 {t:'Sell him one old idea',fx:{cash:9,fol:[0,-8],flag:'dex4'},out:`Good money, bad feeling. Fans see your idea in his window by noon, and they are not happy.`},
 {t:'Offer to buy VANTA: $4',fx:{limit:6,fol:[20,3],flag:'dex4'},out:`He laughs. Then he stops laughing. For one second he really thinks about it.`}]},
{id:'dex5',from:'dex',day:26,need:'dex4',once:true,text:`It is raining. Dex stands at your door with a wet box. Investors took VANTA. He holds out your sketchbook, wrapped in his own coat.`,choices:[
 {t:'Let him in',fx:{time:-5,stock:2,flag:'dexback'},out:`He says sorry nine times. The tenth is to the stapler. Then he picks up a needle and gets to work.`},
 {t:'Take the book, nod',fx:{perk:true,flag:'dexout'},out:`Page 1 still says "D + me, world tour". You read the whole thing twice. Great ideas. Sad pages.`},
 {t:'Hand him a broom',fx:{hype:2,flag:'dexback'},out:`He sweeps the entire street. At the end he bows. The street gives him seven out of ten.`}]},
{id:'dex6a',from:'dex',day:33,need:'dexback',once:true,text:`Dex has sewn his first honest design. He calls it "Sorry". One sleeve is a bit long. "It's reaching out," he explains.`,choices:[
 {t:'Put both names on it',fx:{gold:1,fol:[80,6],flag:'dexpal'},out:`{b} x Dex sells out in minutes. He keeps the label in his wallet, behind his bus card.`},
 {t:'Fix it together',fx:{stock:3,time:-4,flag:'dexpal'},out:`You argue about thread for an hour, just like before. It is the best hour of the month.`},
 {t:'Sell it at full price',fx:{cash:4,limit:3,flag:'dexpal'},out:`Someone buys it! Dex follows them for two streets, waving. You have to go and get him.`}]},
{id:'dex6b',from:'dex',day:33,need:'dexout',once:true,text:`A postcard from Dex. He sews buttons in his aunt's shop now. "It is honest work. I hate it. I'm good at it. I'm sorry."`,choices:[
 {t:'Write back',fx:{hype:1,fol:[30,4],flag:'dexpal'},out:`You write four pages and post one line: "Bring buttons. Bring yourself." He is there by noon.`},
 {t:'Send him the stapler',fx:{gold:1,flag:'dexpal'},out:`He sends back a jacket with one hundred perfect buttons. The last one is a tiny silver staple.`},
 {t:'Pin it to the wall',fx:{limit:5},out:`You do not answer. But you do not throw it away. That is a kind of answer.`}]},
{id:'dex7',from:'dex',day:38,need:'dexpal',once:true,text:`Dex finds the last page of the sketchbook. It is your plan for a world tour, age 12. Step 1: "Get a van." He has found a van.`,choices:[
 {t:'Sell from the van',fx:{cash:6,time:-5,fol:[60,5]},out:`It only turns left. You sell all over town, in one big circle.`},
 {t:'Paint it first',fx:{fol:[120,10],hype:2},out:`It is now the brightest thing on the road. Pigeons salute it. Step 2: "Get a map."`},
 {t:'Give it to Toby\'s crew',fx:{perk:true,fol:[40,4]},out:`Eleven kids, nine boards, one van. They write THANKS {b} on the side. Spelled right and everything.`}]},

/* ---------- (c) NANA ODETTE ---------- */
{id:'nana1',from:'nana',day:2,once:true,good:`Nana from next door holds up your seam with two fingers. "Straight stitches? You? Who helped? Sit, dear. I will teach you the hard part."`,text:`Nana from next door holds up your seam with two fingers. "Did you sew this during an earthquake, dear? Sit. I will teach you."`,choices:[
 {t:'Take the lesson',fx:{perk:true,time:-7,flag:'nana1'},out:`One hour, four insults, one new skill. She calls you "not hopeless". You nearly cry.`},
 {t:'"Wavy is the style"',p:.45,win:{fx:{limit:8,hype:1,flag:'nana1'},out:`She squints. "Ha! Cheeky." She tells the whole building that wavy is in. The building believes her.`},lose:{fx:{stock:-1,flag:'nana1'},out:`She unpicks the entire thing while looking you in the eye. "Now string is the style."`}},
 {t:'Carry her shopping',fx:{stock:2,time:-4,flag:'nana1'},out:`Six floors, nine bags, one melon. She pays you with two finished pieces. She made them on the stairs.`}]},
{id:'nana2',from:'nana',day:9,need:'nana1',once:true,text:`Nana hates noodles. She has said so for 40 years. Today she had three bowls at Chef Tomo's. "I was checking them," she says. She is pink.`,choices:[
 {t:'Tease her a bit',fx:{hype:2,limit:-3,flag:'nana2'},out:`She tells your customers about the time you cried at a yogurt ad. The crowd loves it.`},
 {t:'Book them a table',fx:{cash:-2,fol:[10,2],flag:'nana2'},out:`They talk until the chairs go up. She comes home humming. The whole building hears it.`},
 {t:'Tell the chef',fx:{guest:'chef',flag:'nana2'},out:`He drops a ladle. "The lady with the sharp needles?" He needs a nice outfit. Today. Right now.`}]},
{id:'nana3',from:'chef',day:15,need:'nana2',once:true,text:`Chef Tomo whispers, "What gift does she like? I have made a scarf. From noodles. It was a long night."`,choices:[
 {t:'"Give her real wool"',fx:{cash:-1,stock:1,flag:'nana3'},out:`She holds it to her cheek and calls him a fool. That is her second nicest word.`},
 {t:'"Noodle scarf. Do it."',p:.55,win:{fx:{fol:[50,8],flag:'nana3'},out:`She wears it. She eats it. She says it is the first gift that was both warm AND well salted.`},lose:{fx:{cash:-1,hype:1,flag:'nana3'},out:`Four pigeons get there first. Nana laughs so hard she has to sit on your stock.`}},
 {t:'"Name a soup for her"',fx:{hype:2,guest:'nana',flag:'nana3'},out:`The menu says "THE ODETTE: hot, sharp, good for you". She orders it, then sends it back twice.`}]},
{id:'nana4',from:'nana',day:21,need:'nana3',once:true,text:`Nana knits a sweater for the chef's soup pot. Somebody films it. Two million views by lunch. "What is a view?" asks Nana. "Do I feed it?"`,choices:[
 {t:'Sell pot sweaters',fx:{cash:7,time:-8,flag:'nana4'},out:`You sell every one. Kitchens everywhere look cozy and a little bit silly.`},
 {t:'Give her your account',fx:{fol:[200,16],limit:-5,flag:'nana4'},out:`She replies to every single comment. Mostly "sit up straight" and "eat something". They adore her.`},
 {t:'Do a Nana drop',fx:{gold:1,hype:3,flag:'nana4'},out:`The label says "MADE WITH LOVE AND COMPLAINTS". People line up around the corner.`}]},
{id:'nana5',from:'nana',day:31,need:'nana4',once:true,text:`Nana and Chef Tomo are getting married! She wants you to make her outfit. "Nothing silly. Pockets, dear. Big ones. For my knitting. And cake."`,choices:[
 {t:'Make it, all morning',fx:{time:-10,gold:2,fol:[60,5]},out:`She turns once in front of the mirror. "Not hopeless at all," she says. You both get something in your eye.`},
 {t:'Aprons for all guests',fx:{cash:-3,fol:[150,10],perk:true},out:`Ninety guests in {b} aprons. Nana knits during the speeches. The cake wears a tiny sweater.`},
 {t:'Ask Mr. Grub to help',fx:{hype:3,stock:3},out:`He measures her in silence, then sews till dawn. It fits like a hug. He cries on the hem. "Dust," he says.`}]},

/* ---------- (d) MR. GRUB ---------- */
{id:'grub1',from:'grub',day:6,once:true,text:`Mr. Grub is back, about "the noise". He picks up a piece and stares at the hem. "Uneven," he says. His eyes go wet. "Onions," he adds.`,choices:[
 {t:'"Do you sew, sir?"',fx:{hype:1,flag:'grub1'},out:`"NO," he says, far too fast. Then he fixes your collar without looking at it. Perfectly.`},
 {t:'"What onions?"',fx:{limit:6,flag:'grub1'},out:`He stands there looking for an onion. For four minutes. Customers think he is a very strict fan.`},
 {t:'Redo the hem',fx:{time:-5,stock:1,flag:'grub1'},out:`He watches every stitch and breathes out at the end. "Less terrible." He leaves you a spare needle.`}]},
{id:'grub2',from:null,day:11,need:'grub1',once:true,text:`Behind the boiler you find an old painted sign: GRUB AND SON, FINE TAILORS. Someone has kept it very, very clean.`,choices:[
 {t:'Ask him about it',fx:{perk:true,time:-5,flag:'grub2'},out:`"It was my father's shop. Rent went up." He hears himself say it. He goes quiet for a while.`},
 {t:'Hang it by the door',p:.5,win:{fx:{hype:3,fol:[25,4],flag:'grub2'},out:`He stops. He touches the G. Then he moves it one finger to the left. "Now it is straight."`},lose:{fx:{cash:-1,flag:'grub2'},out:`He takes it down and charges you a "sign fee". That night you hear him polishing it.`}},
 {t:'Quietly put it back',fx:{stock:2,flag:'grub2'},out:`Next day there are two finished pieces by your door. No note. The hems are unreal.`}]},
{id:'grub3',from:'grub',day:18,need:'grub2',once:true,text:`Midnight. A noise. Mr. Grub is at your table in slippers, fixing your crooked seams by candle. "Inspection," he says.`,choices:[
 {t:'Make him tea',fx:{stock:3,time:-4,flag:'grub3'},out:`He takes six sugars. You sew side by side until the birds start. He knows a joke. One. It is about buttons.`},
 {t:'Charge HIM rent',fx:{cash:3,flag:'grub3'},out:`He stares. Then he pays, in exact coins, and asks for a receipt. He has never looked so happy.`},
 {t:'Pretend to be asleep',fx:{gold:1,flag:'grub3'},out:`You snore. He hums. In the morning one piece shines on the table like it won something.`}]},
{id:'grub4',from:'grub',day:27,need:'grub3',once:true,text:`Mr. Grub opens a velvet box: his father's scissors. "I have not cut cloth in 30 years." His hands are shaking.`,choices:[
 {t:'Cut it together',fx:{gold:1,time:-6,hype:1,flag:'grub4'},out:`Four hands, one long clean cut. He laughs out loud. Several neighbors call to report a strange noise.`},
 {t:'Let him do it alone',p:.6,win:{fx:{gold:2,flag:'grub4'},out:`Snip. He stands taller. The coat he makes could stop traffic. It does. A bus driver claps.`},lose:{fx:{stock:1,fol:[30,4],flag:'grub4'},out:`It was meant to be a coat. It is a vest for a cat. The cat is thrilled. So, in the end, is he.`}},
 {t:'Open a repair stand',fx:{cash:5,limit:-4,flag:'grub4'},out:`"NO FIX, NO FEE, NO CHATTING," says his sign. The line is huge. He chats to every one of them.`}]},
{id:'grub5',from:'grub',day:36,need:'grub4',once:true,text:`Mr. Grub slides a paper under your door. Your stomach drops. It is not a rent notice. It is his job application.`,choices:[
 {t:'"You start Saturday"',fx:{perk:true,stock:2},out:`Under "strengths" he wrote "hems". Under "weakness" he wrote "being a landlord". Hired.`},
 {t:'Interview him first',fx:{hype:2,fol:[50,5]},out:`"Where do you see yourself in five years?" He looks at the old sign. "Behind a table," he says. "This one."`},
 {t:'Slide back a contract',fx:{limit:6,cash:2},out:`Your clause 4 says "Friday, or else". He reads it and smiles. "That hurts," he says. "Lovely wording."`}]},

/* ---------- (e) THE MASK ---------- */
{id:'star1',from:'star',day:8,once:true,text:`Someone in a sequin mask buys a {p}. Exact change. "Hold on tight," they say and leave. You were not even moving.`,choices:[
 {t:'Hum the number 1 hit',fx:{guest:'star',hype:1,flag:'star1'},out:`They hum the high part back without thinking. Then they gasp and hide behind a lamp post. A thin one.`},
 {t:'Ask for a selfie',fx:{fol:[35,6],flag:'star1'},out:`The photo is 90 percent sequin. Fans zoom in for days. One spots a tiny bus on their keychain.`},
 {t:'Act like it\'s normal',fx:{cash:2,flag:'star1'},out:`"Thank you for not screaming," they whisper. The tip is large. The mask winks. How does a mask wink?`}]},
{id:'star2',from:null,day:13,need:'star1',once:true,text:`A gossip page offers five sales for the masked star's real name. You know two things: they pay in exact change and say "hold on tight".`,choices:[
 {t:'Keep the secret',fx:{limit:4,fol:[10,2],flag:'star2'},out:`Next day there is a rose on your table and a day ticket for the number 9 bus. Odd. Nice, but odd.`},
 {t:'Sell them a silly lie',p:.6,win:{fx:{cash:4,hype:1,flag:'star2'},out:`You say it is a very tall cat. They print it. The Mask sends you a card with a paw print on it.`},lose:{fx:{cash:-1,fol:[0,-5],flag:'star2'},out:`You panic and say "Greg". Every Greg in town now has a crowd outside. You bake a lot of sorry cakes.`}},
 {t:'Sell the clues',fx:{cash:5,flag:'starsold'},out:`Easy money. That night the bus stop is full of cameras, and nobody hums on the way home.`}]},
{id:'starsad',from:'star',day:16,need:'starsold',once:true,text:`The Mask sits on your doorstep. "They follow me to work now. I only sing because nobody knows it's me." The sequins look tired.`,choices:[
 {t:'Make 100 masks',fx:{cash:-4,fol:[90,9],flag:'star2',unflag:'starsold'},out:`By noon the whole street is The Mask. The cameras go home dizzy. One of you is humming.`},
 {t:'Give the money back',fx:{cash:-5,hype:2,flag:'star2',unflag:'starsold'},out:`You also confess. A long silence. "You sold me for five shirts?" Then a giggle. "I'm worth at least seven."`},
 {t:'"Fame is like that"',fx:{limit:3,unflag:'starsold'},out:`The Mask nods and walks off slowly. The number 1 song this week is called "Five Shirts". Ouch.`}]},
{id:'star3',from:'star',day:19,need:'star2',once:true,text:`The Mask needs a stage jacket mended before tonight. In the pocket: a roll of bus tickets, a whistle and a very sensible sandwich.`,choices:[
 {t:'Mend it, ask nothing',fx:{cash:4,time:-6,flag:'star3'},out:`"You saw the sandwich," they say. "I saw nothing," you say. "It's egg," they say. A bond is formed.`},
 {t:'Hide your label in it',p:.6,win:{fx:{fol:[110,10],flag:'star3'},out:`Halfway through the big dance the jacket flips open. There it is, forty feet tall on the screens.`},lose:{fx:{fol:[10,1],hype:1,flag:'star3'},out:`It itches. The big slow song becomes a very fast dance. The crowd loves it. The Mask does not.`}},
 {t:'Ask about the whistle',fx:{perk:true,flag:'star3'},out:`"For when they stand past the yellow line." They freeze. "I have said too much." They leave. By bus.`}]},
{id:'star4',from:null,day:25,need:'star3',once:true,text:`You take the number 9 bus home. The driver hums the number 1 song and hits every high note. "Hold on tight," she says. Oh. OH.`,choices:[
 {t:'Give a tiny nod',fx:{gold:1,flag:'star4'},out:`She sees you in the mirror and nods back. The bus gets every green light on the way home.`},
 {t:'Sing the next line',fx:{hype:3,fol:[40,3],flag:'star4'},out:`The whole bus joins in. Best trip ever. Nobody works it out except you. And a dog.`},
 {t:'Leave a note and a tee',fx:{cash:-1,perk:true,flag:'star4'},out:`The note says: "Seat 4 is a fan." Next morning the bus waits for you. Buses never wait.`}]},
{id:'star5',from:'star',day:34,need:'star4',once:true,text:`Tonight The Mask plays the stadium. "I want to wear {b}. And I might take the mask off. Should I?"`,choices:[
 {t:'"Show them the driver"',fx:{fol:[350,18],hype:3},out:`Off comes the mask. Silence. Then route 9 stands up as one and roars. She still works Mondays.`},
 {t:'"Keep the magic"',fx:{fol:[150,8],gold:2},out:`She keeps it on and bows. In row 1, eleven bus drivers wink at once. Two secrets are safe with you.`},
 {t:'"Ask your passengers"',fx:{cash:6,fol:[200,10]},out:`Seat 4, seat 9 and the dog all vote. She unmasks for one song only. People cry in the snack line.`}]},

/* ---------- (f) THE GOLD THREAD ---------- */
{id:'thread1',from:null,day:4,once:true,text:`A letter with no stamp. Inside: one gold thread and four words in lovely old writing. "Not yet. Keep sewing." Signed, M.`,choices:[
 {t:'Sew it into a piece',fx:{gold:1,flag:'thread1'},out:`The needle feels warm. The piece almost sews itself. You check for wires. No wires.`},
 {t:'Show it to Nana',fx:{perk:true,time:-5,flag:'thread1'},out:`She goes quiet, which is scary. "I have not seen that gold since I was your size," she says.`},
 {t:'Tail the mail carrier',fx:{hype:2,flag:'thread1'},out:`He has never seen it before. He does have a great bag, though. You sell him a badge for it.`}]},
{id:'thread2',from:null,day:10,need:'thread1',once:true,text:`A second letter. "The first stitch was made where the pigeons sleep and it is always ten past four. M."`,choices:[
 {t:'Climb the clock tower',fx:{time:-9,gold:1,flag:'thread2'},out:`The clock is broken: ten past four. Behind it sits a tiny brass key, and 60 annoyed pigeons.`},
 {t:'Bribe the pigeons',p:.5,win:{fx:{hype:2,fol:[15,3],flag:'thread2'},out:`One bun later, a pigeon drops a brass key on your head. The others salute. You live with pigeons now.`},lose:{fx:{cash:-1,flag:'thread2'},out:`They take the bun, your hat and your dignity. Later a key comes down the chimney, with a rude feather.`}},
 {t:'Ask the clock keeper',fx:{cash:-1,time:3,flag:'thread2'},out:`Nobody has asked her anything since 1987. You get a brass key, two cakes and her entire life story.`}]},
{id:'thread3',from:null,day:16,need:'thread2',once:true,text:`The brass key has a tag: "M.M. 1931. Do not tell the family." Who in this town would know an M.M.?`,choices:[
 {t:'Ask Madame Moreau',fx:{limit:7,flag:'thread3'},out:`She drops her teacup. "Mathilde Moreau. My aunt. She ran off to sew for ORDINARY people." She looks jealous.`},
 {t:'Ask Mr. Grub',fx:{stock:2,flag:'thread3'},out:`"She taught my father," he says softly. "Her door is under the old theater. Bring a flashlight. And manners."`},
 {t:'Try every lock in town',p:.4,win:{fx:{cash:5,fol:[20,3],flag:'thread3'},out:`Lock 212 is a forgotten box of buttons worth a fortune. Lock 213 says THEATER. It clicks.`},lose:{fx:{time:-7,hype:1,flag:'thread3'},out:`You open a stranger's shed. He is lovely about it. He points you to the old theater and gives you a pumpkin.`}}]},
{id:'thread4',from:null,day:23,need:'thread3',once:true,text:`Under the theater stands a sewing machine beneath a sheet, black and gold. It is humming. It is not plugged in.`,choices:[
 {t:'Sew one piece on it',fx:{gold:2,flag:'thread4'},out:`It finishes before you do, then rings a little bell. You say thank you. It feels rude not to.`},
 {t:'Carry it home',fx:{cash:-2,perk:true,flag:'thread4'},out:`Big Lou lifts it with one arm and calls it "ma'am". It purrs all the way up the stairs.`},
 {t:'Open the drawer',fx:{fol:[70,8],stock:2,flag:'thread4'},out:`A photo, 1931: a woman, a folding table, a line around the block. Her sign says "PAY WHAT IS FAIR".`}]},
{id:'thread5',from:null,day:30,need:'thread4',once:true,text:`The machine stops humming. A last letter: "She sews only for people who share. One gold thread left. Choose well. M."`,choices:[
 {t:'Teach the street kids',fx:{time:-8,perk:true,fol:[50,5],flag:'thread5'},out:`Nine kids, nine needles, thirty bandages. The machine hums so loudly that the lamp dances.`},
 {t:'Give free repairs',fx:{cash:-4,fol:[160,12],flag:'thread5'},out:`People bring torn coats and leave with stories. The bell rings all day. Nobody touched the bell.`},
 {t:'Use it yourself',fx:{gold:3,flag:'thread5'},out:`Three perfect pieces. Then it is silent. You pat it and say sorry. One tiny hum. It is thinking about it.`}]},
{id:'thread6',from:null,day:39,need:'thread5',once:true,text:`Across town, somebody new has set up a tiny stall. Crooked seams. Big ideas. Shaking hands. In your drawer: one gold thread.`,choices:[
 {t:'Slip a secret letter',fx:{perk:true,gold:1},out:`"Not yet. Keep sewing." You sign it with one letter. Under the theater a little bell rings.`},
 {t:'Buy their first piece',fx:{cash:-1,fol:[80,6],gold:1},out:`One sleeve is longer than the other. You pay full price. You wear it home the long way.`},
 {t:'Share your corner',fx:{limit:-5,hype:4,perk:true},out:`Two tables, twice the noise. They ask who taught you. "Everyone," you say. "Mostly by shouting."`}]},

/* ---------- ONE-OFF STORIES ---------- */
{id:'twins1',from:'twin',day:4,maxDay:20,once:true,text:`The twins both want the last {p}. "Jo saw it first," says Bo. "Bo saw it louder," says Jo. A crowd is forming.`,choices:[
 {t:'Cut it in half',p:.5,win:{fx:{fol:[30,6],hype:2},out:`They wear half each and must stand together to look dressed. By noon, half-shirts are a thing.`},lose:{fx:{cash:-1,hype:1},out:`Both now own a very bad scarf. They agree on something at last: you.`}},
 {t:'Hold an auction',fx:{cash:2,fol:[0,-2]},out:`They bid against each other with the same wallet. It takes them far too long to notice.`},
 {t:'Sew a second one, fast',fx:{time:-6,fol:[15,3],guest:'twin'},out:`Identical! They swap them eleven times and now nobody knows whose is whose.`}]},
{id:'goth1',from:'goth',day:5,maxDay:22,once:true,text:`Raven wants a black tee. You show her black. "Blacker." You show her blacker. "That is basically yellow," she sighs.`,choices:[
 {t:'Dye it nine times',fx:{time:-6,gold:1},out:`It is so dark that a moth flies in and does not come out. Raven whispers, "Finally."`},
 {t:'Turn off the lights',p:.6,win:{fx:{cash:3,hype:1},out:`"Perfect," she says in the dark and pays double. She never does turn the lights back on.`},lose:{fx:{stock:-1,fol:[10,1]},out:`She walks into the rail. She writes a poem about it. You are the villain. It is quite a good poem.`}},
 {t:'Trade it for a poem',fx:{cash:-1,fol:[20,5]},out:`"Roses are gray, violets are gray." You print it on the bags. People collect the bags.`}]},
{id:'biker1',from:'biker',day:7,maxDay:26,once:true,text:`Big Lou's gang, the Iron Kittens, need twelve matching jackets by tonight. "Scary ones," he says. "But with the kitten smiling."`,choices:[
 {t:'Sew all night',fx:{cash:6,time:-10},out:`Twelve huge bikers twirl in the street, saying "ooh". You sleep standing up like a horse.`},
 {t:'Iron-on kittens',p:.5,win:{fx:{cash:5,hype:2},out:`They stick beautifully. Lou pats each one on the nose. The gang rides off, purring.`},lose:{fx:{cash:1,fol:[25,4]},out:`At 60 miles an hour the kittens fly off, one by one. The town finds smiling kittens for weeks.`}},
 {t:'Teach them to sew',fx:{perk:true,limit:-4},out:`Twelve thimbles, all too small. They meet every Thursday now. There is a cookie schedule.`}]},
{id:'prof1',from:'prof',day:9,maxDay:28,once:true,text:`Professor Plume left a wallet on your table. Inside: a lot of cash, a sock and a note saying "Do not lose this again".`,choices:[
 {t:'Run after him',fx:{time:-6,fol:[20,4],perk:true},out:`He thanks you, then hands you his keys by mistake. You run after him again. He gives you a brilliant tip.`},
 {t:'Wait. He\'ll be back',p:.65,win:{fx:{cash:2,guest:'prof'},out:`He returns in an hour, looking for his umbrella. You swap. He leaves the umbrella. It never ends.`},lose:{fx:{time:-4,fol:[0,-2]},out:`He reports the wallet stolen, then remembers he owns only one, then forgets why he came. Long day.`}},
 {t:'Keep just the sock',fx:{hype:2,stock:1},out:`You return the money. The sock pattern becomes your next lining. It is a very good sock.`}]},
{id:'zed1',from:'zed',day:10,maxDay:30,once:true,text:`Zed has visited every day and never spoken. Today he leans in, looks both ways, and says his first word to you. "More."`,choices:[
 {t:'Show him the best',fx:{guest:'zed',gold:1},out:`He puts on white gloves. Then a second pair, over the gloves. This is getting serious.`},
 {t:'"More what?"',fx:{limit:7,hype:1},out:`He closes his eyes, hurt. The line decides you are deep and mysterious. Prices feel different now.`},
 {t:'Answer: "Less."',p:.5,win:{fx:{cash:5},out:`A tiny smile. He buys an empty hanger for five times the price. He says it is your best work.`},lose:{fx:{hype:1},out:`He nods, sits down on the floor and stays there until closing. People think he is for sale.`}}]},
{id:'kloud1',from:'kloud',day:13,maxDay:16,once:true,text:`KLOUD roll up in matching silver coats. "We rated your street. Two out of ten. The trash can has better energy." The can again!`,choices:[
 {t:'Sell them the can',p:.55,win:{fx:{cash:5,fol:[30,4]},out:`You sign it. They pay. They carry it off like a crown. The street is cleaner AND richer.`},lose:{fx:{hype:1,fol:[10,2]},out:`They nearly buy it. Then it rolls away downhill. You all watch in silence. "Iconic," they say.`}},
 {t:'Rate them back',fx:{hype:3,limit:-3},out:`"Coats: nine. Manners: loading." The crowd goes "ooooh" for a full minute.`},
 {t:'Offer them a chair',fx:{fol:[45,6],time:-4},out:`They sit. They relax. One admits the coats are really hot. You bring water. They post about it, crying.`}]},
{id:'critic1',from:'critic',day:14,maxDay:32,once:true,text:`Ms. Vale's review is out. One word: "Brave." Nobody knows if that is good. Your phone will not stop buzzing.`,choices:[
 {t:'Print BRAVE on tees',fx:{cash:4,fol:[20,3]},out:`Firefighters buy ten. Ms. Vale buys one in a big hat and denies it for years.`},
 {t:'Ask what she meant',p:.45,win:{fx:{perk:true,guest:'critic'},out:`"It means I was wrong about you," she says. "Do not make me say it twice." She is coming by today.`},lose:{fx:{fol:[0,-4],limit:4},out:`She updates it: "Brave. Needy." But people do pay more for clothes that make critics talk.`}},
 {t:'Review HER coat',fx:{fol:[50,8],hype:1},out:`"Coat: lovely. Inside: probably a person." The town gasps. She frames it. It hangs in her bathroom.`}]},
{id:'tattoo',from:null,day:16,once:true,text:`A fan got your logo tattooed on their arm. Huge. It is beautiful. It is also spelled wrong.`,choices:[
 {t:'Change YOUR spelling',fx:{fol:[60,9],stock:-1},out:`You release one drop with the wrong spelling. The fan weeps with joy. So does your label maker.`},
 {t:'Sew them a sleeve',fx:{cash:-1,hype:2,limit:3},out:`One long, elegant sleeve. Just one. By evening six people want "the single sleeve look".`},
 {t:'Say it looks perfect',fx:{fol:[25,3],guest:'biker'},out:`Big Lou overhears and rolls up his jacket. His says "MOMM". He hugs the fan. It is a whole thing.`}]},
{id:'moreau1',from:'moreau',day:18,maxDay:21,once:true,text:`Madame Moreau invites you to tea. The cup costs more than your room. "Tell me, child. What is... a hoodie?"`,choices:[
 {t:'Put one on her',p:.5,win:{fx:{fol:[90,8],limit:6},out:`She puts the hood up. She pulls the strings. "Leave me," she whispers. "I need a moment with it."`},lose:{fx:{cash:-2,hype:2},out:`It catches her tiny hat, then the tea, then the curtain. The curtain was from 1802. You run.`}},
 {t:'Learn her old tricks',fx:{perk:true,time:-7},out:`She shows you an invisible hem, then slaps your hand away. "Now forget it." You do not forget it.`},
 {t:'Pocket a sugar cube',fx:{gold:1,limit:-3},out:`It is not sugar. It is a pearl button. It looks amazing on your next piece. You feel only a bit bad.`}]},
{id:'school',from:null,day:20,maxDay:38,once:true,text:`The local school wants new uniforms. The budget is tiny. The kids are begging. The principal likes brown.`,choices:[
 {t:'Do it at cost',fx:{fol:[110,8],time:-6},out:`Four hundred kids wear {b} every day. Lateness drops. Nobody can explain it. The principal has two.`},
 {t:'Do it in brown',fx:{cash:6,fol:[0,-5]},out:`Paid in full. The kids look like a field of potatoes. They know your name. They will remember.`},
 {t:'Let the kids design it',p:.5,win:{fx:{fol:[180,10],hype:2},out:`A cape, nine pockets, a small flag. It wins a prize. The principal keeps the cape on at home.`},lose:{fx:{cash:-2,fol:[60,4]},out:`Four hundred kids, four hundred dragons. You run out of green thread in the entire city.`}}]},
{id:'mega1',from:null,day:22,maxDay:25,once:true,text:`A man in a fake mustache is measuring your {p} with a ruler. His badge says MEGA MART. He has covered it with one finger.`,choices:[
 {t:'Measure him back',fx:{hype:2,fol:[25,3]},out:`You circle each other with rulers. A crowd claps along. He leaves in a hurry, one mustache lighter.`},
 {t:'Give him wrong sizes',p:.6,win:{fx:{fol:[90,9],limit:5},out:`Mega Mart prints 10,000 pieces sized for a giraffe. The zoo sends a thank you card.`},lose:{fx:{limit:-5,cash:2},out:`Huge shirts sell like mad as tents. Mr. Mega sends you a fruit basket. It is a copy of a nicer one.`}},
 {t:'Offer him a job',fx:{stock:3,cash:-2},out:`"Nobody ever asked me that," he says, and the mustache falls off. He sews beautifully. His name is Colin.`}]},
{id:'tv',from:null,day:25,loc:[1,4],once:true,text:`The morning TV show wants you live in five minutes. The host asks, "So what is {b} really about?" Millions are watching.`,choices:[
 {t:'Tell the true story',fx:{fol:[180,12],limit:-4},out:`The needle, the rent, the $60. The host cries. The weather man cries. The forecast is "sorry, one moment".`},
 {t:'Dance instead',p:.45,win:{fx:{fol:[320,16],hype:3},out:`It is an awful dance. It is everywhere by lunch. Grandparents are doing it. Surgeons are doing it.`},lose:{fx:{cash:-3,fol:[90,5]},out:`You dance into the set, and the set falls on the cook. The omelette survives. You pay for the wall.`}},
 {t:'Name a price, live',fx:{cash:8,fol:[0,-3]},out:`"Everything I have, right now, go!" Phones melt. A few fans say it felt like an ad. It was.`}]},
{id:'mega2',from:'mega',day:28,once:true,text:`Mr. Mega offers a deal. One million {b} shirts, made in a day. "They last about a week," he says proudly. "Then people buy more!"`,choices:[
 {t:'"No. Ours last."',fx:{limit:9,fol:[90,6]},out:`You print it on the bags: OURS LAST. He copies the bags. His bags fall apart.`},
 {t:'Take the money',fx:{cash:14,fol:[0,-15]},out:`It is a mountain of cash. By Friday a sleeve falls off in the street. It has your name on it.`},
 {t:'Tour his factory',fx:{perk:true,time:-6},out:`You learn how he goes so fast. You also teach 300 workers a proper hem. He has no idea what you did.`}]},
{id:'mayor',from:null,day:31,once:true,text:`The mayor will open the new bridge wearing {b}. The ribbon is ready. The pants are not. They split. All the way.`,choices:[
 {t:'Emergency stitching',p:.6,win:{fx:{fol:[140,9],cash:4},out:`Eleven seconds, one needle, zero screams. You get a medal shaped like a safety pin.`},lose:{fx:{fol:[100,5],cash:-2},out:`You sew the mayor to the ribbon. The speech is long. The scissors solve two problems at once.`}},
 {t:'Give away your scarf',fx:{hype:3,stock:-1},out:`The mayor ties it round like a sash. "A bold new look," says the paper. Everyone comes for sashes.`},
 {t:'Look away politely',fx:{limit:6},out:`Everyone else takes photos. You do not. The mayor remembers, and sends very rich friends.`}]},
{id:'museum',from:null,day:35,once:true,text:`The city museum wants the very first thing you ever sewed. One arm hole is sewn shut. You used to tell people it was a hat.`,choices:[
 {t:'Lend it, as it is',fx:{fol:[200,10],limit:4},out:`The sign says "First Try". Kids stand there for ages. Then they go home and make something wonky.`},
 {t:'Sell it to Zed',fx:{cash:12,guest:'zed'},out:`He looks at the shut arm hole for an hour. "Perfect," he says, and one tear lands on a glove.`},
 {t:'Secretly fix it first',p:.35,win:{fx:{gold:2,fol:[60,4]},out:`Nobody notices, except Nana, who taps the glass. "I liked the hat," she says.`},lose:{fx:{fol:[0,-5],hype:2},out:`Alarms. Lasers. You, on the news, holding a needle. "It was MY hat!" you shout.`}}]},

/* ---------- REPEATABLE STREET LIFE ---------- */
{id:'rain',from:null,day:3,once:false,text:`The sky is the color of an old sock. It could pour. It could pass. The pigeons have put on serious faces.`,choices:[
 {t:'Set up anyway',p:.5,win:{fx:{hype:2,time:6},out:`Sun! You are the only stall on the street, and you look like a genius.`},lose:{fx:{stock:-1,hype:1},out:`It rains sideways. One piece floats away with real confidence. Three soaked fans clap.`}},
 {t:'Move under the bridge',fx:{time:-6,limit:6},out:`Dry and echoey. Your prices sound very important in here.`},
 {t:'Sell warm and cheap',fx:{limit:-8,hype:3},out:`"RAIN SALE!" Wet people are not picky. The line steams gently.`}]},
{id:'rexbulk',from:'rex',day:4,once:false,text:`Rex wants to buy a whole box, cash, right now, no questions. He is already carrying the box.`,choices:[
 {t:'Take the bulk deal',fx:{cash:3,stock:-2,time:-3},out:`He counts the money twice and winks three times. You check your watch. You still have a watch.`},
 {t:'Make him haggle',fx:{hype:2,guest:'rex'},out:`He faints, begs and shows you a photo of a sad dog. Free theater! He will be back later.`},
 {t:'Sell him an empty box',p:.4,win:{fx:{cash:3},out:`He does not check. He sells it on for double. Everyone is somehow happy.`},lose:{fx:{cash:-1,limit:3},out:`He shakes it. Silence. He makes you buy the box back. Honestly, you had to respect it.`}}]},
{id:'busker',from:null,day:3,once:false,text:`A street musician wants the spot next to your stall. He plays one song. Only one. On a very old trumpet.`,choices:[
 {t:'Let him play',p:.55,win:{fx:{hype:3},out:`It is a banger. People dance over and forget to leave.`},lose:{fx:{hype:1,time:-5},out:`It is the sad one. Two customers call their moms. It takes a while.`}},
 {t:'Pay him to move',fx:{cash:-1,limit:5},out:`He moves next to a rival stall. Best money you ever spent. You can hear them not enjoying it.`},
 {t:'Swap a shirt for quiet',fx:{stock:-1,fol:[12,3]},out:`He puts it on, takes a bow and tells every crowd in town who dressed him.`}]},
{id:'mikafree',from:'mika',day:5,once:false,text:`Mika wants a free {p} for a post on Fitly. Mika also wants your chair, your sandwich and "a bit of wind for the hair".`,choices:[
 {t:'Give it all',fx:{cash:-1,time:-4,fol:[20,7]},out:`You fan with a pizza box for ten minutes. The photo is stunning. You are in it, sweating.`},
 {t:'"Full price, star"',p:.5,win:{fx:{cash:1,fol:[10,3],guest:'mika'},out:`"Nobody says no to me," gasps Mika. "I love it here." Mika will be back today.`},lose:{fx:{fol:[0,-4],limit:3},out:`Mika posts a photo of the sandwich instead. The sandwich gets more likes than you ever did.`}},
 {t:'Offer the sandwich',fx:{fol:[8,2],hype:1},out:`"Is this brand lunch?" asks the comment section. A few people come over just to smell it.`}]},
{id:'power',from:null,day:6,once:false,text:`Power is out! The whole street goes dark. Somewhere a man shouts "I was winning!" You have candles and a bad idea.`,choices:[
 {t:'Candle-lit drop',fx:{limit:7,time:-4},out:`Everyone looks richer by candle. Everyone pays like it, too.`},
 {t:'Glow-in-the-dark tape',p:.55,win:{fx:{hype:3,fol:[15,4]},out:`Your stall is the only thing anyone can see. Like moths, but with money.`},lose:{fx:{stock:-1,hype:1},out:`You tape a customer by mistake. They glow for a week and send you daily updates.`}},
 {t:'Sew quietly instead',fx:{stock:2,time:-6},out:`By feel, in the dark. Two pieces done. One has a sock in it. Bonus sock.`}]},
{id:'pigeon',from:null,day:4,once:false,text:`A pigeon has built a nest in your best box. It looks at you as if YOU are late with the rent.`,choices:[
 {t:'Let it stay',fx:{hype:2,stock:-1},out:`It coos at customers and gives them a look when they haggle. Best staff you ever had.`},
 {t:'Move it gently',p:.6,win:{fx:{time:4,cash:1},out:`Under the nest you find coins, a ring pull and somebody's shopping list. Tidy little business.`},lose:{fx:{time:-5,limit:3},out:`It brings friends. You sell the rest of the day in a hat. Honestly, the hat suits you.`}},
 {t:'Make it the mascot',fx:{fol:[15,4],limit:-3},out:`You give it a tiny {b} vest. It is now more popular than you, and it knows.`}]},
{id:'fabric',from:null,day:7,once:false,text:`The mill has cheap fabric today. "Slightly" the wrong color. It is the color of a panicking lime.`,choices:[
 {t:'Buy the lime',p:.5,win:{fx:{stock:3,hype:1},out:`Lime is in! Nobody knows why! Do not ask questions! Sell! Sell!`},lose:{fx:{cash:-1,stock:1},out:`You can see it with your eyes closed. One person buys it. For hunting season.`}},
 {t:'Pay for the good stuff',fx:{cash:-2,limit:9},out:`It feels like a cloud that went to a good school. Customers keep petting your sleeve by accident.`},
 {t:'Patch old scraps',fx:{time:-5,stock:2},out:`Every piece is different. You call it "one of one". It sounds much better than "bits".`}]},
{id:'loudstall',from:null,day:5,once:false,text:`A new stall opens right beside you. They shout "ONE DOLLAR SOCKS!" every nine seconds. It is an extremely good shout.`,choices:[
 {t:'Shout louder',p:.5,win:{fx:{hype:3},out:`You both get louder until a dog joins in. A crowd comes to see who wins. The dog wins. You sell.`},lose:{fx:{time:-5,hype:1},out:`Your voice breaks into a squeak. You sell by mime until noon. The mime is popular.`}},
 {t:'Team up: socks + tops',fx:{limit:-5,time:7,cash:1},out:`Whole outfits, one stop! You also learn the shout. You cannot stop doing the shout.`},
 {t:'Whisper mysteriously',fx:{limit:7,hype:1},out:`People lean in. "What did they say?" Leaning people buy things. That is science.`}]},
{id:'coachteam',from:'coach',day:6,once:false,text:`Coach Bruna needs gear for her whole class by TODAY. She wants a team discount. She is doing push-ups while she asks.`,choices:[
 {t:'Give the discount',fx:{cash:3,stock:-1,time:-4},out:`"THAT is TEAMWORK!" The class cheers. Your ears ring for a while.`},
 {t:'Beat her at push-ups',p:.35,win:{fx:{cash:5,hype:2},out:`Eleven! You did eleven! She pays full price and salutes. You cannot feel your arms.`},lose:{fx:{hype:2,time:-5},out:`You did one. It was a long one. People came to watch and stayed to shop.`}},
 {t:'"Send them one by one"',fx:{guest:'coach',time:5},out:`They jog over in a perfect line. Most organized line you ever saw.`}]},
{id:'cat',from:null,day:3,once:false,text:`A cat is asleep on your fabric. Right in the middle. It has a face like a tiny king. You need that fabric.`,choices:[
 {t:'Cut around the cat',fx:{stock:1,hype:1},out:`You now own a shirt with a cat-shaped hole. It is, somehow, the first one to sell.`},
 {t:'Wait for it to wake',fx:{time:-6,fol:[12,5]},out:`You post it while you wait. The internet drops everything. It is a very good cat.`},
 {t:'Bribe it with tuna',p:.6,win:{fx:{time:5,hype:1},out:`It moves to the stall and lies on the price tags. People pay without asking. They daren't.`},lose:{fx:{cash:-1,hype:2},out:`Now there are nine cats. You run a cat shop that also has clothes. Business is confusing but good.`}}]},
{id:'typo',from:null,day:8,once:false,text:`The new labels are here! There are 500 of them. They all say MADE WITH GLOVE.`,choices:[
 {t:'Use them. Commit.',p:.55,win:{fx:{fol:[20,6],hype:1},out:`People hunt for the misprint. Two of them actually sniff it for glove.`},lose:{fx:{limit:-5,hype:2},out:`Everyone asks where the gloves are. All day. You start saying "sold out".`}},
 {t:'Fix them by hand',fx:{time:-7,limit:8},out:`You cross out 500 Gs. Your hand is now a claw. The labels look wonderful.`},
 {t:'Sell gloves too',fx:{cash:2,stock:-1},out:`You cut one piece into gloves. Four fingers each. Close enough. They go fast.`}]},
{id:'inspector',from:null,day:9,once:false,text:`A city inspector wants to see a permit for the table. And one for the chair. And one for "the general mood".`,choices:[
 {t:'Pay for the permits',fx:{cash:-2,time:6},out:`Stamped, signed and legal. The mood permit is laminated. You are quite proud of it.`},
 {t:'Hide the table',p:.5,win:{fx:{cash:2,hype:1},out:`"What table?" You are holding it up with your knees. He leaves. The crowd holds its breath, then roars.`},lose:{fx:{cash:-3,hype:1},out:`You sneeze. The table becomes very visible. So does the fine.`}},
 {t:'Dress the inspector',fx:{stock:-1,limit:6},out:`He looks in the mirror for a long time. "Permit granted," he whispers. To himself, mostly.`}]},
{id:'djnight',from:'dj',day:7,once:false,text:`DJ Lowbat has a party tonight. "Sell there! Big crowd! Tiny problem, it is so loud that nobody can hear the prices."`,choices:[
 {t:'Sell at the party',fx:{cash:3,time:-7},out:`You sell by pointing and dancing. You get home at sunrise with glitter in places glitter should not be.`},
 {t:'Dress the DJ',fx:{stock:-1,fol:[15,5],hype:1},out:`"THIS ONE IS FOR {b}!" he yells, and drops the beat, and his phone, and nearly himself.`},
 {t:'Go to bed early',fx:{time:6,guest:'dj'},out:`You wake up fresh and open early. The DJ stops by on his way to bed. He says good night.`}]},
{id:'garage',from:null,day:6,loc:[1,4],once:false,text:`The heater is broken. It makes one noise, "KLONK", and one smell, "old soup". Your fingers are getting cold.`,choices:[
 {t:'Fix it with a hanger',p:.5,win:{fx:{time:7,cash:1},out:`KLONK. Hum. Heat! A coin falls out. It had been eating coins.`},lose:{fx:{time:-6,hype:1},out:`It now plays the radio. Only the radio. People come in for the music and keep their coats on.`}},
 {t:'Pay the repair lady',fx:{cash:-2,limit:6,time:3},out:`She hits it once with a spoon. "That is two sales, please." Worth it. She left the spoon.`},
 {t:'Wear all the stock',fx:{hype:2,limit:3},out:`Six layers. You are a walking shop window. A round one.`}]},
{id:'tour',from:null,day:12,loc:[2,4],once:false,text:`A school trip arrives to see "how clothes are born". Thirty kids. One teacher. The teacher is already asleep in the wool.`,choices:[
 {t:'Give the big tour',fx:{time:-7,fol:[40,6]},out:`"Does the machine have feelings?" Great question. You think about it all afternoon.`},
 {t:'Let them help',p:.5,win:{fx:{stock:3},out:`Tiny hands, amazing buttons. You pay in cookies. They ask for a raise. They get it.`},lose:{fx:{stock:-1,fol:[45,5]},out:`Two kids now share one very wide sweater. They are thrilled. They would like to stay in there.`}},
 {t:'Open the gift corner',fx:{cash:4,limit:-3},out:`Thirty kids with pocket money. It is like being robbed, but backwards.`}]},
{id:'robot',from:null,day:15,loc:[3,4],once:false,text:`The big sewing machine has started making one thing only: extremely long sleeves. It has made eleven meters. It seems happy.`,choices:[
 {t:'Switch it off and on',p:.65,win:{fx:{stock:3},out:`Bing! It wakes up full of energy and makes three perfect pieces to say sorry.`},lose:{fx:{time:-6,stock:1},out:`Now it makes tiny sleeves. For whom? It will not say.`}},
 {t:'Sell the long sleeve',fx:{fol:[60,6],cash:2},out:`One family of six buys it to share. They walk home in a row.`},
 {t:'Call the engineer',fx:{cash:-3,perk:true},out:`She talks to it kindly for an hour. "It was bored," she says. She teaches you to listen for that.`}]},
{id:'mystery',from:null,day:8,once:false,text:`A market trader sells you a chance: one sealed box. "Could be silk. Could be spoons. I do not know. I am scared of it."`,choices:[
 {t:'Buy the box',p:.45,win:{fx:{gold:1,cash:-1},out:`Silk! Real silk! Wrapped around a spoon. So you were both right.`},lose:{fx:{cash:-2,hype:1},out:`Spoons. Two hundred spoons. You wear one as a badge. People ask about it.`}},
 {t:'Sell it on to Rex',fx:{cash:1,guest:'rex'},out:`He listens to it, licks it and pays. You do not ask why he licked it.`},
 {t:'Put it on display',fx:{hype:2,time:-3},out:`"What's in the box?" asks everyone. You just smile. You really do not know.`}]},
{id:'queuejump',from:null,day:10,once:false,text:`Your line is so long that people are selling places in it. The front spot costs more than your clothes.`,choices:[
 {t:'Sell places yourself',fx:{cash:3,fol:[0,-3]},out:`Easy cash. The people at the back mutter. It is a big back.`},
 {t:'Snacks for the line',fx:{cash:-1,hype:3},out:`You hand out buns. Two strangers in the line become best friends. One bun is proposed to.`},
 {t:'Serve it backwards',p:.5,win:{fx:{fol:[25,6],hype:1},out:`Chaos! Joy! The last are first! Someone makes a speech about it.`},lose:{fx:{time:-6,fol:[10,2]},out:`Everyone runs to the back. Then to the new back. The line leaves town. You have to fetch it.`}}]},
{id:'coin',from:null,day:5,once:false,text:`You find a coin in the fountain. A sign says TAKING COINS IS BAD LUCK. A smaller sign says "probably".`,choices:[
 {t:'Take the coin',p:.55,win:{fx:{cash:2,limit:4},out:`Under it: more coins. The small sign was right to be unsure.`},lose:{fx:{cash:1,time:-6},out:`You slip, you splash, you spend an hour drying one leg at a time.`}},
 {t:'Throw one in',fx:{cash:-.5,hype:2},out:`You wish for customers. Then a tour bus breaks down right in front of you. Hm. HM.`},
 {t:'Sell wishes, a dollar',fx:{cash:1,fol:[8,2]},out:`You stand there looking wise. One man wishes for a shirt. You happen to have a shirt.`}]}
];

const BOSSES=[
 {id:'grub',kind:'rent',n:'Mr. Grub',intro:`Friday. Rent day. I have sharpened my pencil and canceled my smile. The money, please, or the room is a broom closet again.`,win:`It is all here. Every coin. I counted twice and sniffed it. Hmph. Keep the room. The stitching is... not awful.`,lose:`Not enough! But I am a fair man, sadly. You get more time, I get your good lamp. Sew faster. In the dark.`,trophy:'Rent Receipt, Framed'},
 {id:'dex',kind:'race',n:'Dex',brand:'VANTA',intro:`Old friend! Nice stall. Did it come free with a sandwich? One day, one street. Let's see who sells more of your ideas.`,taunt:['Your ideas look better on me!','Is that table even legal?','I kept the good stapler too!','Sold another one! Whose? Yours!','Remember when you taught me this?','Are you sweating or leaking?'],win:`What? But I copied everything! Even the sad parts! Fine. You win today. The stapler says hi.`,lose:`Ha! Easy. Thanks for the sketchbook, pal. Page nine was gold. Come back when you have a page ten.`,trophy:'The Stolen Stapler'},
 {id:'kloud',kind:'race',n:'KLOUD',brand:'KLOUD',intro:`We are KLOUD. We are hype. We line up for our own shop. You have a table. We have FOG. Let's race, little breeze.`,taunt:['We sold out before we opened!','Two words: more fog!','Our bags have their own bags!','You look very... available.','We do not walk. We drop.','Is your crowd lost? Ours is VIP!'],win:`You beat the fog? Nobody beats the fog. Okay, we are out of fog. Can we, um, sit at your table? For fashion?`,lose:`KLOUD wins! Rain on you! We would shake hands, but these gloves are limited edition. So are we.`,trophy:'Jar of Genuine Fog'},
 {id:'moreau',kind:'race',n:'Madame Moreau',brand:'MAISON MOREAU',intro:`Child, my house has dressed queens since 1804. You dress people at bus stops. Come. I shall defeat you before tea.`,taunt:['My buttons have a family tree.','Is that polyester I hear?','I do not sell. I allow.','My tea is still warm, darling.','Queens do not wear drawstrings.','How charming. How loud.'],win:`My tea is cold. That has not happened since 1962. Very well. You may call me Colette. On Tuesdays. Quietly.`,lose:`As expected, and before my second cookie. Your hems have heart, child. Next time, bring hems with hems.`,trophy:'The Cold Teacup'},
 {id:'mega',kind:'race',n:'Mr. Mega',brand:'MEGA MART',intro:`I copy it Monday, sell it Tuesday, trash it Friday! I already copied this speech! You cannot beat a million shirts!`,taunt:['Copied it! Copied that too!','Buy one, get nine, toss ten!','Quality? Is that a font?','I just copied your face!','A million shirts! Some have arms!','My shoes are also a coupon!'],win:`You made fewer, and people KEPT them?! My machines cannot copy that. I tried. They just made a warm noise.`,lose:`MEGA WIN! I have copied your sad face and put it on a mug. Two for one! Come back when you are cheaper!`,trophy:'The Uncopyable Button'}
];

const FINDS=[
 {t:'A coin stuck to an ancient jelly sweet',cash:.3},
 {t:'Pizza from last spring. It waved at you.',fol:[3,0]},
 {t:'A finished tee! So THAT is where it went',stock:1},
 {t:'Forty-one odd socks and one even one',cash:.2},
 {t:'A birthday card from Nana. With cash!',cash:.6},
 {t:'One gold thread, still oddly warm',gold:1},
 {t:'A mouse in a tiny hat. It charges rent.',fol:[5,0]},
 {t:'The other half of a shirt. Now it is one!',stock:1},
 {t:'Your homework from 2014. Still not done.',fol:[4,0]},
 {t:'A jar of buttons. One is a cookie.',cash:.3},
 {t:'Dex\'s "World\'s Best Friend" mug. Sold it.',cash:.5},
 {t:'The TV remote! You do not own a TV.',cash:.2},
 {t:'A photo of you with that haircut. Posted!',fol:[8,0]},
 {t:'Your spare floor. It was there all along!',cash:.4}
];

const HEADLINES={
 S:['Street closed due to too much style','Local table defeats entire mall','Pigeons seen wearing {b}','Mayor asks if you have it in medium','Shoppers faint, get up, buy more','Wallets empty, hearts full, line huge','Nana says "good". Town in shock.','Your cash box needs a vacation'],
 A:['A great day. Even the trash looked proud.','Crowd goes wild, then goes home dressed','Stall so hot that the soup got jealous','Critic smiles, blames the wind','You sold it like you meant it','Neighbors clap through the wall','Somebody hugged your table','Big day for small table'],
 B:['Solid day. Your feet disagree.','Not bad, says man who never says that','Good sales, great sandwich','You left some coins on the table','Stall does fine, tells everyone','Pretty good, with a side of drizzle','Seven out of ten, agrees passing dog','Tomorrow wants a rematch'],
 C:['Well, nobody got hurt','Table still standing. That is something.','Pigeon buys nothing, stays all day','A quiet day. You could hear the socks.','Every legend has a Tuesday','Today was practice. Good practice.','You sold a bit and learned a lot','Even the rain left early']
};

const OPENING=[
 {who:'grub',t:`RENT! $500 by Friday. Cash or out!`},
 {who:'me',t:`I have $60 and one needle. Dex stole the rest of my ideas.`},
 {who:'nana',t:`I can hear you panicking through the wall, dear! Panic quieter, or sew something!`}
];
