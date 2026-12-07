// Atelier de prononciation : les sons du japonais pour une oreille française.
// mp : paires minimales [mot A, sens A, mot B, sens B] · rep : mots à répéter [japonais, français]
export default {
  lessons: [
    {
      t: 'Les 5 voyelles', e: '🅰️', goal: 'prononcer des voyelles pures et nettes',
      tip: {
        t: 'Cinq voyelles, pas une de plus',
        b: 'Le japonais n’a que **5 voyelles**, toujours prononcées pareil :\n\n- **a** comme dans « papa »\n- **i** comme dans « lit »\n- **u** entre « ou » et « eu », **lèvres détendues** (ne les arrondis pas !)\n- **e** comme « é » dans « été »\n- **o** comme dans « mot »\n\n**Piège n°1 pour un francophone** : le `e` se dit toujours « é ». `ケーキ` (gâteau) = « kéki », pas « keuki ».\n\n**Piège n°2** : pas de nasales ! `ん` + voyelle ne fait jamais « an », « in » ou « on » à la française : `^健{けん}` se dit « kén-n », pas « quin ».',
        x: [['あ い う え お', 'a, i, u, e, o'], ['ケーキ', 'gâteau : « kéki »'], ['青{あお}い', 'bleu : « a-o-i », trois voyelles bien séparées']],
      },
      mp: [
        ['坂{さか}', 'pente (saka)', '酒{さけ}', 'saké, alcool (sake)'],
        ['赤{あか}', 'rouge (aka)', '秋{あき}', 'automne (aki)'],
        ['空{そら}', 'ciel (sora)', 'それ', 'cela (sore)'],
        ['家{いえ}', 'maison (ie)', '上{うえ}', 'dessus (ue)'],
      ],
      rep: [
        ['あいうえお', 'les cinq voyelles'],
        ['愛{あい}', 'l’amour'],
        ['青{あお}い', 'bleu'],
        ['おいしい', 'délicieux'],
        ['いいえ', 'non'],
        ['ケーキ', 'gâteau'],
      ],
    },
    {
      t: 'shi, chi, tsu, fu', e: '🐍', goal: 'maîtriser les consonnes qui piègent les Français',
      tip: {
        t: 'Lire le romaji « à la japonaise »',
        b: 'Le romaji est pratique, mais il ne se lit **pas** comme du français :\n\n- **u** = « ou » : `すし` = « soushi »\n- **sh** = « ch » : `し` = « chi »\n- **ch** = « tch » : `ち` = « tchi »\n- **ts** = « ts » collés : `つ` = « tsou »\n- **j** = « dj » : `じ` = « dji »\n- **h** se prononce, un souffle léger : `はい` = « haï »\n- **f** est un souffle doux, entre « f » et « h » : `ふ` (souffle comme pour refroidir une soupe)\n- **g** toujours dur : `ぎ` = « gui »\n\nEt `つ` n’est pas `す` : `月{つき}` (lune) ≠ `好{す}き` (aimer). Une confusion célèbre !',
        x: [['すし', '« soushi »'], ['ちょっと', '« tchotto »'], ['^富士山{ふじさん}', '« Foudjissan »']],
      },
      mp: [
        ['月{つき}', 'la lune (tsuki)', '好{す}き', 'aimer (suki)'],
        ['靴{くつ}', 'chaussure (kutsu)', '口{くち}', 'bouche (kuchi)'],
        ['火事{かじ}', 'incendie (kaji)', '菓子{かし}', 'gâteau, friandise (kashi)'],
        ['船{ふね}', 'bateau (fune)', '骨{ほね}', 'os (hone)'],
      ],
      rep: [
        ['すし', 'sushi'],
        ['ちょっと', 'un peu'],
        ['津波{つなみ}', 'tsunami'],
        ['^富士山{ふじさん}', 'le mont Fuji'],
        ['住所{じゅうしょ}', 'adresse'],
        ['失礼{しつれい} します', 'excusez-moi (en entrant, en partant)'],
      ],
    },
    {
      t: 'Le « r » japonais', e: '👅', goal: 'faire le r japonais, ni français ni anglais',
      tip: {
        t: 'Une petite tape de la langue',
        b: 'Le **r** japonais n’a rien à voir avec le « r » français (qui vient de la gorge) :\n\n- La **pointe de la langue** tape **une seule fois**, très vite, juste derrière les dents du haut.\n- C’est presque un « d » très léger, ou un « l » très rapide.\n- Comme le « r » espagnol de « pero », ou le « tt » américain de « better ».\n\nAstuce : dis « la-la-la » très vite, puis « da-da-da » : le `ら` japonais est **entre les deux**.\n\nN’essaie surtout pas de racler la gorge : `ありがとう` = « a-li-ga-to », avec la langue.',
        x: [['ありがとう', '« a-ri-ga-tô », r léger'], ['ラーメン', '« râ-mèn »'], ['よろしく', '« yo-ro-chi-kou »']],
      },
      mp: [
        ['色{いろ}', 'couleur (iro)', '井戸{いど}', 'puits (ido)'],
        ['腹{はら}', 'ventre (hara)', '肌{はだ}', 'peau (hada)'],
      ],
      rep: [
        ['ありがとう', 'merci'],
        ['ラーメン', 'ramen'],
        ['料理{りょうり}', 'cuisine'],
        ['冷蔵庫{れいぞうこ}', 'réfrigérateur'],
        ['よろしく お願{ねが}いします', 'ravi de vous connaître'],
        ['これ と それ', 'ceci et cela'],
      ],
    },
    {
      t: 'Voyelles longues', e: '➰', goal: 'tenir les voyelles longues : elles changent le sens',
      tip: {
        t: 'Long ou court : ce n’est pas un détail',
        b: 'En japonais, la **durée** d’une voyelle change le sens du mot !\n\n- `おばさん` (obasan) = tante, madame\n- `おばあさん` (obāsan) = grand-mère, vieille dame\n\nUne voyelle longue dure **deux temps**, comme si tu la disais deux fois sans couper. En romaji, on la note avec un trait : **ō**, **ū**, **ā**…\n\nAttention aux écritures trompeuses : `おう` se prononce souvent **ō** (`ありがとう` = arigatō) et `えい` souvent **ē** (`先生{せんせい}` = « sénsé »).',
        x: [['おばあさん', 'grand-mère : o-ba-a-san'], ['ありがとう', 'a-ri-ga-tô-ô'], ['コーヒー', 'kô-hî : deux voyelles longues']],
      },
      mp: [
        ['おばさん', 'tante, madame', 'おばあさん', 'grand-mère'],
        ['おじさん', 'oncle, monsieur', 'おじいさん', 'grand-père'],
        ['ここ', 'ici (koko)', '高校{こうこう}', 'lycée (kōkō)'],
        ['雪{ゆき}', 'neige (yuki)', '勇気{ゆうき}', 'courage (yūki)'],
        ['ビル', 'immeuble (biru)', 'ビール', 'bière (bīru)'],
        ['主人{しゅじん}', 'mari (shujin)', '囚人{しゅうじん}', 'prisonnier (shūjin)'],
      ],
      rep: [
        ['お母{かあ}さん', 'maman'],
        ['ありがとう', 'merci'],
        ['コーヒー', 'café'],
        ['^東京{とうきょう}', 'Tokyo'],
        ['大{おお}きい', 'grand'],
        ['先生{せんせい}', 'professeur'],
      ],
    },
    {
      t: 'Consonnes doubles', e: '⏸️', goal: 'faire la petite pause des consonnes doubles',
      tip: {
        t: 'Le petit っ : un temps de silence',
        b: 'Le petit `っ` double la consonne suivante : `きって` (kitte, timbre) ≠ `きて` (kite, viens).\n\nConcrètement, c’est **un temps de silence** : la bouche se met en position pour la consonne, **attend un battement**, puis la libère. Comme en italien : « pi**zz**a », « ma**mm**a ».\n\n- `きて` = ki-te (2 temps)\n- `きって` = ki-(pause)-te (3 temps)\n\nAstuce : tape dans tes mains à chaque temps, la pause compte pour un clap !',
        x: [['切手{きって}', 'timbre : ki-t-te'], ['ちょっと', 'un peu : tcho-t-to'], ['学校{がっこう}', 'école : ga-k-kô']],
      },
      mp: [
        ['来{き}て', 'viens ! (kite)', '切手{きって}', 'timbre (kitte)'],
        ['音{おと}', 'son, bruit (oto)', '夫{おっと}', 'mari (otto)'],
        ['坂{さか}', 'pente (saka)', '作家{さっか}', 'écrivain (sakka)'],
        ['過去{かこ}', 'passé (kako)', '括弧{かっこ}', 'parenthèse (kakko)'],
      ],
      rep: [
        ['ちょっと', 'un peu'],
        ['学校{がっこう}', 'école'],
        ['切符{きっぷ}', 'billet'],
        ['一緒{いっしょ}に', 'ensemble'],
        ['ずっと', 'tout le temps'],
        ['雑誌{ざっし}', 'magazine'],
      ],
    },
    {
      t: 'Le son ん', e: '👃', goal: 'prononcer le ん comme un vrai temps',
      tip: {
        t: 'ん : une syllabe à part entière',
        b: '`ん` est une syllabe complète, qui dure **un temps**. Il change de couleur selon le son qui suit :\n\n- devant **b, p, m** : il devient « m » → `新聞{しんぶん}` = « chimboun »\n- devant **k, g** : il se fait au fond de la gorge, comme « ng » → `元気{げんき}` = « guénnki »\n- en fin de mot : un son du nez, langue en l’air → `本{ほん}`\n\n**Jamais de nasale française** : `ん` ne transforme pas la voyelle d’avant. `ten` = « tèn-n », pas « tin ».\n\nDevant une voyelle, on le note **n’** : `禁煙{きんえん}` (kin’en, non-fumeur) ≠ `記念{きねん}` (kinen, souvenir).',
        x: [['新聞{しんぶん}', 'journal : « chim-boun »'], ['元気{げんき}', 'en forme'], ['禁煙{きんえん}', 'non-fumeur : kin’-en']],
      },
      mp: [
        ['禁煙{きんえん}', 'non-fumeur (kin’en)', '記念{きねん}', 'souvenir (kinen)'],
        ['単位{たんい}', 'unité, crédit (tan’i)', '谷{たに}', 'vallée (tani)'],
      ],
      rep: [
        ['新聞{しんぶん}', 'journal'],
        ['元気{げんき}', 'en forme'],
        ['日本{にほん}', 'Japon'],
        ['銀行{ぎんこう}', 'banque'],
        ['店員{てんいん}', 'vendeur, employé'],
        ['すみません', 'excusez-moi'],
      ],
    },
    {
      t: 'Voyelles chuchotées', e: '🤫', goal: 'avaler les « i » et « u » comme un natif',
      tip: {
        t: 'Pourquoi « desu » se dit « dess »',
        b: 'Entre deux consonnes « sourdes » (k, s, t, h, p, ch, ts) ou en fin de phrase après s, les voyelles **i** et **u** sont presque **chuchotées** :\n\n- `です` → « dess »\n- `ます` → « mass »\n- `好{す}き` → « ski »\n- `下{した}` → « shta »\n- `北{きた}` → « kta »\n\nC’est ce qui donne au japonais son rythme naturel. Si tu prononces tous les « u », ça sonne robotique !\n\nN’exagère pas non plus : la voyelle n’est pas supprimée, juste **soufflée sans voix**.',
        x: [['そう です。', '« sô dess »'], ['好{す}き です。', '« ski dess »'], ['失礼{しつれい} します。', '« chits-ré chi-mass »']],
      },
      rep: [
        ['です', 'c’est (« dess »)'],
        ['ます', 'terminaison polie (« mass »)'],
        ['好{す}き です', 'j’aime (« ski dess »)'],
        ['少{すこ}し', 'un peu (« skochi »)'],
        ['北{きた}', 'nord (« kta »)'],
        ['人{ひと}', 'personne (« h’to »)'],
        ['薬{くすり}', 'médicament (« ksouri »)'],
        ['失礼{しつれい} します', 'excusez-moi'],
      ],
    },
    {
      t: 'Les mélodies des mots', e: '🎼', goal: 'découvrir l’accent de hauteur du japonais',
      tip: {
        t: 'Pas de syllabe forte, mais des notes',
        b: 'En français, on appuie sur la dernière syllabe. En japonais, **on n’appuie sur rien** : chaque syllabe a la même force, mais la voix monte ou descend, comme deux **notes de musique** (haute / basse).\n\nCertains mots ne se distinguent **que** par leur mélodie :\n\n- `箸{はし}` (baguettes) : **HA**-shi ↘ (haut-bas)\n- `橋{はし}` (pont) : ha-**SHI** ↗ (bas-haut)\n\nPas de panique : le contexte suffit presque toujours à comprendre. L’important, c’est de **ne pas accentuer** les syllabes à la française, et d’imiter la mélodie de la voix que tu entends.',
        x: [['雨{あめ}', 'pluie : A-me ↘'], ['飴{あめ}', 'bonbon : a-ME ↗'], ['ありがとう', 'pas d’accent final à la française !']],
      },
      mp: [
        ['箸{はし}', 'baguettes (HA-shi ↘)', '橋{はし}', 'pont (ha-SHI ↗)'],
        ['雨{あめ}', 'pluie (A-me ↘)', '飴{あめ}', 'bonbon (a-ME ↗)'],
        ['神{かみ}', 'dieu (KA-mi ↘)', '紙{かみ}', 'papier (ka-MI ↗)'],
        ['牡蠣{かき}', 'huître (KA-ki ↘)', '柿{かき}', 'kaki, le fruit (ka-KI ↗)'],
      ],
      rep: [
        ['こんにちは', 'bonjour'],
        ['ありがとう', 'merci'],
        ['日本{にほん}', 'Japon'],
        ['お願{ねが}いします', 's’il vous plaît'],
        ['^東京{とうきょう}', 'Tokyo'],
        ['^大阪{おおさか}', 'Osaka'],
      ],
    },
    {
      t: 'Le rythme des mores', e: '🥁', goal: 'parler avec le rythme régulier du japonais',
      tip: {
        t: 'Une syllabe = un temps',
        b: 'Le japonais se parle comme un **métronome** : chaque « more » dure le même temps. Et `ん`, le petit `っ` et les voyelles longues comptent **chacun pour un temps** !\n\n- `^東京{とうきょう}` = to-o-kyo-o → **4 temps** (pas 2 !)\n- `日本{にほん}` = ni-ho-n → **3 temps**\n- `ちょっと` = cho-t-to → **3 temps**\n\nEntraîne-toi en tapant dans tes mains. C’est la clé d’un accent naturel… et pour ne pas confondre `病院{びょういん}` (hôpital, 4 temps) avec `美容院{びよういん}` (salon de coiffure, 5 temps) !',
        x: [['^東京{とうきょう}', 'to-o-kyo-o : 4 temps'], ['新幹線{しんかんせん}', 'shi-n-ka-n-se-n : 6 temps'], ['いらっしゃいませ', 'i-ra-s-sha-i-ma-se : 7 temps']],
      },
      mp: [
        ['病院{びょういん}', 'hôpital (byō-in)', '美容院{びよういん}', 'salon de coiffure (bi-yō-in)'],
        ['ちょっと', 'un peu (chotto)', 'ちょうど', 'pile, exactement (chōdo)'],
        ['来{く}る', 'venir (kuru)', '狂{くる}う', 'devenir fou (kuruu)'],
      ],
      rep: [
        ['^東京{とうきょう}', 'Tokyo (4 temps)'],
        ['^北海道{ほっかいどう}', 'Hokkaidō (6 temps)'],
        ['新幹線{しんかんせん}', 'shinkansen (6 temps)'],
        ['頑張{がんば}って', 'bon courage (5 temps)'],
        ['いらっしゃいませ', 'bienvenue (7 temps)'],
        ['お疲{つか}れ様{さま} です', 'merci pour ton travail (8 temps)'],
      ],
    },
    {
      t: 'Intonation et réactions', e: '🎭', goal: 'réagir et faire vivre la conversation',
      tip: {
        t: 'Les あいづち : montrer qu’on écoute',
        b: 'Au Japon, quand quelqu’un te parle, il faut **réagir souvent** par de petits mots : les `あいづち`. Sinon, ton interlocuteur croira que tu n’écoutes pas !\n\n- `はい` / `ええ` : oui, je t’écoute\n- `うん` : ouais (entre amis)\n- `へえ` (voix qui monte) : ah bon ? tiens !\n- `なるほど` : je vois, je comprends\n- `そう です ね` : c’est vrai\n- `本当{ほんとう}？` : vraiment ?\n\n**Intonation** : une question monte à la fin (`です か？` ↗), une affirmation descend. Et `そう です か` dit en descendant ↘ veut dire « ah, je vois », pas « vraiment ? ».',
        x: [['へえ、 すごい！', 'Ah oui ? Génial !'], ['なるほど。', 'Je vois.'], ['そう です か。', 'Ah, je vois. ↘']],
      },
      rep: [
        ['なるほど', 'je vois'],
        ['そう です ね', 'c’est vrai'],
        ['へえ、 すごい！', 'ah oui ? génial !'],
        ['本当{ほんとう}？', 'vraiment ?'],
        ['いい です ね', 'c’est bien, bonne idée'],
        ['そう なん です か', 'ah, c’est comme ça ?'],
      ],
    },
    {
      t: 'Mots étrangers', e: '🍔', goal: 'reconnaître et dire les mots venus d’ailleurs',
      tip: {
        t: 'Le français et l’anglais « à la japonaise »',
        b: 'Le japonais emprunte des milliers de mots (souvent à l’anglais) et les adapte à ses sons :\n\n- on ajoute des voyelles entre les consonnes : « France » → `^フランス` (Fu-ra-n-su)\n- **l** devient **r** : « Lyon » → `^リヨン`\n- **v** devient souvent **b** : « vanille » → `バニラ`\n- les voyelles longues remplacent les « r » anglais : « computer » → `コンピューター`\n\nPour les comprendre, **dis-les à la japonaise**, avec toutes les voyelles. Et ton prénom ? Léo devient `^レオ`, Emma `^エマ`, Lucas `^ルカ`, Chloé `^クロエ`…',
        x: [['^フランス', 'France : Fu-ra-n-su'], ['マクドナルド', 'McDonald’s : Ma-ku-do-na-ru-do'], ['アイスクリーム', 'glace (ice cream)']],
      },
      mp: [
        ['ビル', 'immeuble (building)', 'ベル', 'sonnette (bell)'],
        ['パン', 'pain', 'ペン', 'stylo (pen)'],
      ],
      rep: [
        ['^フランス', 'la France'],
        ['^パリ', 'Paris'],
        ['レストラン', 'restaurant'],
        ['クリスマス', 'Noël'],
        ['アイスクリーム', 'glace'],
        ['マクドナルド', 'McDonald’s'],
      ],
    },
  ],
};
