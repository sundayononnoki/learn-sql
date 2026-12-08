"""Examples for the practical SQL chapter that follows the roadmap."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Table:
    title: str
    columns: tuple
    rows: tuple
    before: bool = False
    query: str | dict = ""


@dataclass(frozen=True)
class Topic:
    anchor: str
    title: str
    group: str
    sql: str | dict
    tables: tuple | dict
    explanation: str
    requirements: str | dict = "只读查询。"
    links: tuple = ()
    preparation: dict | None = None


def output(columns, *rows, title="预期结果"):
    return Table(title, tuple(columns.split()), rows)


def before(name, columns, *rows, query=""):
    return Table("执行前 · " + name, tuple(columns.split()), rows, True, query)


def fixture_query(table, columns, selected):
    key_columns = {"customers": ("customer_id",), "orders": ("order_id",),
                   "order_items": ("order_id", "product_id"), "products": ("product_id",)}
    terms = [
        f"{column} IN ({', '.join(values)})" if isinstance(values, tuple) else f"{column} = {values}"
        for column, values in selected.items()
    ]
    where = " WHERE " + " AND ".join(terms) if terms else ""
    return f"SELECT {', '.join(columns)} FROM @lab.{table}{where}\nORDER BY {', '.join(key_columns[table])};"


def temporary_copy(name, query):
    return {
        "postgresql": f"CREATE TEMP TABLE {name} AS\n{query};",
        "mysql": f"CREATE TEMPORARY TABLE {name} AS\n{query};",
        "sqlserver": query.replace("\nFROM", f"\nINTO #{name}\nFROM", 1) + ";",
    }


def practical_topics(fixtures):
    def source(name, fields, **match):
        cols = fields.split()
        return before(name, fields, *(tuple(row[col] for col in cols) for row in fixtures[name]
                                      if all(row[col] == value for col, value in match.items())),
                      query=fixture_query(name, cols, match))

    orders = source("orders", "order_id customer_id ordered_on status")
    order_dates = source("orders", "order_id ordered_on")
    cities = source("customers", "customer_id city")
    items = source("order_items", "order_id product_id qty unit_price", order_id="101", product_id="1")

    yield Topic("alias", "AS 给列和表起别名", "查询写法",
                """SELECT i.qty * i.unit_price AS line_total
FROM @lab.order_items AS i
WHERE i.order_id = 101 AND i.product_id = 1;""",
                (items, output("line_total", ("40.00",))),
                "i 是本查询内的表别名，line_total 是结果列名。其他查询仍用底表原名。")
    yield Topic("alias-filter", "列别名 用派生表在 WHERE 中筛选", "查询写法",
                """SELECT x.order_id, x.line_total
FROM (
    SELECT order_id, qty * unit_price AS line_total
    FROM @lab.order_items WHERE order_id = 101
) AS x
WHERE x.line_total >= 20;""",
                (source("order_items", "order_id product_id qty unit_price", order_id="101"),
                 output("order_id line_total", (101, "40.00"))),
                "同层 ORDER BY 可以用结果列别名。要按计算值做 WHERE 筛选，先用派生表或 CTE 给表达式命名，外层就能用这个列名。")
    yield Topic("logic-order", "AND / OR 用括号明确筛选范围", "查询写法",
                """SELECT order_id
FROM @lab.orders
WHERE (customer_id = 1 OR customer_id = 2) AND status = 'pending'
ORDER BY order_id;""",
                (source("orders", "order_id customer_id status"), output("order_id", (102,))),
                "AND 的优先级高于 OR。括号让待付款条件同时约束两个客户，只返回 102。去掉括号后，客户 1 的 101、103 也会出现。")
    yield Topic("left-join-filter", "LEFT JOIN 在 ON 里限制右表", "查询写法",
                """SELECT c.customer_id, o.order_id
FROM @lab.customers AS c
LEFT JOIN @lab.orders AS o
    ON o.customer_id = c.customer_id AND o.status = 'pending'
ORDER BY c.customer_id;""",
                (source("customers", "customer_id name"), source("orders", "order_id customer_id status"),
                 output("customer_id order_id", (1, None), (2, 102), (3, None), (4, None))),
                "ON 决定哪些右表行可以匹配，保留全部客户。把右表状态条件挪到 WHERE，补出的 NULL 行会被过滤。")
    yield Topic("stable-top", "ORDER BY 用唯一键稳定取前 N 行", "查询写法",
                {
                    "postgresql": "SELECT order_id, ordered_on FROM @lab.orders\nORDER BY ordered_on DESC, order_id DESC LIMIT 2;",
                    "mysql": "SELECT order_id, ordered_on FROM @lab.orders\nORDER BY ordered_on DESC, order_id DESC LIMIT 2;",
                    "sqlserver": "SELECT TOP (2) order_id, ordered_on FROM @lab.orders\nORDER BY ordered_on DESC, order_id DESC;",
                },
                (order_dates, output("order_id ordered_on", (104, "2025-02-02"), (103, "2025-02-02"))),
                "两笔订单同一天时，唯一的 order_id 决定谁先显示。分页也应明确全部排序键。")
    yield Topic("select-row-number", "ROW_NUMBER() 给 SELECT 第一列加自增行号", "查询写法",
                """SELECT ROW_NUMBER() OVER (ORDER BY ordered_on DESC, order_id DESC) AS row_no,
       order_id, ordered_on
FROM @lab.orders
ORDER BY ordered_on DESC, order_id DESC;""",
                (order_dates, output("row_no order_id ordered_on",
                                     (1, 104, "2025-02-02"), (2, 103, "2025-02-02"),
                                     (3, 102, "2025-02-01"), (4, 101, "2025-01-10"))),
                "把 ROW_NUMBER() 放在 SELECT 的第一项，结果就先显示从 1 开始的行号。"
                "OVER 里的 ORDER BY 决定编号顺序，外层 ORDER BY 决定显示顺序。"
                "这里用唯一的 order_id 区分同一天的订单。行号在查询时生成。"
                "如果想从 100 开始，在 OVER (...) 之后、AS row_no 之前加上 + 99。",
                links=(("窗口函数基础", "16-advanced.html#row-number"),
                       ("PostgreSQL 窗口查询", "https://www.postgresql.org/docs/current/tutorial-window.html"),
                       ("SQL Server ROW_NUMBER", "https://learn.microsoft.com/en-us/sql/t-sql/functions/row-number-transact-sql"),
                       ("MySQL 窗口函数", "https://dev.mysql.com/doc/refman/8.4/en/window-functions-usage.html")))
    yield from pattern_matching(source("products", "product_id name"))

    yield from result_sets()

    for anchor, operator, title, names in (
        ("exists-orders", "EXISTS", "EXISTS 找下过单的客户", ("Ana", "Bo", "Chen")),
        ("missing-orders", "NOT EXISTS", "NOT EXISTS 找没有订单的客户", ("Dina",)),
    ):
        yield Topic(anchor, title, "按条件查询与汇总",
                    f"""SELECT c.name
FROM @lab.customers AS c
WHERE {operator} (
    SELECT 1 FROM @lab.orders AS o WHERE o.customer_id = c.customer_id
)
ORDER BY c.customer_id;""",
                    (source("customers", "customer_id name"), source("orders", "order_id customer_id"),
                     output("name", *((name,) for name in names))),
                    "子查询只需判断有无匹配。Ana 有两笔订单，EXISTS 仍只保留一条 Ana 的客户记录。"
                    if operator == "EXISTS" else "子查询没有匹配时保留客户。Dina 没有订单。"
                    "如果名单列可能包含 NULL，NOT EXISTS 可直接检查匹配关系，避免 NOT IN 的空值问题。",
                    links=(("PostgreSQL 子查询表达式", "https://www.postgresql.org/docs/current/functions-subquery.html"),
                           ("MySQL EXISTS", "https://dev.mysql.com/doc/refman/8.4/en/exists-and-not-exists-subqueries.html")))
    yield Topic("distinct-count", "COUNT(DISTINCT) 统计有订单的客户数", "按条件查询与汇总",
                "SELECT COUNT(*) AS orders, COUNT(DISTINCT customer_id) AS customers\nFROM @lab.orders;",
                (source("orders", "order_id customer_id"), output("orders customers", (4, 3))),
                "一位客户可能有多笔订单。COUNT(*) 数订单行，COUNT(DISTINCT customer_id) 数不同的非空客户编号。",
                links=(("SQL Server COUNT", "https://learn.microsoft.com/en-us/sql/t-sql/functions/count-transact-sql"),
                       ("MySQL 聚合函数", "https://dev.mysql.com/doc/refman/8.4/en/aggregate-functions.html")))
    case_count = """SELECT COUNT(*) AS total_orders,
       COUNT(CASE WHEN status = 'paid' THEN 1 END) AS paid_orders
FROM @lab.orders;"""
    yield Topic("conditional-count", "FILTER / CASE 一次统计全部和已付款订单", "按条件查询与汇总",
                {"postgresql": """SELECT COUNT(*) AS total_orders,
       COUNT(*) FILTER (WHERE status = 'paid') AS paid_orders
FROM @lab.orders;""", "sqlserver": case_count, "mysql": case_count},
                (source("orders", "order_id status"), output("total_orders paid_orders", (4, 3))),
                "FILTER 只改变当前聚合接收的行。CASE 在状态不符时返回 NULL，COUNT(表达式) 会跳过它。"
                "同一条查询仍能统计 4 笔订单，其中 3 笔已付款。",
                links=(("PostgreSQL 聚合表达式", "https://www.postgresql.org/docs/current/sql-expressions.html"),
                       ("SQL Server COUNT", "https://learn.microsoft.com/en-us/sql/t-sql/functions/count-transact-sql")))
    yield Topic("latest-per-customer", "ROW_NUMBER 取每位客户的最新订单", "按条件查询与汇总",
                """WITH ranked AS (
    SELECT customer_id, order_id, ordered_on,
           ROW_NUMBER() OVER (
               PARTITION BY customer_id ORDER BY ordered_on DESC, order_id DESC
           ) AS rn
    FROM @lab.orders
)
SELECT customer_id, order_id, ordered_on
FROM ranked WHERE rn = 1 ORDER BY customer_id;""",
                (source("orders", "order_id customer_id ordered_on"),
                 output("customer_id order_id ordered_on",
                        (1, 103, "2025-02-02"), (2, 102, "2025-02-01"), (3, 104, "2025-02-02"))),
                "窗口在每位客户内单独编号。同日多单时，较大的订单号排在前面。外层再筛 rn = 1，"
                "没有订单的客户自然没有分组。",
                links=(("PostgreSQL 窗口查询", "https://www.postgresql.org/docs/current/tutorial-window.html"),
                       ("SQL Server ROW_NUMBER", "https://learn.microsoft.com/en-us/sql/t-sql/functions/row-number-transact-sql"),
                       ("MySQL 窗口函数", "https://dev.mysql.com/doc/refman/8.4/en/window-functions-usage.html")))

    yield Topic("where-null", "WHERE IS NULL 查缺失值", "NULL 与空白",
                "SELECT customer_id, city FROM @lab.customers WHERE city IS NULL;",
                (cities, output("customer_id city", (3, None))),
                "WHERE 只保留条件为 TRUE 的行。city = NULL 和 city <> '北京' 遇到 NULL 都得到 UNKNOWN。查已有城市用 IS NOT NULL。筛出非北京并包含缺失城市，可用 city <> '北京' OR city IS NULL。SQL Server 的 Unicode 字面量写成 N'北京'。")
    null_safe = {
        "postgresql": ("IS NOT DISTINCT FROM", ""),
        "sqlserver": ("IS NOT DISTINCT FROM", "N"),
        "mysql": ("<=>", ""),
    }
    yield Topic("null-safe", "NULL 安全比较 让两个缺失值相等", "NULL 与空白",
                {
                    mode: f"""WITH incoming AS (
    SELECT 1 AS customer_id, {prefix}'北京' AS city
    UNION ALL SELECT 2, NULL UNION ALL SELECT 3, NULL
)
SELECT c.customer_id, c.city, i.city AS incoming_city
FROM @lab.customers AS c JOIN incoming AS i ON i.customer_id = c.customer_id
WHERE c.city {operator} i.city ORDER BY c.customer_id;"""
                    for mode, (operator, prefix) in null_safe.items()
                },
                (cities, before("incoming", "customer_id city", (1, "北京"), (2, None), (3, None)),
                 output("customer_id city incoming_city", (1, "北京", "北京"), (3, None, None))),
                "这里找现有城市和导入城市一致的客户。客户 1 的城市相同，客户 3 两侧均缺失，都视为一致。客户 2 只有一侧缺失。",
                {"postgresql": "使用可访问练习表的查询连接。",
                 "sqlserver": "SQL Server 2022 或更新版本。",
                 "mysql": "使用可访问练习表的查询连接。"},
                (("PostgreSQL 比较谓词", "https://www.postgresql.org/docs/18/functions-comparison.html"),
                 ("SQL Server IS DISTINCT FROM", "https://learn.microsoft.com/en-us/sql/t-sql/queries/is-distinct-from-transact-sql")))
    yield Topic("count-null", "COUNT(*) 和 COUNT(列) 区分总行数与非空数", "NULL 与空白",
                "SELECT COUNT(*) AS customers, COUNT(city) AS known_city FROM @lab.customers;",
                (cities, output("customers known_city", (4, 3))),
                "COUNT(*) 数全部行。COUNT(city) 跳过 NULL，空字符串仍计入。")
    yield Topic("null-default", "COALESCE 给 NULL 设置显示值", "NULL 与空白",
                """SELECT customer_id, COALESCE(city, 'Unknown') AS displayed_city
FROM @lab.customers ORDER BY customer_id;""",
                (cities, output("customer_id displayed_city", (1, "北京"), (2, "上海"), (3, "Unknown"), (4, "北京"))),
                "从左到右取第一个非 NULL 的值。这里改的是查询显示，底表仍可用 IS NULL 查到缺失城市。")
    yield Topic("not-in-null", "NOT IN 遇到 NULL 时用 NOT EXISTS 查未匹配行", "NULL 与空白",
                """WITH exclusions AS (SELECT 2 AS customer_id UNION ALL SELECT NULL)
SELECT c.customer_id FROM @lab.customers AS c
WHERE c.customer_id NOT IN (SELECT customer_id FROM exclusions);

WITH exclusions AS (SELECT 2 AS customer_id UNION ALL SELECT NULL)
SELECT c.customer_id FROM @lab.customers AS c
WHERE NOT EXISTS (SELECT 1 FROM exclusions AS e WHERE e.customer_id = c.customer_id)
ORDER BY c.customer_id;""",
                (source("customers", "customer_id"), before("exclusions", "customer_id", (2,), (None,)),
                 output("customer_id", title="NOT IN 的结果"),
                 output("customer_id", (1,), (3,), (4,), title="NOT EXISTS 的结果")),
                "列表中含 NULL 时，没找到等值也无法断定“不在列表里”。NOT EXISTS 直接检查是否存在相等的排除项。")
    yield Topic("trim-blanks", "TRIM + NULLIF 清理首尾空格并识别空白值", "NULL 与空白",
                "SELECT TRIM('  Ana  ') AS clean_name,\n"
                "       NULLIF(TRIM('   '), '') AS missing_text;",
                (before("字符串参数", "name_text blank_text", ("␠␠Ana␠␠", "␠␠␠")),
                 output("clean_name missing_text", ("Ana", None))),
                "␠ 表示普通空格。TRIM 默认去除首尾的普通空格；全空格清理后可用 NULLIF 归一为 NULL。")
    control_chars = {
        "postgresql": ("chr(9)", "chr(160)", ""),
        "mysql": ("CHAR(9 USING utf8mb4)", "CONVERT(0xC2A0 USING utf8mb4)", ""),
        "sqlserver": ("NCHAR(9)", "NCHAR(160)", "N"),
    }
    yield Topic("invisible-space", "REPLACE 清理 Tab 和不换行空格", "NULL 与空白",
                {
                    mode: f"SELECT TRIM(REPLACE(REPLACE(raw_text, {tab}, ' '), {nbsp}, ' ')) AS clean_name\n"
                          f"FROM (SELECT CONCAT({tab}, {prefix}'Ana', {nbsp}) AS raw_text) AS s;"
                    for mode, (tab, nbsp, prefix) in control_chars.items()
                },
                (before("字符串参数", "raw_text", ("[Tab]Ana[NBSP]",)), output("clean_name", ("Ana",))),
                "先把制表符和不换行空格换成普通空格，再 TRIM。中间的普通空格会保留；换行符可用相同办法处理。")
    yield Topic("string-length", "字符数、字节数与尾随空格", "NULL 与空白",
                {
                    "postgresql": "SELECT CHAR_LENGTH('A ') AS chars, OCTET_LENGTH('A ') AS bytes;",
                    "mysql": "SELECT CHAR_LENGTH('A ') AS chars, LENGTH('A ') AS bytes;",
                    "sqlserver": "SELECT LEN(N'A ') AS len_result,\n       LEN(CONCAT(N'A ', N'_')) - 1 AS chars, DATALENGTH(N'A ') AS bytes;",
                },
                {
                    "postgresql": (before("字符串参数", "text", ("A␠",)), output("chars bytes", (2, 2))),
                    "mysql": (before("字符串参数", "text", ("A␠",)), output("chars bytes", (2, 2))),
                    "sqlserver": (before("nvarchar 字符串", "text", ("A␠",)), output("len_result chars bytes", (1, 2, 4))),
                },
                "␠ 表示尾随空格。SQL Server 的 LEN 跳过尾随空格，拼接非空格字符再减 1 可保留它。字节数随编码与数据类型变化。")

    yield Topic("numeric-division", "CAST 先转小数再相除", "数值与日期时间",
                """SELECT CAST(CAST(qty AS DECIMAL(8,2)) / 3 AS DECIMAL(8,2)) AS qty_per_box
FROM @lab.order_items WHERE order_id = 101 AND product_id = 1;""",
                (items, output("qty_per_box", ("0.67",))),
                "在除法前转换操作数，除法后再统一输出精度。PostgreSQL 与 SQL Server 两个整数相除会截断，MySQL 的 / 和 DIV 有不同语义。")
    yield Topic("date-range", "日期时间 WHERE 用半开区间筛整天或整月", "数值与日期时间",
                """SELECT order_id, ordered_on FROM @lab.orders
WHERE ordered_on >= CAST('20250201' AS DATE)
  AND ordered_on < CAST('20250301' AS DATE)
ORDER BY ordered_on, order_id;""",
                (order_dates, output("order_id ordered_on", (102, "2025-02-01"), (103, "2025-02-02"), (104, "2025-02-02"))),
                "包含起点、排除下一段的起点。时间戳列也可用这一思路覆盖最后一天所有时刻；边界参数应使用与列相容的日期时间类型。")
    month = {
        "postgresql": "CAST(date_trunc('month', CAST(ordered_on AS timestamp)) AS DATE)",
        "mysql": "CAST(DATE_FORMAT(ordered_on, '%Y-%m-01') AS DATE)",
        "sqlserver": "DATEFROMPARTS(YEAR(ordered_on), MONTH(ordered_on), 1)",
    }
    yield Topic("month-group", "按月分组 用月初日期作为分组键", "数值与日期时间",
                {mode: f"SELECT {expr} AS month_start, COUNT(*) AS order_count\n"
                       f"FROM @lab.orders GROUP BY {expr} ORDER BY month_start;"
                 for mode, expr in month.items()},
                (order_dates, output("month_start order_count", ("2025-01-01", 1), ("2025-02-01", 3))),
                "月初日期同时包含年和月，可按时间顺序排序。要先筛某个时间范围时，用原日期列和半开区间。")
    date_format = {
        "postgresql": "TO_CHAR(ordered_on, 'YYYY/MM/DD')",
        "mysql": "DATE_FORMAT(ordered_on, '%Y/%m/%d')",
        "sqlserver": "CONVERT(char(10), ordered_on, 111)",
    }
    yield Topic("date-display", "日期格式化 在输出时转换为文本", "数值与日期时间",
                {mode: f"SELECT {expr} AS display_date FROM @lab.orders\nWHERE order_id = 102;"
                 for mode, expr in date_format.items()},
                (source("orders", "order_id ordered_on", order_id="102"), output("display_date", ("2025/02/01",))),
                "按日期类型筛选、排序和计算，最后在 SELECT 中转为显示文本。日期解析时也应明确输入格式。")
    yield Topic("time-zone", "时区转换 将东京本地时间换算为 UTC", "数值与日期时间",
                {
                    "postgresql": "SELECT (TIMESTAMP '2025-02-01 09:00:00' AT TIME ZONE 'Asia/Tokyo')\n"
                                  "       AT TIME ZONE 'UTC' AS utc_value;",
                    "mysql": "SELECT CONVERT_TZ('2025-02-01 09:00:00', '+09:00', '+00:00') AS utc_value;",
                    "sqlserver": "SELECT CAST(CAST('2025-02-01T09:00:00' AS datetime2(0))\n"
                                 "       AT TIME ZONE 'Tokyo Standard Time' AT TIME ZONE 'UTC' AS datetime2(0)) AS utc_value;",
                },
                (before("时间参数", "local_time zone", ("2025-02-01 09:00:00", "东京（UTC+09:00）")),
                 output("utc_value", ("2025-02-01 00:00:00",))),
                "先指定源时间的时区，再转换到目标时区。存储时间点时约定 UTC；涉及夏令时的地区应使用具备规则的命名时区，MySQL 使用命名时区需加载时区表。",
                requirements={"postgresql": "只读查询。", "mysql": "示例使用 UTC 偏移量。",
                              "sqlserver": "SQL Server 2016+。可在 sys.time_zone_info 核对时区名称。"},
                links=(("PostgreSQL 日期时间函数", "https://www.postgresql.org/docs/18/functions-datetime.html"),
                       ("SQL Server AT TIME ZONE", "https://learn.microsoft.com/en-us/sql/t-sql/queries/at-time-zone-transact-sql"),
                       ("MySQL CONVERT_TZ", "https://dev.mysql.com/doc/refman/8.4/en/date-and-time-functions.html")))

    yield merge_topic(fixtures)
    yield from index_topics(orders)


def pattern_samples(*labels):
    values = "\n    UNION ALL ".join(
        f"SELECT {i} AS sample_id, '{label}' AS label" if i == 1 else f"SELECT {i}, '{label}'"
        for i, label in enumerate(labels, 1)
    )
    cte = f"WITH samples AS (\n    {values}\n)\n"
    preview = cte + "SELECT label FROM samples ORDER BY sample_id;"
    return cte, before("匹配样本", "label", *((label,) for label in labels), query=preview)


def regex_query(template, *patterns, column="label"):
    def predicate(mode, pattern):
        if mode == "sqlserver":
            return f"REGEXP_LIKE({column}, '{pattern}', 'c')"
        escaped = pattern.replace("\\", "\\\\")
        if mode == "mysql":
            return f"REGEXP_LIKE({column}, '{escaped}', 'c')"
        prefix = "E" if "\\" in pattern else ""
        return f"{column} ~ {prefix}'{escaped}'"

    return {mode: template.format(*(predicate(mode, pattern) for pattern in patterns))
            for mode in ("postgresql", "mysql", "sqlserver")}


def pattern_matching(products):
    group = "LIKE 与正则查询"
    like_links = (
        ("PostgreSQL LIKE", "https://www.postgresql.org/docs/current/functions-matching.html#FUNCTIONS-LIKE"),
        ("SQL Server LIKE", "https://learn.microsoft.com/en-us/sql/t-sql/language-elements/like-transact-sql"),
        ("MySQL LIKE", "https://dev.mysql.com/doc/refman/8.4/en/string-comparison-functions.html"),
    )
    regex_links = (
        ("PostgreSQL 正则语法", "https://www.postgresql.org/docs/current/functions-matching.html#FUNCTIONS-POSIX-REGEXP"),
        ("SQL Server 正则语法", "https://learn.microsoft.com/en-us/sql/relational-databases/regular-expressions/overview"),
        ("MySQL 正则语法", "https://dev.mysql.com/doc/refman/8.4/en/regexp.html"),
    )
    regex_requirements = {
        "postgresql": "用区分大小写的 ~ 匹配，~* 忽略大小写。",
        "mysql": "用 REGEXP_LIKE 的 c 标志区分大小写。示例使用默认字符串转义规则。",
        "sqlserver": "REGEXP_LIKE 需要 SQL Server 2025，数据库兼容级别至少为 170。c 表示区分大小写。",
    }
    yield Topic("like", "LIKE 用 % 匹配任意长度", group,
                """SELECT product_id, name FROM @lab.products
WHERE name LIKE 'SQL%'
ORDER BY product_id;""",
                (products, output("product_id name", (1, "SQL Basics"), (2, "SQL Practice"), (5, "SQLX"))),
                "LIKE 从头到尾匹配整段文本。% 代表零个或多个字符，SQL% 找以 SQL 开头的名称，"
                "%book% 找含有 book 的名称。大小写行为取决于数据库和比较规则。",
                links=like_links)
    yield Topic("like-one", "LIKE 用 _ 匹配恰好一个字符", group,
                """SELECT product_id, name FROM @lab.products
WHERE name LIKE 'SQL_'
ORDER BY product_id;""",
                (products, output("product_id name", (5, "SQLX"))),
                "_ 恰好匹配一个字符。SQL_ 要求 SQL 后面再有一个字符，所以只保留 SQLX。"
                "连续两个下划线要求匹配两个字符。",
                links=like_links)
    yield Topic("not-like", "NOT LIKE 排除以 SQL 开头的名称", group,
                """SELECT product_id, name FROM @lab.products
WHERE name NOT LIKE 'SQL%'
ORDER BY product_id;""",
                (products, output("product_id name", (3, "Notebook"), (4, "Pen"))),
                "NOT LIKE 保留匹配结果为假的行。字段值为 NULL 时结果是未知，WHERE 会把该行滤掉。"
                "要同时保留缺失值，可写 WHERE name NOT LIKE 'SQL%' OR name IS NULL。",
                links=like_links)
    cte, samples = pattern_samples("save_10%", "saveX10%", "save_10x")
    yield Topic("literal-like", "LIKE ESCAPE 按字面查找百分号和下划线", group,
                cte + "SELECT label FROM samples\nWHERE label LIKE 'save!_10!%' ESCAPE '!'\nORDER BY sample_id;",
                (samples, output("label", ("save_10%",))),
                "ESCAPE '!' 把 ! 指定为转义符。!_ 匹配下划线，!% 匹配百分号，!! 匹配一个感叹号。",
                links=like_links)

    yield Topic("regex-anchors", "正则 REGEXP_LIKE 用 ^ $ 和 . 限定位置与长度", group,
                regex_query("""SELECT product_id, name FROM @lab.products
WHERE {0}
ORDER BY product_id;""", "^SQL.$", column="name"),
                (products, output("product_id name", (5, "SQLX"))),
                "正则模式 SQL 会在任意位置找这个片段。^ 标记开头，$ 标记结尾，. 匹配一个字符。"
                "^SQL.$ 要求以 SQL 开头，后面恰好再有一个字符，所以只保留 SQLX。"
                "要匹配以 SQL 开头且后缀长度不限的商品名，LIKE 写 SQL%，正则可写 ^SQL.*。"
                "多行文本中，锚点和点号的换行行为要看引擎与标志。",
                regex_requirements, regex_links)
    cte, samples = pattern_samples("AX2", "BY7", "AXX", "AZ2", "by7")
    yield Topic("regex-classes", "正则 [] [^] () 和 | 表示字符类、分组和分支", group,
                regex_query(cte + """SELECT label,
       CASE WHEN {0} THEN 1 ELSE 0 END AS digit_suffix,
       CASE WHEN {1} THEN 1 ELSE 0 END AS non_digit_suffix
FROM samples ORDER BY sample_id;""", "^(AX|BY)[0-9]$", "^(AX|BY)[^0-9]$"),
                (samples, output("label digit_suffix non_digit_suffix",
                                 ("AX2", 1, 0), ("BY7", 1, 0), ("AXX", 0, 1), ("AZ2", 0, 0), ("by7", 0, 0))),
                r"[ABC] 匹配集合中的一个字符，[0-9] 匹配一个 ASCII 数字。[^0-9] 中方括号开头的 ^ 表示排除。"
                r"() 把内容组成一组，| 给出备选，(AX|BY) 匹配 AX 或 BY。"
                r"\d、\w、\s 分别表示数字、单词字符和空白字符，具体字符范围随引擎变化。",
                regex_requirements, regex_links)
    cte, samples = pattern_samples("A", "A1", "A12", "A123", "A1234")
    yield Topic("regex-repeat", "正则 * + ? {n,m} 控制重复次数", group,
                regex_query(cte + """SELECT label,
       CASE WHEN {0} THEN 1 ELSE 0 END AS zero_or_more,
       CASE WHEN {1} THEN 1 ELSE 0 END AS one_or_more,
       CASE WHEN {2} THEN 1 ELSE 0 END AS zero_or_one,
       CASE WHEN {3} THEN 1 ELSE 0 END AS two_to_three
FROM samples ORDER BY sample_id;""", "^A[0-9]*$", "^A[0-9]+$", "^A[0-9]?$", "^A[0-9]{2,3}$"),
                (samples, output("label zero_or_more one_or_more zero_or_one two_to_three",
                                 ("A", 1, 0, 1, 0), ("A1", 1, 1, 1, 0), ("A12", 1, 1, 0, 1),
                                 ("A123", 1, 1, 0, 1), ("A1234", 1, 1, 0, 0))),
                "* 表示零次或更多，+ 表示一次或更多，? 表示零次或一次。{n} 表示恰好 n 次，"
                "{n,} 表示至少 n 次，{n,m} 表示 n 到 m 次。量词只作用于紧挨在前面的字符、字符类或分组。",
                regex_requirements, regex_links)
    cte, samples = pattern_samples("v1.2", "v1x2", "v12.30")
    yield Topic("regex-escape", r"正则用 \. 或 [.] 匹配字面点号", group,
                regex_query(cte + """SELECT label FROM samples
WHERE {0}
ORDER BY sample_id;""", r"^v[0-9]+\.[0-9]+$"),
                (samples, output("label", ("v1.2",), ("v12.30",))),
                r"在正则里，\. 表示普通点号。[.] 也匹配字面点号，改用它就无需处理 SQL 字符串的反斜杠。"
                r"MySQL 默认写两个反斜杠来传入一个，开启 NO_BACKSLASH_ESCAPES 时写一个。"
                r"PostgreSQL 示例使用 E 字符串，SQL Server 示例直接写一个反斜杠。",
                regex_requirements, regex_links)


def result_sets():
    left = "SELECT customer_id FROM @lab.orders WHERE customer_id <= 2"
    right = "SELECT customer_id FROM @lab.orders WHERE customer_id >= 2"
    inputs = (
        before("查询 A", "customer_id", (1,), (1,), (2,), query=left + " ORDER BY customer_id, order_id;"),
        before("查询 B", "customer_id", (2,), (3,), query=right + " ORDER BY customer_id, order_id;"),
    )
    documentation = (("PostgreSQL 集合运算", "https://www.postgresql.org/docs/current/queries-union.html"),
                     ("MySQL 集合运算", "https://dev.mysql.com/doc/refman/8.0/en/set-operations.html"))
    for anchor, operator, title, values, explanation in (
        ("union-all", "UNION ALL", "UNION ALL 合并两批结果并保留重复",
         (1, 1, 2, 2, 3), "两边总共返回 5 行，重复的客户编号全部保留。"
         "两边返回列的数量必须相同，对应位置的类型要兼容。整个结果的 ORDER BY 放在最后。"),
        ("union-distinct", "UNION", "UNION 合并结果并去重",
         (1, 2, 3), "两边结果按整行去重。本例只选客户编号，所以每个编号只出现一次。"
         "如果再加订单号，同一客户的不同订单仍是不同的行。"),
        ("intersect", "INTERSECT", "INTERSECT 取两批结果的交集",
         (2,), "只有客户 2 同时出现在两边。默认每条相同的结果只保留一行。"),
        ("except", "EXCEPT", "EXCEPT 找左边独有的结果",
         (1,), "客户 1 只在左边出现，虽然左边有两行，结果只保留一个 1。交换两边后会得到 3。"),
    ):
        sql = f"{left}\n{operator}\n{right}\nORDER BY customer_id;"
        intersection_or_difference = operator in {"INTERSECT", "EXCEPT"}
        microsoft = ("SQL Server INTERSECT / EXCEPT", "https://learn.microsoft.com/en-us/sql/t-sql/language-elements/set-operators-except-and-intersect-transact-sql") if intersection_or_difference else (
            "SQL Server UNION", "https://learn.microsoft.com/en-us/sql/t-sql/language-elements/set-operators-union-transact-sql")
        requirements = {"postgresql": "只读查询。", "sqlserver": "只读查询。", "mysql": "需要 MySQL 8.0.31 或更新版本。"} if intersection_or_difference else "只读查询。"
        yield Topic(anchor, title, "合并与比较结果集", sql,
                    (*inputs, output("customer_id", *((value,) for value in values))),
                    explanation, requirements, documentation + (microsoft,))


def merge_topic(fixtures):
    sql = {}
    preparation = {}
    preview = {}
    for mode, create, table in (
        ("postgresql", "CREATE TEMP TABLE", "rv2_order_sync"),
        ("sqlserver", "CREATE TABLE", "#rv2_order_sync"),
        ("mysql", "CREATE TEMPORARY TABLE", "rv2_order_sync"),
    ):
        preparation[mode] = (
            f"{create} {table} (order_id INT PRIMARY KEY, status VARCHAR(12));\n"
            f"INSERT INTO {table} SELECT order_id, status FROM @lab.orders WHERE order_id IN (101, 102);"
        )
        preview[mode] = f"SELECT order_id, status FROM {table} ORDER BY order_id;"
        if mode == "mysql":
            sql[mode] = (
                f"INSERT INTO {table} (order_id, status)\n"
                "VALUES (102, 'paid'), (105, 'pending') AS incoming\n"
                "ON DUPLICATE KEY UPDATE status = incoming.status;\n"
            )
        else:
            sql[mode] = (
                f"MERGE INTO {table} AS t\n"
                "USING (VALUES (102, 'paid'), (105, 'pending')) AS s(order_id, status)\n"
                "ON t.order_id = s.order_id\n"
                "WHEN MATCHED THEN UPDATE SET status = s.status\n"
                "WHEN NOT MATCHED THEN INSERT (order_id, status) VALUES (s.order_id, s.status);\n"
            )
        sql[mode] += preview[mode]
    existing = tuple((row["order_id"], row["status"]) for row in fixtures["orders"]
                     if row["order_id"] in {"101", "102"})
    return Topic(
        "merge", "MERGE / UPSERT 按订单号更新或插入", "数据同步",
        sql,
        (before("同步目标（临时表）", "order_id status", *existing, query=preview),
         before("同步来源", "order_id status", (102, "paid"), (105, "pending"),
                query="SELECT 102 AS order_id, 'paid' AS status UNION ALL SELECT 105, 'pending' ORDER BY order_id;"),
         output("order_id status", (101, "paid"), (102, "paid"), (105, "pending"), title="同步后")),
        "ON 用订单号识别同一行。来源 102 已存在便更新，105 尚未存在便插入，目标 101 保持原值。每个来源键应只有一行。MySQL 方案由主键或唯一键冲突触发。需要用 WHEN NOT MATCHED BY SOURCE 处理缺失目标时，先核对来源是否为完整快照。",
        {
            "postgresql": "PostgreSQL 15+。使用允许创建临时表的新连接。",
            "mysql": "MySQL 8.0.19+。使用主键触发的 UPSERT，需有创建临时表权限。",
            "sqlserver": "使用允许创建临时表的新连接。MERGE 语句以分号结束。",
        },
        (
            ("PostgreSQL MERGE", "https://www.postgresql.org/docs/18/sql-merge.html"),
            ("SQL Server MERGE", "https://learn.microsoft.com/en-us/sql/t-sql/statements/merge-transact-sql"),
            ("MySQL ON DUPLICATE KEY UPDATE", "https://dev.mysql.com/doc/refman/8.4/en/insert-on-duplicate.html"),
            ("PostgreSQL 停用缺失行示例", "../reference/33-postgresql-write.html#merge-action"),
            ("SQL Server 停用缺失行示例", "../reference/36-sqlserver-write.html#merge-source"),
        ),
        preparation=preparation,
    )


def index_topics(orders):
    predicate = "WHERE customer_id = 1 AND ordered_on >= CAST('20250201' AS DATE)\nORDER BY ordered_on, order_id;"
    cols = "order_id ordered_on"
    matched = output(cols, (103, "2025-02-02"))
    yield Topic(
        "index-choice", "选择索引 先看等值列、范围列和排序", "索引实操",
        "SELECT order_id, ordered_on FROM @lab.orders\n" + predicate, (orders, matched),
        "从频繁查询出发。本例先以 customer_id 等值定位，再对 ordered_on 做范围扫描，order_id 是并列时的排序键，因此可试 (customer_id, ordered_on, order_id)。常见 B-tree 对左侧键约束较强时更容易缩小扫描范围。还要衡量选择性、写入成本和已有索引。",
        links=(("PostgreSQL 多列索引", "https://www.postgresql.org/docs/18/indexes-multicolumn.html"),
               ("SQL Server 索引设计指南", "https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-index-design-guide"))
    )
    copies = temporary_copy("rv2_index_orders", "SELECT order_id, customer_id, ordered_on\nFROM @lab.orders")
    index_sql = {}
    for mode, setup in copies.items():
        table = "#rv2_index_orders" if mode == "sqlserver" else "rv2_index_orders"
        index_sql[mode] = (
            f"{setup}\nCREATE INDEX ix_rv2_customer_date ON {table} (customer_id, ordered_on, order_id);\n"
            f"SELECT order_id, ordered_on FROM {table}\n{predicate}"
        )
    yield Topic(
        "index-create", "CREATE INDEX 把多列索引建到查询对象上", "索引实操",
        index_sql, (orders, matched),
        "索引属于被查询的表。这段先复制练习订单，再在临时表上建索引。索引改变的是访问路径，查询仍返回订单 103。对已有业务表应先检查现有索引定义和执行计划。",
        "使用可创建临时表的新连接。同一会话重复练习时，另开连接可重新创建临时表。",
        (("第 11 章 · 查看和删除索引", "11-indexes.html#indexes"),)
    )
    sample_query = """SELECT o.order_id, ROW_NUMBER() OVER (ORDER BY o.order_id) AS sample_id
FROM @lab.orders AS o
CROSS JOIN @lab.order_items AS a CROSS JOIN @lab.order_items AS b
CROSS JOIN @lab.order_items AS c CROSS JOIN @lab.order_items AS d"""
    plan_sql = {}
    plan_setup = {}
    plan_preview = {}
    for mode, setup in temporary_copy("rv2_plan_orders", sample_query).items():
        table = "#rv2_plan_orders" if mode == "sqlserver" else "rv2_plan_orders"
        query = f"SELECT order_id FROM {table} WHERE sample_id = 1;"
        index = f"CREATE INDEX ix_rv2_sample ON {table} (sample_id);"
        plan_setup[mode] = setup
        prefix, suffix = ("SELECT TOP (2)", "") if mode == "sqlserver" else ("SELECT", " LIMIT 2")
        plan_preview[mode] = f"{prefix} sample_id, order_id FROM {table} ORDER BY sample_id{suffix};"
        if mode == "postgresql":
            analyze = "EXPLAIN (ANALYZE, BUFFERS, COSTS OFF) "
            plan_setup[mode] += f"\nANALYZE {table};"
            plan_sql[mode] = f"{analyze}{query}\n{index}\n{analyze}{query}"
        elif mode == "mysql":
            plan_sql[mode] = f"EXPLAIN ANALYZE {query}\n{index}\nEXPLAIN ANALYZE {query}"
        else:
            plan_sql[mode] = f"SET STATISTICS IO ON;\n{query}\n{index}\n{query}\nSET STATISTICS IO OFF;"
    sample = before("练习复制表（前两行，共 2500 行）", "sample_id order_id", (1, 101), (2, 101), query=plan_preview)
    yield Topic(
        "index-verify", "执行计划 对比加索引前后的实际读数", "索引实操",
        plan_sql,
        {
            "postgresql": (
                sample,
                output("阶段 实际访问路径 输出行数",
                       ("建索引前", "Seq Scan，过滤掉 2499 行", 1),
                       ("建索引后", "Index Scan using ix_rv2_sample", 1),
                       title="PostgreSQL 19.0 · 实测节选"),
            ),
            "mysql": (
                sample,
                output("阶段 实际访问路径 输出行数",
                       ("建索引前", "Table scan，读取 2500 行后过滤", 1),
                       ("建索引后", "Index lookup using ix_rv2_sample", 1),
                       title="MySQL 9.5.0 · 实测节选"),
            ),
            "sqlserver": (
                sample,
                output("阶段 order_id 计划观察",
                       ("建索引前", 101, "查看扫描节点和 logical reads"),
                       ("建索引后", 101, "检查是否用 ix_rv2_sample 查找"),
                       title="SQL Server · 预期结果与观察项"),
            ),
        },
        "用同一个连接和参数跑两次查询。PostgreSQL 看实际行数与 Buffers，MySQL 看实际行数与访问节点，SQL Server 看实际计划与 Messages 的 logical reads。计划和读数受数据分布、统计信息及缓存影响，记录实际观测后再判断收益。",
        {
            "postgresql": "使用可创建临时表的新连接。EXPLAIN ANALYZE 会执行这里的只读查询。",
            "mysql": "MySQL 8.0.18+。使用可创建临时表的新连接。",
            "sqlserver": "在 SSMS 中启用「包括实际执行计划」（Ctrl+M），账号需有 SHOWPLAN 权限。在同一新连接中按序运行。",
        },
        (
            ("PostgreSQL EXPLAIN", "https://www.postgresql.org/docs/18/sql-explain.html"),
            ("MySQL EXPLAIN ANALYZE", "https://dev.mysql.com/doc/refman/8.4/en/explain.html"),
            ("SQL Server 查看实际执行计划", "https://learn.microsoft.com/en-us/sql/relational-databases/performance/display-an-actual-execution-plan"),
        ),
        preparation=plan_setup,
    )
