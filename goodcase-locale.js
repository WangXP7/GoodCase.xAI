(() => {
'use strict';
const COMMON = `
Start|开始
Play|游玩
Resume|继续
Restart|重新开始
Reset|重置
Cancel|取消
Close|关闭
Back|返回
Continue|继续
Retry|重试
New Game|新游戏
Main Menu|主菜单
Settings|设置
Controls|操作说明
Credits|制作名单
Loading|正在加载
Loading...|正在加载…
Loading…|正在加载…
Pause|暂停
Paused|已暂停
Game Over|游戏结束
Play Again|再玩一次
Score|得分
Best|最佳
Time|时间
Lives|生命
Difficulty|难度
Easy|简单
Normal|普通
Hard|困难
Low|低
Medium|中
High|高
Auto|自动
Off|关闭
On|开启
Sound|声音
Music|音乐
Effects|特效
Graphics|画质
Fullscreen|全屏
Mute sound|静音
Toggle sound|切换声音
Zoom in|放大
Zoom out|缩小
Click to Start|点击开始
Click to replay|点击重玩
Press Enter|按回车键
Next|下一步
Delete|删除
Copy|复制
Share|分享
Save|保存
Open|打开
Quality|画质
Help|帮助
Keyboard|键盘
Mouse|鼠标
View source on GitHub|查看 GitHub 源码
`;
const launch = `
AURORA-9|极光九号
Orbital Insertion|入轨任务
Pad LC-12|LC-12 发射台
Pad LC-17|LC-17 发射台
ALTITUDE|高度
VELOCITY|速度
MISSION CLOCK|任务计时
MET|任务计时
VEL|速度
ALT|高度
MAX-Q|最大动压
ON PAD|发射台待命
STAGE I|一级
STAGE II|二级
Booster · 9 engines|助推级 · 9 台发动机
Sustainer · 1 engine|续航级 · 1 台发动机
STANDBY|待命
Initiate Launch|启动发射
DRAG TO ORBIT CAMERA · SCROLL TO ZOOM|拖动环绕视角 · 滚轮缩放
LIFTOFF|起飞
T-ZERO|点火时刻
STAGE SEPARATION|级间分离
MAIN ENGINE CUTOFF|主发动机关机
SECOND STAGE IGNITION|二级点火
ORBIT INSERTION|进入轨道
INSERTION COMPLETE|入轨完成
SND ON|声音开
SND OFF|声音关
`;
const city = `
Walk|步行
Drive|驾驶
Cycle|骑行
Fly|飞行
Jet|战机
Map|地图
Teleport|传送
Teleport to|传送至
Golden Hour|金色时刻
Sunny Midday|晴朗正午
Midday|正午
Blue Hour|蓝调时刻
Night|夜间
Night 23:00|夜间 23:00
Atmosphere & time of day|大气和时段
Vehicle telemetry and camera|车辆仪表与镜头
Third-Person Navigation Mode|第三人称移动方式
Previous camera|上一个镜头
Next camera|下一个镜头
All cameras [V cycles]|全部镜头（V 键轮换）
3rd-Person Chase|第三人称跟随
First-Person / Cockpit|第一人称 / 驾驶舱
Follow|跟随
Low-Angle Action|低角度跟拍
Scenic|风景镜头
Auto-Director Aerial|自动航拍
Hide HUD|隐藏仪表
Clean view: hide the HUD [H]|隐藏仪表界面（H）
Mute sound [N]|静音（N）
Touch controls|触屏操作
Drag to look · Pinch to zoom|拖动观察 · 双指缩放
Movement joystick: drag up or down to move, left or right to turn|摇杆上下移动，左右转向
Move & steer|移动与转向
Jump|跳跃
Descend|下降
Hold to perform an action|按住执行动作
Search street or landmark|搜索街道或地标
Center on player|聚焦玩家
Street view around you|查看周边街景
GPS route|导航路线
Landmark|地标
Click anywhere to teleport & set your GPS route · Drag to pan · Scroll to zoom|点击传送并设置导航路线 · 拖动平移 · 滚轮缩放
Turn-by-turn directions|逐步导航
Person [1]|步行者（1）
Car · Yellow Cab [2]|黄色出租车（2）
Cyclist [3]|骑行者（3）
Helicopter [4]|直升机（4）
Taxi|出租车
ALT|高度
NYC Yellow Taxi|纽约黄色出租车
Loading city code and data...|正在加载城市程序和地图数据…
Compiling scene shaders|正在编译场景着色器
`;
const PACKS = {
  launch12:['en','极光九号 · LC-12 轨道发射',launch],
  launch17:['en','极光九号 · LC-17 轨道发射',launch],
  penguin:['en','企鹅生存 · 冰原漂流',`
Penguin Survival|企鹅生存
🐧 Penguin Survival|🐧 企鹅生存
Survive the melting ice for 90 seconds!|在不断融化的冰面上生存 90 秒！
Start Game|开始游戏
or|或
to move|移动
Space|空格
to jump|跳跃
Collect fish 🐟|收集小鱼 🐟
Avoid seals 🦭|躲避海豹 🦭
Don't fall in water!|小心落水！
You Win!|生存成功！
Victory!|生存成功！
Final Score|最终得分
You survived!|你活下来了！
You survived the melting ice!|你在融化的冰面上活了下来！
`],
  jarvis:['en','贾维斯 · 赛博朋克主控台',`
NEURAL INTERFACE|神经接口
System Time|系统时间
Uptime|运行时间
Core Temp|核心温度
Network|网络
ONLINE|在线
System Status|系统状态
LIVE|运行中
CPU Utilization|CPU 使用率
Memory Allocation|内存占用
Neural Load|神经负载
PWR|能源
NET|网络
SYNC|同步
Core Intelligence Matrix|核心智能矩阵
ACTIVE|活跃
STARK INDUSTRIES|斯塔克工业
ADVANCED AI CONSCIOUSNESS|高级人工智能
Neural Interface|神经接口
SECURE|安全连接
J.A.R.V.I.S. neural interface online. All systems nominal. How may I assist you?|贾维斯神经接口已上线。各系统运行正常。有什么可以帮您？
Enter command or query...|输入指令或问题…
Send|发送
System Terminal|系统终端
Loading neural kernel... OK|神经内核加载完成
Establishing secure links... OK|安全链路已建立
Rendering HUD environment... OK|仪表界面渲染完成
fully operational|全面启动
Processing|正在处理
operations/sec|次运算/秒
`],
  duo:['en','双屏构想 · iPhone Duo 3D 展台',`
Interactive 3D iPhone Duo. Drag to rotate. Scroll to zoom.|交互式 iPhone Duo 三维展品。拖动旋转，滚轮缩放。
Duo concept home|Duo 概念展首页
DESIGN STUDY|设计研究
OBJECTS OF POSSIBILITY|探索另一种可能
About the concept|关于此概念
Exhibit introduction|展品介绍
AN INDEPENDENT CONCEPT|独立设计概念
A familiar feeling.|熟悉的手感。
An entirely new dimension.|全新的尺度。
Two displays. One considered object.|两块屏幕，浑然一体。
A study in what could unfold.|探索展开后的可能。
NATURAL TITANIUM|原色钛金属
Device finish|机身颜色
Black titanium|黑色钛金属
Blue titanium|蓝色钛金属
THE COMPLETE OBJECT|整机展示
DESIGNED TO BE EXPLORED|自由探索
Drag to rotate · Scroll to zoom|拖动旋转 · 滚轮缩放
Close component details|关闭部件详情
Component selector|选择部件
THE ANATOMY|内部构造
10 SYSTEMS|十个系统
Beautifully together.|浑然一体。
Precision, from every perspective.|每个角度，都见精度。
Reset camera|重置视角
Toggle automatic rotation|切换自动旋转
FOLD ANGLE|折叠角度
Fold opening angle|设备展开角度
Exhibit controls|展品控制
Open device|展开设备
Fold device|折叠设备
Explode|分解
Reassemble|组装
Demonstrate|演示
A new perspective|换个角度
CONCEPT EXHIBIT|概念展品
IMAGINED. NOT ANNOUNCED.|独立构想，非官方发布。
REAL-TIME 3D|实时三维
INITIALIZING|正在初始化
Preparing your private viewing|正在准备展览
Close about dialog|关闭介绍窗口
A STUDY IN POSSIBILITY|探索设计可能
What if one|如果一台设备
became two?|能展开成两块屏幕？
iPhone Duo is an imaginary dual-screen device, explored as an independent industrial design concept. It is not an Apple product, announcement or leak.|iPhone Duo 是虚构的双屏设备，属于独立工业设计概念，并非苹果产品、官方发布或泄露消息。
Every surface and component in this exhibit is rendered in real time. The construction illustrates a plausible design direction; it is not a verified engineering specification.|展品的每个表面和部件都以实时三维渲染。结构仅用于表达设计方向，未经工程验证。
DRAG / Rotate|拖动 / 旋转
SCROLL / Zoom|滚轮 / 缩放
CLICK / Inspect a part|点击 / 查看部件
Explore the object|探索展品
COMPONENT|部件
Main Display|主显示屏
Secondary Display|副显示屏
Camera Module|摄像头模组
Logic Board|主板
Battery|电池
Hinge|铰链
Speaker|扬声器
Titanium Frame|钛金属边框
`],
  loong:['en','赤龙 · 双龙逐珠',`
Crimson Loong|赤龙
waking|正在苏醒
click for sound|点击开启声音
pure three.js · every mesh, texture and note is code · after @scottstts’ Dragon’s Nest|纯 Three.js · 网格、纹理与音符均由代码生成 · 灵感来自 @scottstts 的《Dragon’s Nest》
`],
  worm:['en','虫群怪物 · Worm Monster',`
Worm Monster|虫群怪物
He's been feeling huggy lately|它最近特别想拥抱别人
Next tip|下一条提示
Hold|按住
to run.|奔跑。
Push|将
Walk|移动摇杆
all the way to run.|推到底即可奔跑。
It won't save you, but it'll feel like a plan.|也许救不了你，至少像是有所准备。
Wash your hands after touching the worms. And before. And for the rest of your life.|接触虫子前后都要洗手。以后也别忘了。
Click|点击
to swing the bat.|挥舞球棒。
Tap|轻触
Hit|挥击
Hitting a man made of worms legally counts as gardening.|打一个由虫子组成的家伙，也算园艺吧。
Get worm'd|被虫群吞没
Click to replay|点击再试一次
`],
  paper:['en','纸上漫游 · Papertrails',`
Papertrails|纸上漫游
WASD / click to walk · Shift run · Ctrl slow · Tab map · N night · M music · V view|WASD / 点击行走 · Shift 奔跑 · Ctrl 慢行 · Tab 地图 · N 夜间 · M 音乐 · V 视角
Map|地图
Day|白天
Night|夜间
Walk|行走
Run|奔跑
`],
  newyork:['en','曼哈顿漫游 · Slop New York',city+`
Slop New York|曼哈顿漫游
3D Interactive Slop New York Viewport|曼哈顿三维交互视口
Full New York City street map [M]|纽约街道全图（M）
Open the full New York City street map [M]|打开纽约街道全图（M）
Live NYC Street Radar Minimap|纽约街道实时小地图
Full New York City Interactive Street Map|纽约街道交互全图
Manhattan Street Atlas|曼哈顿街道图册
Empire State Building|帝国大厦
Times Square|时代广场
Chrysler Building|克莱斯勒大厦
Grand Central Terminal|中央车站
Bryant Park|布莱恩特公园
Flatiron Building|熨斗大厦
Central Park|中央公园
One World Trade Center|世贸中心一号楼
Close map [M / Esc]|关闭地图（M / Esc）
Fit all of Manhattan|查看曼哈顿全岛
All of Manhattan (125th St to Battery Park)|曼哈顿全域（125 街至巴特里公园）
You|你
Bridge / Hwy|桥梁 / 高速路
`],
  singapore:['en','新加坡街景 · 中央城区',city+`
Slop Singapore|新加坡街景
3D Interactive Slop Singapore Viewport|新加坡三维交互视口
Initializing WebGPURenderer & TSL Shaders...|正在初始化 WebGPU 渲染器与 TSL 着色器…
Thunderstorm [R]|雷暴（R）
Storm|雷暴
Navigate|导航
Full Singapore street map [M]|新加坡街道全图（M）
Open the full Singapore street map [M]|打开新加坡街道全图（M）
Live Singapore street radar minimap|新加坡街道实时小地图
Air Force|空军
Graphics settings|画质设置
Tree detail|树木细节
From the frame rate|按帧率自动调整
No trees outside the city centre|不显示市中心以外的树木
Go somewhere|前往地点
Where to|目的地
Pick a spot on the map…|在地图上选择地点…
Surprise me|随机目的地
Somewhere across town|城市里的某个地点
End the trip|结束行程
Show what it sees|显示自动驾驶视野
You drive|手动驾驶
Self-driving|自动驾驶
Crazy Taxi|疯狂出租车
Fare|车费
Near misses|惊险擦身
Earned|已赚取
How to go|移动方式
Republic of Singapore Air Force|新加坡共和国空军
F-15 wingman|F-15 僚机
Order a flypast|安排飞行表演
Formation|编队
Diamond|菱形
Echelon right|右梯队
Line abreast|横队
Line astern|纵队
Smoke|烟迹
Supersonic|超音速
Runways on the map|地图显示跑道
Flying the F-15SG|驾驶 F-15SG
Unlimited fuel|无限燃油
Bank assist|转弯保持高度
`],
  tokyo:['en','三维东京 · 涩谷街区',`
東京|东京
Shibuya|涩谷
starting…|正在启动…
textures|正在载入纹理
terrain|正在载入地形
city tiles|城市瓦片
Switch between the photorealistic city and the abstract model|在写实城市与抽象模型之间切换
Source on GitHub|在 GitHub 查看源码
Photorealistic|写实
Abstract|抽象模型
Traffic|交通
Clouds|云层
Birds|鸟群
Cars|车辆
Trains|列车
Time of day|一天中的时段
Daylight|日光
City|城市
View distance|视距
Load radius|加载半径
Map|地图
Lighting|光照
Weather|天气
Render|渲染
Resolution|分辨率
Shadows|阴影
Flight|飞行
`],
  racing:['en','赛道幽灵 · Starter Kit Racing',`
Create new track|创建新赛道
Edit this track|编辑这条赛道
Track Editor|赛道编辑器
Play track|试跑赛道
Test track|测试赛道
Share track|分享赛道
Back to race|返回竞速
Copy link|复制链接
Clear track|清空赛道
LAP|圈数
LAST|上圈
BEST|最佳
Show ghost|显示幽灵车
Hide ghost|隐藏幽灵车
Switch (C)|切换视角（C）
Eagle|俯瞰
Third person|第三人称
Hood|车头
Straight|直道
Corner|弯道
Finish|终点
Forest|森林
Tents|帐篷
Bump|坡道
Erase|擦除
Rotate|旋转
`,true],
  hexgl:['en','极速飞船 · HexGL',`
Controls: Keyboard|操作方式：键盘
Quality: High|画质：高
Quality: Very High|画质：极高
HUD: On|仪表：开启
HUD: Off|仪表：关闭
Godmode: Off|无敌模式：关闭
Godmode: On|无敌模式：开启
Click/Touch to continue.|点击或轻触继续。
Click anywhere to continue.|点击任意位置继续。
Concept and Development|概念与开发
Contributors|贡献者
Technologies|开发技术
Graphics|图形
HexMKI base model|HexMKI 基础模型
Track texture|赛道纹理
LAP|圈数
SPEED|速度
BOOST|加速
SHIELD|护盾
RACE COMPLETE|竞速完成
CONTROLS: KEYBOARD|操作方式：键盘
`,true],
  tiny:['en','微缩世界构建器 · Tiny World Builder',`
Tiny World|微缩世界
Builder|构建器
Perspective|透视
Orthographic|正交
↺ Reset|↺ 重置
Download as JSON|下载 JSON
⇩ Export|⇩ 导出
Load a JSON file|读取 JSON 文件
⇧ Import|⇧ 导入
Generate world from a prompt|根据提示词生成世界
✨ Generate|✨ 生成
Render|渲染
Render settings|渲染设置
Clear|清空
Generate Tiny World|生成微缩世界
Prompt|提示词
Provider|服务商
Model|模型
API key|API 密钥
(stored in this browser only)|（仅存于本浏览器）
Replaces the current world. The model returns JSON validated against|将替换当前世界。模型返回的 JSON 会按以下规范校验
Generate|生成
Post processing|后期处理
Scene / screen|场景 / 屏幕
Shadow quality|阴影质量
Balanced|均衡
Resolution|分辨率
View distance|可视距离
Visible size|可见范围
Lighting|光照
Clouds|云层
Cloud speed|云速
Tilt blur|移轴模糊
Tilt focus|移轴焦点
Ghost opacity|预览透明度
Ghost floors|地面预览
Ghost objects|物体预览
Post-processing only|仅作用于后期处理
Brightness|亮度
Saturation|饱和度
Contrast|对比度
Vignette|暗角
Warmth|色温
Tools:|工具：
drag pan|拖动平移
perspective|透视
Grass|草地
Path|小路
Dirt|泥土
Water|水面
House|房屋
Tree|树
Fence|围栏
Rock|岩石
Bridge|桥
Crop|作物
Corn|玉米
Wheat|小麦
Pumpkin|南瓜
Carrot|胡萝卜
Sunflower|向日葵
Tuft|草丛
Erase|擦除
`],
  toy:['en','木制玩具工坊 · Toy Maker',`
Toy Maker|木制玩具工坊
Build|搭建
Play|试玩
Duplicate|复制一个
Block|方块
Plank|木板
Wheel|轮子
Ball|球
Piece|零件
New toy|新建玩具
drag a piece onto the floor to start a toy|拖一件零件到地板上开始搭建
drag a piece onto the floor to start|拖一件零件到地板上开始
● recording…|● 录制中…
Download video|下载视频
Share link|分享链接
building the workshop…|正在准备工坊…
`],
  boba:['en','珍珠奶茶工坊 · Boba Bar',`
boba bar|珍珠奶茶工坊
3D bubble tea cup. Drag to turn it, tap it to shake.|三维奶茶杯。拖动旋转，点击摇晃。
Brown Sugar Tiger|黑糖虎纹奶茶
fresh milk · brown sugar · tapioca pearls|鲜奶 · 黑糖 · 木薯珍珠
Drag to turn · Tap the cup to shake|拖动旋转 · 点击摇晃
Matcha|抹茶
Taro|芋头
Milk Tea|奶茶
Straw|吸管
Ice|冰块
Pearls|珍珠
Shake|摇匀
`],
  rings:['en','水中套圈 · 三维怀旧玩具',`
How to play|玩法说明
Water Ring Toss Game|水中套圈
Press the|按下
cross|十字
and|与
plus|加号
buttons to push the rings towards the spikes! Drag the screen to look around.|按钮，把彩环推向立柱！拖动屏幕可环顾四周。
Physics|物理
debug|调试
gravity|重力
Pump|水泵
radius|半径
strength|力度
Specks|微粒
count|数量
size|大小
Speck Palette|微粒配色
Rings|彩环
Water|水体
Lighting|光照
Camera|镜头
`],
  stick:['en','火柴人与钢铁 · 单机版',`
STICK & STEEL|火柴人与钢铁
Shall we duel?|来一场决斗？
Play with a Bot|与电脑对战
Arming sword|单手剑
Iron mace|铁锤
Longsword|长剑
Ravenblade|鸦刃
Learn to Fight|战斗教学
WASD move · Mouse swing & guard|WASD 移动 · 鼠标挥斩和格挡
Menu|菜单
You|你
The challenger|挑战者
Practice|练习
G to drop · E to take iron mace|G 丢弃 · E 拾取铁锤
Victory|胜利
Defeat|失败
Round|回合
Rematch|再战
`],
  bayou:['en','沼泽气垫船 · Emerald Bayou',`
Emerald Bayou|翡翠沼泽
Emerald|翡翠
Bayou|沼泽
Loading Emerald Bayou|正在加载翡翠沼泽
Growing the near shore|正在生成近岸
Checking the emergency gear|正在检查应急装备
Free Ride|自由驾驶
Jobs|任务
JOBS BOARD|任务板
FISH|钓鱼
CHART|航图
FUEL|燃油
HULL|船体
ENGINE|引擎
Bounty|悬赏
Find a new fish camp|寻找新的钓鱼营地
FAIR|晴朗
FALLING|退潮
SPRING TIDE|大潮
WIND|风
Return to dock|返回码头
Controls|操作
First person|第一人称
Third person|第三人称
`],
  graveyard:['en','公路夜班 · Graveyard Shift',`
Graveyard Shift|公路夜班
Graveyard|公路
Shift|夜班
Round-based survival at the last stop on the highway|在公路最后一站迎战一波又一波敌人
Tip|提示
Loading materials|正在加载材质
Click for sound|点击开启声音
Click to play|点击进入游戏
Click to start|点击开始
Round|回合
Wave|波次
Ammo|弹药
Health|生命值
Reload|换弹
Buy|购买
Open door|开门
Power-ups glow on the ground for 25 seconds. Walk over one to take it.|增益道具会在地上发光 25 秒，走过去即可拾取。
The ammo crate out front fills whatever gun you're holding. Pistol ammo is 250; bigger guns cost more.|前面的弹药箱为手持武器补弹。手枪补弹 250，其他武器花费更高。
`],
  castle:['en','无限城 · 立体城堡漫游',`
Infinity Castle|无限城
無限城|无限城
rotate your device sideways|请横向旋转设备
the castle is wide|横屏更适合游览城堡
an endless procedural descent|无尽的程序化下降
TAKE WING|展翅飞行
狩 BEGIN THE HUNT|狩 · 开始挑战
日 TODAY'S CASTLE|日 · 今日城堡
FLAP|振翅
BRAKE|减速
Hunt|狩猎
Seed|种子
left stick steer|左摇杆转向
right drag look|右侧拖动环视
⛩ SETTINGS|⛩ 设置
`],
  moon:['en','月球车驾驶 · Moon Rover',`
Game viewport|游戏视口
REGOLITH|月壤
The Silence at Anaxagoras|阿那克萨戈拉斯的寂静
initialising telemetry link…|正在初始化遥测链路…
BEGIN DESCENT|开始下降
RESUME SURVEY|继续勘测
FREE SURVEY|自由勘测
SYSTEMS|系统
WebGL2 · GPU accelerated · headphones recommended|WebGL2 · GPU 加速 · 建议使用耳机
OPERATION|任务
ANAXAGORAS|阿那克萨戈拉斯
BODY|天体
LUNA · FAR SIDE|月球 · 背面
GRAVITY|重力
ATMOSPHERE|大气
NONE|无
SURFACE TEMP|地表温度
LAST CONTACT|最后联络
STATUS|状态
SILENT|静默
MISSION 01|任务 01
COLD START|冷启动
SOL PHASE|日照阶段
RANGE · SLED|距离 · 滑橇
ANAXAGORAS BASIN|阿那克萨戈拉斯盆地
SAMPLE BAY|样品舱
POWER|电量
THERMAL|热状态
INTEGRITY|完整性
WHEEL LOAD / SLIP|车轮载荷 / 打滑
GROUND PENETRATING RADAR|探地雷达
SUBSURFACE RETURN|地下回波
FIELD CODEX|现场档案
SELECT AN ENTRY|选择档案
Recovered fragments, sample analyses and Directorate telemetry appear here as you survey the basin.|勘测过程中找到的碎片、样品分析和指挥部遥测数据会记录在这里。
CODEX|档案
ABORT TO MENU|中止并返回菜单
ROVER CONTROL SCHEME|月球车操作方式
ACKNOWLEDGE|确认
`,true],
  tria:['en','三原质 · Tria Prima',`
TRIA PRIMA|三原质
RAISING THE ISLAND|正在生成岛屿
LAYING THE LAND|正在铺设地形
Begin|开始
Continue Journey|继续旅程
New Journey|开启新旅程
Inventory|背包
Craft|制作
Collect|采集
Gather|收集
Throw|投掷
Climb|攀爬
Alchemy|炼金
Water|水
Fire|火
Earth|土
Salt|盐
Sulfur|硫
Mercury|汞
Potion|药剂
Jump|跳跃
Interact|互动
`,true],
  derby:['en','撞车竞技 · Demolition Derby',`
DEMOLITION DERBY|撞车竞技
DEMOLITION|撞车
DERBY|竞技
FIGURE 8 RACE · THE BOWL · TOTAL DESTRUCTION|8 字赛道 · 碗形竞技场 · 全面撞车
FIGURE 8 RACE|8 字竞速
THE BOWL|碗形竞技场
TOTAL DESTRUCTION|全面撞车
CLICK FOR SOUND|点击开启声音
Select vehicle|选择车辆
Choose event|选择赛事
Position|名次
Damage|损伤
Race over|比赛结束
Back to menu|返回菜单
`,true],
  backroom:['fr','阈限空间漫游 · Backroom',`
Backroom|后室
Loading ...|正在加载…
Loading textures|正在加载纹理
Loading models|正在加载模型
Click to enter|点击进入
Click to play|点击开始
Move|移动
Crouch|下蹲
Jump|跳跃
`,true],
  little:['en','三维平台跳跃 · LittleJS',`
LittleJS|LittleJS 平台跳跃
Coins|金币
Arrows/WASD run — Space jump|方向键 / WASD 移动 · 空格跳跃
You win!|你赢了！
All coins collected!|已收集全部金币！
`,true],
  valley:['pt-BR','自由游戏 · 中世纪村庄经营',`
The Free Game, cenário da vila|《自由游戏》村庄场景
Seu navegador não consegue exibir o jogo. Tente abrir o link em um navegador atualizado.|当前浏览器无法显示游戏，请使用更新版本的浏览器。
THE FREE GAME|自由游戏
The Free|自由
Game|游戏
VERSÃO DE TESTES|测试版
Você planeja a vila.|由你规划村庄。
Seus moradores dão vida a ela.|村民让村庄焕发生机。
Preparando o jogo…|正在准备游戏…
Download do jogo|游戏下载
O primeiro carregamento pode levar um pouco mais de tempo.|第一次加载可能需要更长时间。
Não foi possível abrir a vila|无法打开村庄
Confira sua conexão e tente novamente.|请检查网络连接后重试。
Detalhes do erro|错误详情
Tentar novamente|重试
Seu primeiro caminho: ligue a praça à escola com uma estrada.|第一条路：用道路把广场和学校连起来。
Modelos 3D usados no jogo|游戏中的 3D 模型
Prédio principal de pedra e madeira, com telhados de barro e uma torre de relógio|石木结构的主建筑，配有瓦顶与钟楼。
Código e artes · construa sua versão ↗|源码和美术 · 制作自己的版本 ↗
Tamanho da janela|窗口大小
Amplie a janela para ver todos os controles.|放大窗口以查看全部控制。
Tela cheia|全屏
Fechar aviso|关闭提示
Carregando a vila…|正在加载村庄…
Baixando o jogo…|正在下载游戏…
Preparando o cenário…|正在生成场景…
Arquivos recebidos. A vila já vai aparecer.|文件已接收，村庄即将出现。
`],
  race300:['en','三亿分之一 · 在线竞速',`
ONLINE Sperm RACE|在线生命竞速
1 in 300M|三亿分之一
Only the first one becomes a life.|只有第一名才能成为生命。
Your name (max 14)|名字（最多 14 字）
Pick a photo to wear on your sperm head|选择头像照片
Icon saved|头像已保存
Fit your icon|调整头像
Drag the photo to position it|拖动照片调整位置
Photo size|照片大小
Use this|使用这张
Wrap: small patch ↔ whole head|头像大小：小贴片 ↔ 整个头部
Could not read the image|无法读取图片
Launch|发射
Practice|练习
Connecting…|正在连接…
Back to title|返回标题画面
PRESSURE|压力
Boost (Space / hold left click)|加速（按住空格或鼠标左键）
Sound on/off (M)|声音开关（M）
Disconnected from the server|已与服务器断开连接
Comfy Course|轻松赛道
Normal Course|普通赛道
Raging Course|狂暴赛道
Hell Course|地狱赛道
Choose a course|选择赛道
Random|随机
LAUNCH!!|发射！
Speed ring!|加速环！
Vagina|阴道
Cervix|子宫颈
Uterus|子宫
Race results|竞速结果
Boost|加速
Achievements|成就
Ranking|排行
Leaderboard|排行榜
Winners|获胜者
Play with CPU now|立即与电脑竞速
Skip|跳过
Send|发送
Ready|准备
`,true],
};

/* GoodCase in-page language selector. Application code and source text stay intact. */
(() => {
  'use strict';
  const config = document.querySelector('script[data-goodcase-locale]');
  if (!config) return;
  const key = config.dataset.goodcaseLocale;
  const pack = PACKS[key];
  if (!pack) return;
  const [original, title, pairs] = pack;
  const values = new Map();
  for (const line of (COMMON + '\n' + pairs).trim().split('\n')) {
    const [source, target] = line.split('|');
    if (source && target) values.set(source.trim().toLowerCase(), target.trim());
  }
  const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Use phrases and full labels only. Individual words must not affect names or arbitrary text.
  const fragments = [...values.keys()].filter(x => x.includes(' ') && !x.includes('↔')).sort((a,b) => b.length-a.length);
  const dynamic = new RegExp('(?<![\\w./@-])(?:' + fragments.map(escape).join('|') + ')(?![\\w./-])','gi');
  const savedKey = 'goodcase-language:' + key;
  let language = 'zh';
  try { if (localStorage.getItem(savedKey) === original) language = original; } catch {}
  const originalTitle = document.title;
  const textRecords = new WeakMap();
  const attributeRecords = new WeakMap();
  const cache = new Map();
  function translated(source) {
    if (cache.has(source)) return cache.get(source);
    const compact = source.trim().replace(/\s+/g, ' ');
    const exact = values.get(compact.toLowerCase());
    let result = exact ? source.replace(source.trim(), () => exact) : source;
    if (!exact && /[a-z]/i.test(source) && source.length < 700) {
      result = source.replace(dynamic, word => values.get(word.toLowerCase()));
      result = result.replace(/^([^:\n]{2,32})(\s*:\s*)(.+)$/s, (all, label, sep, value) => {
        const left = values.get(label.trim().toLowerCase());
        if (!left) return all;
        const right = values.get(value.trim().toLowerCase()) || value;
        return left + sep + right;
      });
    }
    if (cache.size >= 2000) cache.clear();
    cache.set(source, result);
    return result;
  }

  const ignored = 'script,style,code,pre,kbd,textarea,option:not([value]),[contenteditable],[data-goodcase-language-control]';
  function update(record, value) {
    const source = record && record.rendered === value ? record.source : value;
    const rendered = language === 'zh' ? translated(source) : source;
    return {source, rendered};
  }
  function text(node) {
    if (!node.parentElement || node.parentElement.closest(ignored)) return;
    const previous = node.data;
    if (!previous.trim() || previous.length > 1800 || /^\s*[\d\s.:/%–-]+\s*$/.test(previous)) return;
    const record = update(textRecords.get(node), previous);
    textRecords.set(node, record);
    if (record.rendered !== previous) node.data = record.rendered;
  }
  const attributes = ['title', 'aria-label', 'placeholder', 'alt'];
  function attrs(element) {
    if (element.closest(ignored)) return;
    const state = attributeRecords.get(element) || {};
    for (const attr of attributes) {
      const previous = element.getAttribute(attr);
      if (!previous || previous.length > 1800) continue;
      const record = update(state[attr], previous);
      if (record.rendered !== previous) {
        state[attr] = record;
        attributeRecords.set(element, state);
        element.setAttribute(attr, record.rendered);
      } else if (state[attr]) state[attr] = record;
    }
  }
  function tree(node) {
    if (node.nodeType === Node.TEXT_NODE) return text(node);
    if (node.nodeType !== Node.ELEMENT_NODE || node.closest(ignored)) return;
    attrs(node);
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode(candidate) {
        return candidate.nodeType === Node.ELEMENT_NODE && candidate.matches(ignored)
          ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      },
    });
    while (walker.nextNode()) {
      if (walker.currentNode.nodeType === Node.TEXT_NODE) text(walker.currentNode);
      else attrs(walker.currentNode);
    }
  }
  // Canvas games often localize the drawn label and the measured width together.
  if (pack[3] && globalThis.CanvasRenderingContext2D) {
    const proto = CanvasRenderingContext2D.prototype;
    for (const name of ['fillText','strokeText','measureText']) {
      const native = proto[name];
      if (!native) continue;
      proto[name] = function(value, ...args) {
        return native.call(this, language === 'zh' && typeof value === 'string' ? translated(value) : value, ...args);
      };
    }
  }

  const labels = {en:'English', ja:'日本語', fr:'Français', 'pt-BR':'Português'};
  function boot() {
    const panel = document.createElement('div');
    panel.dataset.goodcaseLanguageControl = '';
    panel.setAttribute('role','group');
    const zh = document.createElement('button');
    const source = document.createElement('button');
    zh.type = source.type = 'button';
    zh.lang = 'zh-CN';
    source.lang = original;
    zh.textContent = '中文';
    source.textContent = labels[original] || original;
    panel.append(zh, source);
    document.body.append(panel);
    const apply = () => {
      document.documentElement.lang = language === 'zh' ? 'zh-CN' : original;
      document.title = language === 'zh' ? title : originalTitle;
      panel.setAttribute('aria-label', language === 'zh' ? '界面语言' : 'Interface language');
      zh.setAttribute('aria-pressed', String(language === 'zh'));
      source.setAttribute('aria-pressed', String(language !== 'zh'));
      tree(document.body);
    };
    for (const event of ['pointerdown','mousedown','keydown','touchstart']) {
      panel.addEventListener(event, e => e.stopPropagation());
    }
    panel.addEventListener('click', event => {
      if (event.target !== zh && event.target !== source) return;
      event.stopPropagation();
      language = event.target === zh ? 'zh' : original;
      try { localStorage.setItem(savedKey, language); } catch {}
      apply();
    });
    const observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'characterData') text(record.target);
        else if (record.type === 'attributes') attrs(record.target);
        else for (const added of record.addedNodes) tree(added);
      }
      // Some app shells replace body contents after initialization.
      if (!panel.isConnected && document.body) document.body.append(panel);
    });
    observer.observe(document.body, {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:attributes});
    apply();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, {once:true});
  else boot();
})();

})();
