package dev.todoplanner.draw

/** 서버 /api/widget 응답을 그리기 코드가 쓰는 모양으로 옮긴 것 (아이폰 위젯이 쓰는 필드와 같다) */
class Task(val t: String, val s: Int?, val e: Int?, val x: Boolean, val k: Int)

/** 날짜의 이름: c = red | spc | due, r = 기간, h = 공휴일 */
class Name(val n: String, val c: String, val r: Boolean = false, val h: Boolean = false)

class Day(
    val date: String, val color: String = "", val names: List<Name> = emptyList(),
    val left: Int? = null, val total: Int = 0, val tasks: List<Task> = emptyList()
)

class Range(val n: String, val from: String, val to: String, val red: Boolean = false)
class Dday(val n: String, val date: String)
class Data(val days: List<Day>, val ranges: List<Range> = emptyList(), val ddays: List<Dday> = emptyList())

/** 위젯 하나를 그릴 때 필요한 것 전부 */
class Scene(
    val kind: String,              // main | day | week | month | dday
    val data: Data?,               // null이면 안내 문구(title · msg)를 그린다
    val today: String,             // YYYY-MM-DD
    val nowMin: Int,               // 지금 시각 (분)
    val dark: Boolean,
    val stamp: String = "",        // 구석의 "15:02 갱신" · "오프라인"
    val title: String = "", val msg: String = "",
    val corner: Float = 24f,       // 위젯 모서리 둥글기 (dp)
    val style: String = "glass",   // glass 투명(기본) | pearl 진주빛
    val inkDark: Boolean = false   // 투명 모양의 글자색: false 밝게 · true 어둡게
)
