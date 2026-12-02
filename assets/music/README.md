# 다섯 마을 수호대 Original Score

17곡의 멜로디·화성·편곡을 이 게임을 위해 새로 작성하고, 실제 악기 샘플을 사용하는 FluidSynth로 연주해 MP3 루프로 렌더링했습니다. Suno 등 외부 AI 음악 서비스로 생성한 곡은 아닙니다. 기존 게임·상업 음원의 선율이나 녹음을 가져오지 않았습니다.

편집 가능한 악보와 렌더러: [scripts/compose-music.py](../../scripts/compose-music.py). 각 곡의 길이·템포·편성·음량 분석은 [score.json](score.json)에 있습니다. 32마디, 약 64~113초이며, 두 번째 연주 주기를 추출해 잔향을 연결하고 루프 경계의 클릭을 줄였습니다. 재생기는 오디오 디코딩 뒤에도 경계의 3 ms를 부드럽게 처리합니다. 소리 파일은 클리핑 없이 RMS 약 -21 dBFS로 맞췄습니다.

| 구간 | 편성·분위기 |
| --- | --- |
| 시작·평화로운 도입 | 플루트, 하프, 따뜻한 현악기 |
| 저주가 퍼진 도입 | 낮은 클라리넷·피아노·현악기 |
| 햇살마을 | 플루트와 나일론 기타 |
| 온샘마을 | 클라리넷과 첼레스타 |
| 푸른들마을 | 오보에와 나일론 기타 |
| 물빛마을 | 플루트와 흐르는 하프 |
| 별고개마을 | 클라리넷과 맑은 첼레스타 |
| 복원된 다섯 마을 | 각 마을 선율을 장조·밝은 리듬으로 변주한 5곡 |
| 일반 전투 | 빠른 플루트·피치카토 현악기·가벼운 타악기 |
| 보스 전투 | 호른·현악기·팀파니 |
| 문제·자료·수호석 연결판 | 비브라폰·하프의 여백 있는 연주 |
| 우회길 달리기 | 플루트·피치카토와 빠른 리듬 |
| 복원·가호·수료식 | 시작 주제를 이어받는 플루트·하프·현악기 |

## Credits and license

The original melodic scores and arrangement data in `scripts/compose-music.py` are dedicated to the public domain under CC0-1.0. The rendered MP3 recordings are distributed under GNU GPL version 2; see [LICENSE.txt](LICENSE.txt).

Instrument samples: **TimGM6mb**, copyright 2004 Tim Brechbill and 2010 David Bolton, licensed GPL-2. The unmodified editable SoundFont is included at [source/TimGM6mb.sf2](source/TimGM6mb.sf2), with its original [copyright notice](source/SOUNDFONT-COPYRIGHT.txt). The SoundFont and synthesis tools are used during rendering; the browser plays the resulting MP3 recordings and does not load the SoundFont. FluidSynth is an external rendering dependency (LGPL-2.1+).

This music license applies to these music recordings and instrument sources; the site's separate code and image assets retain their respective terms. There is no third-party song recording or copied game melody in this score.


## Compact delivery edition

The public game uses `../audio/*.m4a`, retaining all 17 compositions as 16-bar A/B loops (approximately32–56seconds), stereo AAC at64kbps. The full32-bar MP3 recordings above are preserved as editable/reference originals. Generate the delivery edition with `python scripts/compose-music.py --compact`; `../audio/score.json` describes its exact loop lengths. The same music license and instrument credits apply. The compact static build links back to the complete source repository and original SoundFont rather than downloading rendering sources during gameplay.
