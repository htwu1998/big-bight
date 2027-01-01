// ───────── What is new ───────── (Rick, Dec 27: a note with every update on the start screen that says what there is to play now, older ones to look back at, and it never opens by itself when there is nothing new)
// The newest on top. A release that brings something new to PLAY gets a line here: n one higher than the last, the day, and for each thing its picture (pov/news/<name>.webp, 640 x 360), its name and where it is. A repair or a better look is not news and gets none. Releases that share a day are shown together under that one date, shut until the reader taps the day open, so just add entries here and the page groups them
const NEWS=[
 {n:53,d:'2026-12-31',L:[
  ['offroad',['The snow car leaves the ice','雪地车上岸越野'],['Drive up the shore, take the snow trail through the forest round the lake, and climb the island in Emerald Bay to the old tea house. Tracks climb what tires cannot.','车能开上岸了：沿林间雪道环湖，也能盘山开到翡翠湾小岛顶上的老石屋。陡坡要换履带。']]]},
 {n:52,d:'2026-12-31',L:[
  ['folk',['Twenty new people','二十位新客人'],['New guests on the Avalon, each with a name, a job and clothes of their own. Say hello and get to know them.','阿瓦隆号上来了二十位新客人，各有名字、职业和穿着。打个招呼，认识一下。']],
  ['hair',['New hair and town clothes','新发型和日常装'],['Six hairstyles for women, six for men, fourteen tops and four pairs of sneakers. Hair is in My angler, the clothes are in the wardrobe.','男女各六款发型，十四件日常上衣，四双板鞋。发型在「我的钓手」里换，衣服在衣柜里。']]]},
 {n:51,d:'2026-12-31',L:[
  ['maison',['Maison Marée, luxury tackle','Maison Marée 奢侈品渔具'],['A flagship on the ground floor of the hotel, to the right of the lobby: rods and reels in gold and blush, fishing watches, swimwear, wakesurf boards, a quilted wetsuit. All of it can be used, and the prices are absurd.','酒店一楼大堂右侧的旗舰店：老花竿、鎏金轮、钓鱼腕表、泳衣、尾波板、菱格潜水服。买了都能用，价格很离谱。']],
  ['wakeswim',['Swimwear on the wave','尾波冲浪可以换泳衣'],['Your own swimwear is worn behind the boat, under the parachute and on the surf board. The button at the top left changes it in the middle of a ride.','尾波、拖伞和冲浪都穿你自己的泳衣，左上角「泳衣」随时换。']]]},
 {n:50,d:'2026-12-31',L:[
  ['robot',['Room service by robot','机器人送餐'],['Order from the phone in your room or at the front desk, from Bayou Pearl and Pier View, up to four dishes. The robot takes the lift by itself and rings at your door.','房间电话或前台都能点餐，Bayou Pearl 和 Pier View 的菜一次最多四份。机器人自己坐电梯上楼，到门口按铃。']],
  ['tour',['Look round the rooms, or stay a year','参观房型，年租 8 折'],['Every room type at the front desk can be visited before you take it. Pay a year at once and the rent and both restaurants cost 20 percent less.','前台的每种房型都能先进去参观。一次付一年，房租 8 折，两家餐厅也 8 折。']]]},
 {n:49,d:'2026-12-31',L:[
  ['loft',['A loft at the Rits Karlton','Rits Karlton 有复式 Loft 了'],['Two floors: you come in to a high hall with your game room, and the oak stairs lead up to bed, sofa and a balcony over the marina. $1,160 a month, at the front desk under Rooms and leases.','上下两层：进门是挑空的门厅和棋牌室，沿红砖墙的木楼梯上去是卧室、客厅和海景阳台。月租 $1,160，在酒店前台选「房型与续租」。']]]},
 {n:48,d:'2026-12-31',L:[
  ['ships',['Ship cards by land and sea','纵横华夏有船牌了'],['Trains and ships are two piles now. Tracks over water take ship cards, a card with two ships fills two spaces, and the engine is any train or any ship. New tickets lie the easiest first.','火车牌和船牌分成两堆。海路要用船牌，双船一张顶两格，彩色火车头当车当船都行。中途抽车票，最容易的排在最前面。']]]},
 {n:47,d:'2026-12-30',L:[
  ['letters',['Messages between friends','好友短信'],['Every friend on your list has a message button now. What you write waits for them while they are away, and the talk stays there to look back at. Tap a message to copy it.','好友名单里每个人都有短信按钮了。对方不在线也能发，上线就会看到；和每位好友的聊天记录都留着，点一条消息就能复制。']]]},
 {n:46,d:'2026-12-30',L:[
  ['bigtable',['Six or eight on a bigger board','六人、八人，地图更大'],['The property games now seat six or eight, and the board grows with them: 48 squares for six, 56 for eight, with new colors, streets and buildings. Add a game room for four, six or eight at the wall of the executive suite. The star button at the table sets the picture.','地产游戏能坐六个人、八个人了，棋盘也跟着变大：六人 48 格，八人 56 格，多了新的颜色、街区和楼。行政套房的客厅墙边可以加一间棋牌室，四人、六人、八人三种。桌边的星星按钮调画质。']]]},
 {n:45,d:'2026-12-30',L:[
  ['pier',['The pier at Pier View','Pier View 前面真的有码头了'],['From your table upstairs you look at a pier with a Ferris wheel. The little map in the hotel takes you there. At the property games you now choose your color, tap any square to see its card, and with the glasses on there is a bank to pay.','楼上餐厅的窗外多了一座带摩天轮的木栈桥，酒店角落的小地图点一下就能过去。地产游戏里颜色自己挑，点任意一格看大卡，戴上眼镜桌边还有一家银行。']]]},
 {n:44,d:'2026-12-30',L:[
  ['places',['Every small game is on the map','小游戏都在地图上了'],['Tap an island or a lake with a purple sign: its card shows what else there is to do. Squid light and lobster night have moved to a pier in San Francisco, on the page with the lakes.','点带紫色小标的海岛或湖泊，卡片里就有那里的小游戏。捞鱿鱼和龙虾之夜搬到了旧金山码头，在「湖泊」那一页。']]]},
 {n:43,d:'2026-12-30',L:[
  ['tokens',['Your own piece on the board','棋子自己选'],['The property games: be a cat, a sailboat, a sports car, an off-roader or a rocket. Drawn cards fill the screen, notes fly from one player to the other, and the ring of squares turns when you drag it.','地产游戏能选棋子了：小猫、帆船、跑车、越野车、火箭。抽到的卡会翻满屏幕，付钱时钞票真的飞过去，拖一下外圈，棋盘就转过来。']]]},
 {n:42,d:'2026-12-30',L:[
  ['lastage',['L.A. Deeds plays its stories','洛杉矶地产会演故事了'],['Put on the glasses: the middle of the board splits into the places where the players stand and plays what happens there. Every house you buy stands up beside it, one floor higher each time. Real place names, and 24 new cards: miss a turn on the 405, roll again for a free parking spot.','戴上眼镜，棋盘中间会按人数分屏，谁站在哪儿就演哪儿的故事，每买一栋房，旁边就立起一栋更高的楼。地名全换成真的，还有 24 张新卡：405 堵车停一回合，抢到免费车位再投一次。']]]},
 {n:41,d:'2026-12-30',L:[
  ['pierview',['Pier View, the restaurant','Pier View 餐厅'],['A covered terrace on the side of the second floor. Take a table over the masts or sit by the fire, order from its own menu. In by the end of the hallway or straight from the lift.','酒店二楼侧面的露台餐厅。桌子对着桅杆和日落，也可以坐到火边，菜单和生蚝吧不一样。从二楼走廊尽头进，也可以坐电梯直达。']],
  ['roomtypes',['Five kinds of room','五种房型'],['Ask at the front desk: a king room, half a marina view, a room with a bike you can ride, a junior suite with a balcony, and the executive suite, the largest.','到前台看看房型：大床房、半海景、带动感单车能骑的、带阳台的小套房，还有最大的行政套房。']],
  ['rent',['The rent is due','房租来了'],['One real day is a month at the hotel and the rent is taken by itself. If the money is short it goes on your account, the power is cut, and the front desk rings the red phone in your room.','现实一天算酒店一个月，房租自动扣。钱不够就先赊着，房间断电，前台会打你房里的红色电话来催。']]]},
 {n:40,d:'2026-12-30',L:[
  ['ladeeds',['L.A. Deeds','洛杉矶地产'],['A new box in the property stack, $25 at Bmazon. Buy up Skid Row and K-Town, pay the broker, read five parking signs on one pole, and get towed anyway.','地产那一摞里的新盒子，Bmazon 卖 $25。从 Skid Row 买到 K-Town，付中介费，看懂一根杆子上的五块停车牌，车还是会被拖走。']],
  ['arsky',['The railway maps stand up','铁路地图立起来了'],['Put on the hologram glasses: the mountains rise and every town has its landmark. Rain and snow clouds, birds, a plane and a rocket pass over the table.','戴上全息眼镜，山会立起来，每座城市都有自己的地标。雨云、雪云、飞鸟、飞机和火箭会从桌面上空经过。']]]},
 {n:39,d:'2026-12-30',L:[
  ['shelves',['The game room is for sale','棋牌室要买下来了'],['Behind the sofa in your suite there is a door now. Buy the room there, with a mahjong table and a cabinet from wall to wall.','套房沙发后面多了一扇门，在门口就能买下棋牌室。里面有麻将桌，柜子做满了整面墙。']],
  ['bmazon',['Order games from Bmazon','桌游从 Bmazon 订'],['The boxes lie in stacks, one for each kind. Tap a stack to spread it out, and order what is missing. Friends play whatever stands in your cabinet.','同类的盒子叠成一摞，点一下就摊开，缺哪盒当场下单。朋友来你房间，玩的就是你柜子里的游戏。']],
  ['winboard',['Who won here','谁赢得多'],['A slate in the game room keeps count of every game won in your room, in 正 strokes. If you liked the chart better, hang it up again when you decorate.','棋牌室墙上的黑板用「正」字记下谁在你房间赢了多少次。想换回海图，装修里可以选。']]]},
 {n:38,d:'2026-12-29',L:[
  ['railscore',['Railway games: the score goes round','铁路桌游：分数绕着地图走'],['A ring of 100 spaces lies round all three maps, and a pawn for each player walks along it as points come in. Put on the hologram glasses and the scores hover in colour. Press and hold a train card to see it large.','三张地图外面多了一圈 100 格，谁得分，谁的棋子就往前走。戴上全息眼镜，分数会带着颜色悬在棋子上。按住一张火车牌，可以放大看。']]]},
 {n:37,d:'2026-12-29',L:[
  ['isles',['Harbor Isles','群岛拓荒'],['A new board game in your game room. Settle an island: build roads, houses and cities, trade with the others, watch out for the robber. With friends or computers.','你房间棋牌室的新桌游。修路、盖村庄、升级城市，缺什么就跟大家换，小心强盗。可以跟朋友玩，也可以跟电脑玩。']],
  ['xiangqi',['Xiangqi','象棋'],['On the same shelf, for two or against a computer of three strengths. A rosewood board with gold lines and pieces of ebony.','也在那个架子上，两个人下，或者跟三档电脑下。红木棋盘描金线，黑檀棋子刻红字和绿字。']]]},
 {n:36,d:'2026-12-29',L:[
  ['huaxia',['Two new railway maps','铁路桌游多了中国和新疆'],['On the shelf of your game room: China by land and sea with 52 towns, and Xinjiang. With the hologram on, a caravan stops to haggle and smoke rises from the Great Wall. Link two towns and see which dishes meet.','在你房间棋牌室的架子上：纵横华夏有 52 座城，火车和船都能走；天山铁路跑遍新疆。打开全息，商队会停下来讲价，长城会升起狼烟。连通两座城，看看哪两道菜碰到了一起。']]]},
 {n:35,d:'2026-12-29',L:[
  ['rooms',['A room that is only yours','每人一间自己的房'],['The Rits Karlton gives every player one room, furnished and free. Doors with a mat and a plate have an owner. The front desk shows who has which, and the lift goes up to a second floor of rooms.','Rits Karlton 酒店给每位玩家分一间房，家具齐全，不用买。门口有垫子和名牌的就是有主的。去前台能看整栋楼哪些房间有主，电梯还能到新开的 3 楼。']]]},
 {n:34,d:'2026-12-29',L:[
  ['holo',['Board games with holograms','桌游有全息效果了'],['In the game room of your suite. Buy a place and it rises over the board in light, coins fly when rent is paid, a train runs along your new track. The button beside the board turns it off.','在你套房的棋牌室。买下一块地，地标会从棋盘上亮起来；付租金时金币飞过去；铺好铁路，小火车会跑一趟。棋盘旁边的按钮可以关掉。']]]},
 {n:33,d:'2026-12-29',L:[
  ['furniture',['Furnish your suite','房间家具随你换'],['Decorate by the door, or tap “Change it” on the sofa, bed or chair. Try a piece in your room first, then buy it. Friends who visit see it.','门口点“装修”，或者在沙发、床、椅子旁点“换一款”。先摆进房间看看，喜欢再买，来串门的朋友也看得到。']]]},
 {n:32,d:'2026-12-29',L:[
  ['gameroom',['A game room in your suite','房间里多了间棋牌室'],['Through the opening beside the sofa. Mahjong on the table, or put the cover on and take a box from the cabinet: Southern California real estate, fishing grounds, or railways. Friends in your room sit down and play along.','沙发旁边的门洞进去。桌上能打川麻，盖上盖板就能玩桌游：南加州地产、太平洋渔场、加州铁路，点柜子里的盒子就换。来你房间的朋友坐下就能一起玩。']]]},
 {n:31,d:'2026-12-29',L:[
  ['anchor',['Drop the anchor, weigh the anchor','抛锚和起锚'],['Tap the anchor button, or walk to the bow and work the windlass. Friends aboard see and hear the chain run out.','点抛锚按钮，或者走到船头按绞盘。锚链哗啦啦放下去，同船的朋友也看得到、听得到。']]]},
 {n:30,d:'2026-12-29',L:[
  ['desk',['A gaming desk in your room','房间里的电竞桌'],['Sit down in your hotel room, start the computer and sign in.','在酒店自己的房间坐下，打开电脑，登录进去。']]]},
 {n:29,d:'2026-12-29',L:[
  ['hullart',['Twenty paintings for your hull','二十款船身涂装'],['Camouflage, a shark’s grin, pixel monsters, big waves. Walk up to your boat at the hotel dock and pick “Fit her out”. Friends aboard see it.','迷彩、鲨鱼嘴、像素怪兽、大浪。走到酒店码头你的船边，点“装修这艘船”。同船的朋友也看得到。']],
  ['aboard',['Aboard without leaving','不出海也能上船'],['Your boat works in her slip as it does out there. Eat, wash her down, sit with friends, then cast off together.','船拴在泊位上，一样能吃喝、洗船、和朋友坐坐，想走了再一起开出去。']]]},
 {n:28,d:'2026-12-29',L:[
  ['truck',['The captain’s old truck','船长的老皮卡'],['He takes the gear off it before you leave, wheels it past your hotel and asks if you are ready. Answer him.','出发前他从车上卸货，推着小车经过你家酒店，装好船再下来问你准备好了没。可以回他一句。']]]},
 {n:27,d:'2026-12-29',L:[
  ['doorlock',['A lock on your door','房门可以上锁了'],['Set four digits at your own door in the hotel. Friends type them to come in.','在酒店自己的房门口设四位数密码，朋友输对才能进来。']],
  ['balcony',['Friends on the next balcony','隔壁阳台看得到朋友'],['Step out together and look left and right.','大家都到阳台上，左右看看就能看到对方。']]]},
 {n:26,d:'2026-12-29',L:[
  ['topup',['The top-up counter is free','充值中心限时免费'],['In the tackle shop. Eleven packs, up to $1,000,000, one of each. Nobody can pay for anything.','在渔具店里。十一档随便领，最多一次 $1,000,000，每档一次。想花钱也花不出去。']]]},
 {n:25,d:'2026-12-29',L:[
  ['snowmobile',['Snowmobiles','雪地摩托'],['Four stand in a row at the camp on both frozen lakes. One for each of you, and a friend can sit behind.','两个冰湖的营地边停着一排四辆。每人一辆，后座还能带一个朋友。']],
  ['icebasket',['Your gear in tow','装备全在拖篮里'],['Backpack, fish box, stool, rods and drill ride in a basket behind you, on foot, by car or by snowmobile.','背包、鱼箱、折叠凳、鱼竿、钻机都放在身后的篮子里，走路、开车、骑雪地摩托都拖着。']]]},
 {n:24,d:'2026-12-29',L:[
  ['icedrift',['Switch off the ESP and drift','关掉 ESP，冰上漂移'],['A button in the snow car, for whoever drives. Turn in, keep the gas on, and the tail comes round.','雪地车里开车的人能按。打方向、不松油门，车尾就甩出去。']],
  ['iceseats',['Swap seats on the way','车上随时换座位'],['Tap the seat button in the snow car and pick a free seat. Stop first if you are the one driving.','在雪地车里点座位按钮，挑个空位就坐过去。开车的人要先停下来。']]]},
 {n:23,d:'2026-12-29',L:[
  ['icecar',['Drive on the ice','在冰上开车'],['An off-road wagon stands at the camp on both frozen lakes. Tracks or snow tires, and three friends can ride along.','两个冰湖的营地边都停着一辆越野车。履带、雪胎随你换，还能带三个朋友。']]]},
 {n:22,d:'2026-12-29',L:[
  ['bigtent',['A big tent on the ice','冰上的大帐篷'],['One wide hole for six, with a warm stove. The blue tent on both frozen lakes.','一个大冰洞围坐六个人，旁边有暖炉。两个冰湖上的蓝色帐篷就是。']],
  ['icegrill',['Grill your catch','现钓现烤'],['The grill stands between the tents. Put a fish on, turn it once, eat it.','烤架在两顶帐篷中间。放上刚钓的鱼，翻一次面，趁热吃。']],
  ['icebear',['Bears and wolves','熊和狼'],['They come for fish left lying on the ice. Bring a gun or fly the drone at them.','它们会来叼冰面上的鱼。拿枪或放无人机把它们吓跑。']],
  ['caples',['Caples Lake on ice','卡普尔斯湖冰钓'],['A second lake to ice fish, up at the pass. In the card of Lake Tahoe, December to February.','第二个冰钓湖，在山口上。从太浩湖的卡片进去，十二月到二月。']]]},
 {n:21,d:'2026-12-29',L:[
  ['avdinner',['Dinner together on the Avalon','在阿瓦隆号一起吃饭'],['Order a whole table of dishes, share them, and see who gets hold of the bill.','一次点满一桌，大家一起吃，最后抢着买单。']],
  ['curtains',['Curtains in your cabin','船舱里的窗帘'],['On every boat with a cabin. Draw them or tie them back, in four patterns.','有船舱的船都有。能拉上、能束起，四种花色。']]]},
 {n:20,d:'2026-12-29',L:[
  ['selfie',['Selfies everywhere','到处都能自拍'],['The camera at the upper right, or C: on both ships, in the hotel, on the pier and on the ice. Turn it round to photograph your friends.','按右上角的相机或 C 键：两艘大船、酒店、栈桥、冰面都能拍。翻转镜头就能拍朋友。']],
  ['decorate',['Do up your hotel room','装修酒店房间'],['Walls, wallpaper, floor, curtains and sofa. Friends who visit see your taste.','墙色、墙纸、地面、窗帘、沙发都能选，来做客的朋友看得到。']],
  ['closet',['Dress in front of the mirror','对着镜子换衣服'],['The wardrobe in the bedroom has real mirrors: pick clothes and see them on you.','卧室衣柜换上了真镜子，边选衣服边看上身效果。']]]},
 {n:19,d:'2026-12-29',L:[
  ['tablefor',['Dinner with friends at White Waves','和朋友在 White Waves 吃饭'],['Order as much as you like in one go and eat from the same dishes. Then see who gets hold of the bill.','想吃的一次点齐，一桌人一起吃。最后看谁抢得到账单。']]]},
 {n:18,d:'2026-12-28',L:[
  ['feltbets',['Bets on the roulette cloth','轮盘直接押在桌布上'],['Tap the cloth itself, or keep the board on the screen. Friends at the table see each other’s $5 chips, and everybody plays the same ball.','点桌布就能下注，也可以继续用屏幕面板。同桌的朋友互相看得到筹码（一枚 $5），大家押同一颗球。']],
  ['fanhand',['Cards in the hand','牌拿在手里'],['Dou Dizhu and Guandan: you draw and hold real cards, a crown marks the landlord, and you choose how your hand is sorted.','斗地主和掼蛋：伸手摸牌、把牌捏在手里，皇冠标出地主，理牌方式自己选。']]]},
 {n:17,d:'2026-12-28',L:[
  ['icesteal',['Steal a friend’s fish','偷朋友的鱼'],['Fish on the ice can be picked up. Walk to a friend’s catch and run off with it','冰面上的鱼能拿起来了。走到朋友那条旁边，拿了就跑']],
  ['avdance',['Dance on the Avalon','阿瓦隆号能跳舞了'],['Step onto the lit floor and pick a move. Friends see you dance','站上发光的舞池，挑个舞步，朋友看得到你跳']],
  ['point',['Point at things','指给朋友看'],['The hand at the upper right, or P. Everybody aboard sees where you point','按右上角的小手或 P 键，大家都看得到你指哪儿']]]},
 {n:16,d:'2026-12-28',L:[
  ['autoslot',['Auto play on the Avalon','阿瓦隆号老虎机能自动转'],['Tap the buttons on the machine, or let it spin by itself. You see your friend’s reels and cash too','机器上的按钮能直接按，也能自动连转。朋友转到什么、还剩多少现金，你都看得到']],
  ['blinds',['Blinds and a K-pop floor','窗帘和 K-pop 舞池'],['Lower the blinds in the card room upstairs. On the dance floor the DJ plays Neon Pulse','二楼牌室的窗帘能升降，一楼舞池 DJ 会放 Neon Pulse']]]},
 {n:15,d:'2026-12-28',L:[
  ['hifi',['Music at home','家里有音响了'],['The big speaker in your room plays the boat radio, with a new channel, Seaside Music. Friends who come over hear the same song','房间里的落地音响能放电台，多了 Seaside Music 频道。来做客的朋友听到的是同一首']]]},
 {n:14,d:'2026-12-28',L:[
  ['dive',['Diving, deeper','潜水更深一层'],['Currents carry you and kelp hides you now. A dive computer tracks your depth, time and safety stop, and every dive goes in the log','现在有水流推着你走，海藻能藏身。潜水电脑记深度、时间和安全停留，每次潜水都记进日志']],
  ['spear',['A photo for your best speared fish','叉到的鱼也有照片了'],['The biggest fish of a dive gets its own catch card, like one caught on a rod','一趟潜水里最大的鱼，也能像钓到的一样出鱼获卡']]]},
 {n:13,d:'2026-12-28',L:[
  ['home',['Your room at the marina','码头边有你的房间了'],['Tap the house on the chart. Eat at the oyster bar, wait for friends, cast off together','点海图上的小房子。去生蚝吧吃饭，等朋友来，一起开船']]]},
 {n:12,d:'2026-12-28',L:[
  ['dash',['Throttle, reverse and a horn','油门、倒车、鸣笛'],['At the wheel: turn it with your left thumb, push the lever. The instruments on the dash are live','点“掌舵”：左手转舵、推油门，仪表盘会跟着动']],
  ['bonus',['Bonus rounds on eight slot machines','8 台老虎机有奖励局了'],['The casino deck of the Olympic: a wheel, chests, free spins','奥林匹克号赌场层：转盘、开宝箱、免费旋转']]]},
 {n:11,d:'2026-12-28',L:[
  ['loose',['Hold on to your coffee','抓稳你的咖啡'],['In a big sea the cups, fruit and bottles slide off the tables. Walk up and pick them up','浪大的时候，杯子、水果和酒瓶会滑下桌子。走近点“捡起来”']]]},
 {n:10,d:'2026-12-28',L:[
  ['helm',['Hands on the wheel','亲手掌舵'],['Put the rod down, then take the wheel. The small button changes the view','放下鱼竿，点“掌舵”。小按钮切换第一、第三人称']],
  ['scooter',['Underwater scooter','水下推进器'],['Tackle shop, under Diving. You dive from the tanks on the aft deck of a big boat','渔具店的“潜水”。大船后甲板的气瓶架旁边下水']]]},
 {n:9,d:'2026-12-28',L:[
  ['flybridge',['Fish from the flybridge','在二楼钓鱼'],['The sportfishing yacht: climb the ladder, take the rod','海钓游艇：爬上二楼，拿竿']]]},
 {n:8,d:'2026-12-28',L:[
  ['wheel',['Drive the boat, find hot spots','自己开船找鱼窝'],['Put the rod down, then take the wheel. Mark a good place and come back to it. From Regular (600 XP) on','放下鱼竿，点“掌舵”，找到好地方就标记，下次再来。600 经验开放']]]},
 {n:7,d:'2026-12-28',L:[
  ['dive',['Four dives, alone or with friends','四种潜水，一个人或和朋友'],['By the tanks on the aft deck of a big boat, or More trips. From First mate on','大船后甲板的气瓶架旁边，或“更多玩法”。升到大副开放']],
  ['spear',['Spearguns, tips, suits and fins','鱼枪、枪头、潜水服和脚蹼'],['Tackle shop, under Diving','渔具店的“潜水”']]]},
 {n:6,d:'2026-12-28',L:[
  ['wall',['Hang your own pictures','挂自己的照片'],['Underwater lounge, the Avalon','阿瓦隆号水下观景厅']]]},
 {n:5,d:'2026-12-28',L:[
  ['storm',['A storm outside, a lamp inside','外面暴雨，里面点灯'],['Any boat with a cabin','有船舱的船']],
  ['remote',['Seven channels and a remote','电视七个台，拿遥控器换'],['The yacht, below','游艇船舱']]]},
 {n:4,d:'2026-12-27',L:[
  ['ice',['Ice fishing','冰钓'],['Lake Tahoe, December to February','太浩湖，十二月到二月']],
  ['coat',['Winter coats','冬装店'],['Tackle shop','渔具店']],
  ['radio',['A radio aboard','船上收音机'],['On every boat','每条船上']],
  ['light',['Night lights','船的夜灯'],['My boat','我的船']],
  ['club',['Beach club','船尾沙滩俱乐部'],['The Olympic','奥林匹克号']]]},
 {n:3,d:'2026-12-26',L:[
  ['surf',['Surfing','冲浪'],['Santa Monica','圣塔莫尼卡']],
  ['wake',['Wakesurfing','尾波冲浪'],['Santa Monica','圣塔莫尼卡']],
  ['sail',['Parasailing','拖伞'],['Santa Monica','圣塔莫尼卡']],
  ['jet',['Jet skis and kayaks','摩托艇和皮划艇'],['The floats by the pier','栈桥浮台']],
  ['drone',['Drone','无人机'],['On your boat','自己的船上']]]},
 {n:2,d:'2026-12-25',L:[
  ['olympic',['The Olympic','奥林匹克号'],['Off Santa Monica','圣塔莫尼卡外海']],
  ['pier',['Pier fishing','栈桥钓鱼'],['Santa Monica','圣塔莫尼卡']],
  ['dive',['Freediving','自由潜水打鱼'],['More trips','更多玩法']],
  ['daily',['Daily challenge','每日挑战'],['Start screen','首页']]]},
 {n:1,d:'2026-12-24',L:[
  ['avalon',['The Avalon','阿瓦隆号'],['Off Catalina','卡塔利娜岛外海']],
  ['lounge',['Underwater lounge','水下酒廊'],['The Avalon','阿瓦隆号']]]}];
const nwSeen=()=>S.nw??NEWS[0].n-1,nwNew=()=>NEWS.some(e=>e.n>nwSeen()),nwDay=d=>dayTxt(d,{month:'long',day:'numeric'});
let nwAt=0;// what counted as new when the page was opened
const nwOpen=new Set();// the days the reader has tapped open. Every day starts shut: the date, a count and the names are all that show until then
function newsPage(B){B.replaceChildren();const days=[];for(const e of NEWS){let g=days.find(q=>q.d===e.d);if(!g)days.push(g={d:e.d,L:[],on:0});g.L.push(...e.L);if(e.n>nwAt)g.on=1}
 for(const g of days){const s=el('section','nw'+(g.on?' on':'')),op=nwOpen.has(g.d),hd=el('button','nwh'),sum=el('p','nws',g.L.map(c=>tr(...c[1])).join(' · ')),grid=el('div','nwg');
  hd.type='button';hd.setAttribute('aria-expanded',op);hd.append(el('span','nwd',nwDay(g.d)),el('span','nwm',tr(`${g.L.length} things`,`共 ${g.L.length} 项`)),el('span','nwch',op?'▾':'▸'));
  hd.onclick=()=>{snd.click();const o=!nwOpen.has(g.d);o?nwOpen.add(g.d):nwOpen.delete(g.d);hd.setAttribute('aria-expanded',o);hd.querySelector('.nwch').textContent=o?'▾':'▸';grid.hidden=!o;sum.hidden=o};
  for(const [k,t,w] of g.L){const c=el('figure'),i=el('img'),f=el('figcaption');i.src=`pov/news/${k}.webp`;i.loading='lazy';i.width=640;i.height=360;i.alt='';f.append(el('b','',tr(...t)),el('small','',tr(...w)));c.append(i,f);grid.append(c)}
  grid.hidden=!op;sum.hidden=op;s.append(hd,sum,grid);B.append(s)}}
{const p=panel;panel=(k,f)=>{if(k==='news'){nwAt=nwSeen();if(S.nw!==NEWS[0].n){S.nw=NEWS[0].n;if(played())save()}}p(k,f);if(k==='news'){$('ptitle').textContent=tr('What’s new','最新内容');newsPage($('pbody'))}};const r=renderPanel;renderPanel=()=>open==='news'?newsPage($('pbody')):r();
 const b=el('button','pill');b.id='tnews';b.onclick=()=>{snd.click();panel('news')};$('lang').after(b);
 // by itself only on the start screen, only with something new, never over another page, a license, a save to choose or on the way to a friend. Somebody who has not fished yet finds everything new and is not told
 let w=0;const pop=()=>{w=0;if(!TT.on||open||S.planned||!nwNew())return;if(!played())return;if(LIC.on||pend||NET.want||M.bt||document.hidden||MG.on||!$('photo').hidden){w=setTimeout(pop,2500);return}panel('news')};
 const t=titleUi;titleUi=()=>{t();b.textContent=tr('News','最新内容');if(TT.on&&!played())S.nw=NEWS[0].n;/* at once: whoever leaves this page quickly and comes back with a first fish is not told either */if(TT.on&&!w&&nwNew())w=setTimeout(pop,1100)/* soon, before a finger is on its way to a button */}}
document.head.append(Object.assign(document.createElement('style'),{textContent:`.nw{margin:0 0 22px}.nwh{display:flex;align-items:baseline;gap:10px;width:100%;margin:0 0 9px;padding:0;background:none;border:0;cursor:pointer;text-align:left;color:inherit;font:inherit}.nwd{font-size:23px;font-weight:700;flex:none}.nwm{margin-left:auto;flex:none;font:600 14.5px/1.25 Barlow,"PingFang SC",sans-serif;opacity:.78}.nwch{flex:none;font-size:15px;opacity:.78}.nws{margin:0 0 4px;font:600 14.5px/1.4 Barlow,"PingFang SC",sans-serif;opacity:.78;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.nws[hidden],.nwg[hidden]{display:none}#pbody .nw h3{margin:0 0 9px}.nwg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 12px}.nw figure{margin:0}.nw img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:10px;background:rgba(32,14,52,.12)}.nw figcaption{padding:6px 2px 0}.nw b,.nw small{display:block}.nw b{font:700 20px/1.1 var(--cond),"PingFang SC",sans-serif}html:lang(zh-CN) .nw b{font-size:17.5px}.nw small{font:600 14.5px/1.25 Barlow,"PingFang SC",sans-serif;opacity:.78;margin-top:2px}.nw.on figure:first-child{grid-column:1/-1}.nw.on figure:first-child b{font-size:26px}html:lang(zh-CN) .nw.on figure:first-child b{font-size:23px}@media(min-width:760px){.nwg{grid-template-columns:repeat(3,minmax(0,1fr))}.nw.on figure:first-child{grid-column:span 2;grid-row:span 2}}@media(max-height:500px){.nw.on figure:first-child{grid-column:auto;grid-row:auto}.nw.on figure:first-child b,html:lang(zh-CN) .nw.on figure:first-child b{font-size:inherit}}#topt .pill{white-space:nowrap;flex:none}@media(max-width:430px){/* a fifth button leaves no room for the clock: it stands on the line of the version */body #titlev{padding-bottom:calc(25px + env(safe-area-inset-bottom,0px))}#tclk{position:fixed;right:20px;bottom:calc(3px + env(safe-area-inset-bottom,0px));font-size:13px;line-height:1.2;text-shadow:0 1px 3px rgba(18,8,32,.9)}#tver{left:20px;right:auto;text-align:left}}`}));
