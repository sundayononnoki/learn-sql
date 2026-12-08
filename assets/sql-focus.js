(() => {
  // Titles with Chinese explanations, non-contiguous clauses, or different dialect spellings.
  const anchorRules = [
    ['SELECT', 'select projection'],
    ['SELECT|FROM|WHERE|ORDER BY', 'keywords query'],
    ['INT|INTEGER|NUMERIC|DECIMAL|DATE|CAST', 'data-types'],
    ['*|+|-|/|%', 'operators'],
    ['JOIN|ON|customer_id', 'relational rdbms'],
    ['JOIN|ON', 'self-join efficient-join'],
    ['JOIN', 'join'],
    ['LEFT JOIN|RIGHT JOIN|ON|COALESCE', 'dial-outer'],
    ['UNION ALL|UNION', 'union-all union-distinct'],
    ['FULL OUTER JOIN|FULL JOIN|LEFT JOIN|RIGHT JOIN|UNION ALL', 'full-join full-outer w3-full-join dial-full'],
    ['EXISTS|NOT EXISTS', 'exists-orders missing-orders'],
    ['COUNT ( DISTINCT', 'distinct-count'],
    ['FILTER|CASE|WHEN|THEN|ELSE', 'conditional-count'],
    ['ROW_NUMBER ( ) OVER', 'select-row-number'],
    ['ROW_NUMBER|PARTITION BY|ORDER BY', 'latest-per-customer'],
    ['@subquery', 'scalar nested'],
    ['@subquery|IN|EXISTS', 'column row correlated'],
    ['@subquery|FROM', 'derived'],
    ['LEFT JOIN|IS NULL|NOT EXISTS', 'integrity'],
    ['CREATE TEMP TABLE|CREATE TEMPORARY TABLE|CREATE TABLE', 'create-table quick-create-table'],
    ['DROP TABLE|DROP TEMPORARY TABLE', 'drop-table'],
    ['TRUNCATE TABLE|TRUNCATE|WITH PARTITIONS', 'truncate-table truncate-partitions'],
    ['CREATE VIEW|CREATE TEMP VIEW', 'view-create'],
    ['CREATE OR REPLACE VIEW|CREATE OR REPLACE TEMP VIEW|ALTER VIEW', 'view-change'],
    ['CREATE INDEX|DROP INDEX|SHOW INDEX|pg_indexes|sys.indexes', 'indexes'],
    ['CREATE INDEX', 'index-create'],
    ['EXPLAIN ANALYZE|EXPLAIN|SET STATISTICS IO|SET SHOWPLAN_ALL|SET SHOWPLAN_TEXT|SET SHOWPLAN_XML|CREATE INDEX', 'query-optimization analysis index-verify plan-io-time pg19-explain-io'],
    ['WHERE|ORDER BY', 'use-index'],
    ['GROUP BY|JOIN|@subquery', 'reduce-subquery'],
    ['WHERE|ORDER BY', 'index-choice'],
    ['BEGIN TRANSACTION|START TRANSACTION|BEGIN', 'begin'],
    ['ROLLBACK', 'quick-rollback rollback acid'],
    ['SAVE TRANSACTION|SAVEPOINT|ROLLBACK TO SAVEPOINT|ROLLBACK TRANSACTION', 'savepoint nested-save'],
    ['READ COMMITTED|SET TRANSACTION ISOLATION LEVEL', 'isolation'],
    ['CURRENT_USER|SUSER_SNAME|SESSION_USER|USER_NAME', 'security'],
    ['CREATE PROCEDURE|CALL|EXEC|EXECUTE', 'procedure'],
    ['CREATE FUNCTION|rv2_qty_function', 'function'],
    ['CREATE PROCEDURE|CREATE FUNCTION|CALL|EXEC|EXECUTE', 'routines'],
    ['WITH RECURSIVE|WITH|UNION ALL|MAXRECURSION', 'recursive recursive-cte-limit dial-recursive'],
    ['PIVOT|UNPIVOT|CASE|UNION ALL', 'pivot'],
    ['EXECUTE|PREPARE|DEALLOCATE PREPARE|sp_executesql|USING', 'dynamic dial-bind'],
    ['LIMIT|TOP|FETCH FIRST|FETCH NEXT', 'quick-top-n w3-top dial-pagination practice'],
    ['ORDER BY|ASC|DESC', 'quick-sort dial-stable-sort'],
    ['ORDER BY|LIMIT|TOP', 'stable-top'],
    ['ORDER BY|NULLS FIRST|NULLS LAST|CASE|IS NULL', 'dial-null-sort'],
    ['NULLS FIRST|NULLS LAST', 'nulls-order'],
    ['AS', 'alias'],
    ['AS|WHERE|@subquery', 'alias-filter'],
    ['WHERE', 'quick-filter'],
    ['<>|!=|IS NULL|IS NOT NULL|IS DISTINCT FROM|<=>', 'dial-where-null'],
    ['LIKE|@like', 'like like-one'],
    ['NOT LIKE|@like', 'not-like'],
    ['LIKE|ILIKE|LOWER|COLLATE|ESCAPE|@like', 'dial-like dial-case-like literal-like'],
    ['REGEXP_LIKE|REGEXP|RLIKE|~|~*|!~|!~*|@regex', 'dial-regex regex-anchors regex-classes regex-repeat regex-escape'],
    ['CONCAT|CONCAT_WS|@concat-op', 'dial-computed'],
    ['CREATE DATABASE|CREATE SCHEMA', 'quick-create-database'],
    ['DATABASE|DB_NAME|current_database|current_schema|SCHEMA_NAME', 'quick-current-database'],
    ['USE|\\connect|\\c', 'quick-switch-database'],
    ['SHOW TABLES|information_schema.tables|sys.tables|\\dt', 'quick-list-tables'],
    ['SHOW COLUMNS|DESCRIBE|information_schema.columns|sp_help|\\d', 'quick-table-columns'],
    ['INSERT INTO', 'quick-insert-one'],
    ['UPDATE|SET', 'quick-update-one'],
    ['DELETE FROM', 'quick-delete-one'],
    ['SELECT|DISTINCT|AS', 'dial-projection'],
    ['IS NOT DISTINCT FROM|IS DISTINCT FROM|<=>', 'null-safe'],
    ['IS NULL', 'where-null'],
    ['NOT EXISTS|NOT IN', 'not-in-null'],
    ['CAST|/|NULLIF', 'numeric-division'],
    ['>=|<', 'date-range'],
    ['DATE_TRUNC|DATEFROMPARTS|DATE_FORMAT|DATETRUNC|GROUP BY', 'month-group'],
    ['to_char|CONVERT|DATE_FORMAT|FORMAT', 'date-display'],
    ['AT TIME ZONE|CONVERT_TZ', 'time-zone'],
    ['CHAR_LENGTH|CHARACTER_LENGTH|LENGTH|LEN|DATALENGTH|OCTET_LENGTH', 'string-length'],
    ['JSON_OBJECT|JSONB_BUILD_OBJECT|JSONB_BUILD_ARRAY|FOR JSON PATH', 'nosql'],
    ['MERGE|ON DUPLICATE KEY UPDATE|ON CONFLICT', 'merge'],
    ['MERGE|WHEN MATCHED|WHEN NOT MATCHED|OUTPUT|RETURNING', 'merge-delete-output merge-delete'],
    ['UPDATE|SET|FROM', 'update-from update-join'],
    ['DELETE|USING|FROM', 'delete-using delete-join'],
    ['SELECT|INTO', 'select-into'],
    ['OUTPUT|INTO', 'output-trigger'],
    ['COPY|FROM STDIN|ON_ERROR|SET_NULL|SKIP|TO STDOUT|FORMAT', 'copy-stdin copy-errors copy-to copy-in-19 copy-out-19'],
    ['FETCH FIRST|FETCH NEXT|WITH TIES|TOP', 'fetch-ties top-ties'],
    ['TOP|PERCENT', 'top-percent'],
    ['OPENJSON|WITH', 'openjson openjson-schema'],
    ['OFFSET|FETCH NEXT|FETCH FIRST', 'offset-null-order'],
    ['INSERT INTO|EXEC|EXECUTE', 'insert-exec'],
    ['TOP|UPDATE', 'ordered-update'],
    ['OVERRIDING SYSTEM VALUE|OVERRIDING USER VALUE', 'overriding'],
    ['OPENROWSET|BULK', 'bulk-single bulk-read'],
    ['BEGIN TRY|END TRY|BEGIN CATCH|END CATCH|XACT_STATE|XACT_ABORT', 'try-catch xact-abort'],
    ['CREATE DATABASE|USE|DATABASE|VERSION', 'setup'],
    ['CREATE SCHEMA|SET search_path|current_schema', 'setup-postgresql'],
    ['CREATE DATABASE|USE|DB_NAME', 'setup-sqlserver'],
    ['--|/*|*/', 'w3-comments'],
    ['@quoted|QUOTE_IDENT|QUOTENAME', 'dial-quote identifiers quoted-identifier'],
    ['@literal', 'escape-strings dollar-quote unicode-literal'],
    ['@qualified', 'object-names qualified-read'],
    ['@jsonpath|@>|?|@json-any-key|?&|#>|#>>|->|->>', 'jsonb-extract jsonb-presence jsonpath'],
    ['JSONB_SET|JSONB_INSERT|#>|#>>|->|->>', 'jsonb-edit'],
    ['ARRAY|ARRAY_LENGTH|ARRAY_DIMS|CARDINALITY|[|]', 'array-index array-dimensions'],
    ['@>|<@|&&|ANY|ALL', 'array-predicates'],
    ['EXECUTE WITH RESULT SETS|WITH RESULT SETS', 'result-sets'],
    ['CREATE INDEX|CREATE UNIQUE INDEX|WHERE|EXCLUDE', 'partial-index filtered-index conditional-exclusion'],
    ['UNNEST|WITH ORDINALITY', 'array unnest'],
    ['~|~*|!~|!~*', 'posix-operators'],
    ['@concat-op|CONCAT|CONCAT_WS', 'string-operators concat-operators'],
    ['CHAR_LENGTH|OCTET_LENGTH|CONVERT_TO|CONVERT_FROM|DATALENGTH|LEN|COLLATE', 'char-byte-encoding dial-encoding'],
    ['NORMALIZE|COLLATE|IS NORMALIZED|DATALENGTH', 'unicode-collation'],
    ['TRANSACTION_TIMESTAMP|STATEMENT_TIMESTAMP|CLOCK_TIMESTAMP|CURRENT_TIMESTAMP', 'clock-scope'],
    ['AT TIME ZONE|GENERATE_SERIES|date_add|date_subtract', 'daylight-boundary timezone-series'],
    ['SET CONSTRAINTS|SET TRANSACTION|SERIALIZABLE|BEGIN ISOLATION LEVEL', 'serializable-retry'],
    ['pg_advisory_lock|pg_try_advisory_lock|pg_advisory_unlock|pg_advisory_xact_lock|pg_try_advisory_xact_lock', 'advisory'],
    ['CREATE LOGIN|CREATE USER|EXECUTE AS USER|CONTAINMENT', 'login-user contained'],
    ['CREATE CERTIFICATE|ADD SIGNATURE|CREATE USER|SIGNATURE', 'module-signing'],
    ['CREATE POLICY|ENABLE ROW LEVEL SECURITY|WITH CHECK|CREATE SECURITY POLICY|FILTER PREDICATE|BLOCK PREDICATE', 'rls'],
    ['MASKED WITH|UNMASK', 'masking'],
    ['CREATE CERTIFICATE|CREATE SYMMETRIC KEY|OPEN SYMMETRIC KEY|ENCRYPTBYKEY|DECRYPTBYKEY', 'encryption'],
    ['CREATE SERVER AUDIT|CREATE DATABASE AUDIT SPECIFICATION|sys.fn_get_audit_file', 'audit'],
    ['ADD SENSITIVITY CLASSIFICATION|sys.sensitivity_classifications', 'classification'],
    ['CREATE UNIQUE INDEX|ON CONFLICT|NULLS NOT DISTINCT|WHERE', 'pg-index-unique'],
    ['EXPLAIN|BUFFERS|track_io_timing|PG_STAT_IO', 'pg-plan-io'],
    ['STRING_AGG|QUOTENAME|sp_executesql', 'dynamic-pivot'],
    ['sys.dm_exec_describe_first_result_set|sp_describe_first_result_set', 'describe'],
    ['ALTER SCHEMA|TRANSFER', 'schema-transfer'],
    ['CREATE TYPE|AS TABLE|DECLARE|READONLY', 'table-types tvp'],
    ['DATEFROMPARTS|DATEADD|DATEDIFF|EOMONTH', 'date-boundaries'],
    ['LIKE|DEFAULTS|INCLUDING GENERATED|INCLUDING ALL|GENERATED ALWAYS AS', 'like-generated'],
    ['CREATE VIEW|SECURITY_BARRIER|SECURITY_INVOKER|WITH LOCAL CHECK OPTION|WITH CASCADED CHECK OPTION|WITH CHECK OPTION', 'view-security'],
    ['SET IMPLICIT_TRANSACTIONS|BEGIN TRANSACTION|@@TRANCOUNT|COMMIT', 'modes'],
    ['READ_COMMITTED_SNAPSHOT|SET TRANSACTION ISOLATION LEVEL READ COMMITTED', 'rcsi'],
    ['SET DEADLOCK_PRIORITY|ERROR_NUMBER|BEGIN TRY|BEGIN CATCH', 'deadlock'],
    ['CREATE OR ALTER FUNCTION|RETURNS TABLE|RETURNS', 'functions'],
    ['CREATE MESSAGE TYPE|CREATE CONTRACT|CREATE QUEUE|CREATE SERVICE|BEGIN DIALOG CONVERSATION|SEND ON CONVERSATION|RECEIVE|END CONVERSATION', 'broker'],
    ['VERSION|VERSION_WITH_UPDATE|@@GLOBAL', 'version-query'],
    ['information_schema.PLUGINS|PLUGIN_NAME|PLUGIN_STATUS', 'ops'],
    ['@concat-op|::|OPERATOR', 'operator-overloads'],
    ['LENGTH|CONVERT_TO|::|pg_typeof', 'function-overloads'],
    ['CREATE TABLE|DECLARE|AS TABLE|@temporary', 'temp'],
    ['FOREIGN KEY|REFERENCES|NOCHECK CONSTRAINT|CHECK CONSTRAINT|WITH CHECK|WITH NOCHECK', 'foreign-key-trust'],
    ['CREATE OR ALTER VIEW|GO', 'create-or-alter'],
    ['SCHEMABINDING|CREATE UNIQUE CLUSTERED INDEX', 'indexed-view'],
    ['ALTER TABLE|SWITCH', 'switch'],
    ['LEDGER|APPEND_ONLY|SYSTEM_VERSIONING|sp_generate_database_ledger_digest|sp_verify_database_ledger', 'append-ledger updatable-ledger ledger-verify'],
    ['TO_TSVECTOR|TO_TSQUERY|PLAINTO_TSQUERY|TS_LEXIZE|@@', 'fts-dictionaries'],
    ['current_setting|server_version_num|SERVERPROPERTY|COMPATIBILITY_LEVEL', 'version-gates build-compat'],
    ['ON CONFLICT|DO SELECT', 'do-select do-select-19'],
    ['VACUUM|REPACK|WAIT FOR LSN|pg_settings|pg_sync_replication_slots', 'operations-19'],
    ['current_setting|standard_conforming_strings|md5_password_warnings', 'strings-and-auth'],
    ['ROW_NUMBER|RANK|DENSE_RANK|NTILE|PERCENT_RANK|CUME_DIST', 'ranking-distribution'],
    ['CREATE INDEX|CREATE UNIQUE INDEX|PERSISTED|WHERE', 'filtered-computed'],
    ['CREATE VECTOR INDEX|VECTOR_SEARCH|VECTOR_DISTANCE', 'vector-index vector-preview'],
    ['QUERY_STORE|sp_query_store_force_plan|sp_query_store_unforce_plan', 'query-store'],
    ['sys.dm_exec_requests|sys.dm_exec_sql_text|sys.dm_exec_query_stats', 'runtime-dmv'],
    ['CREATE EVENT SESSION|ALTER EVENT SESSION|DROP EVENT SESSION', 'extended-events'],
    ['pg_stat_activity|pg_stat_database|pg_stat_user_tables|pg_backend_pid', 'server-stats'],
    ['pg_settings|pg_file_settings', 'system-settings'],
    ['pg_database|pg_tablespace|current_database', 'database-tablespace'],
    ['CREATE COLLATION|COLLATE|pg_collation', 'collation'],
    ['CREATE SERVER|CREATE USER MAPPING|CREATE FOREIGN TABLE|IMPORT FOREIGN SCHEMA', 'foreign-data'],
    ['CREATE PUBLICATION|CREATE SUBSCRIPTION|pg_replication_slots|ALTER SUBSCRIPTION', 'pub-sub-slot'],
    ['CREATE SEQUENCE|nextval|ALTER SUBSCRIPTION', 'sequence-replication'],
    ['CREATE EXTENSION|ALTER EXTENSION|pg_extension|\\dx|\\conninfo', 'extensions-tools pg-object-extension-install'],
    ['REGR_COUNT|REGR_SLOPE|REGR_INTERCEPT|REGR_R2|CORR', 'regression'],
    ['CREATE DATABASE|COMPATIBILITY_LEVEL|SERVERPROPERTY', 'instance-database'],
    ['sp_configure|sys.configurations|DATABASE SCOPED CONFIGURATION', 'scope'],
    ['sys.databases|sys.objects|sys.dm_exec_sessions|sp_help', 'catalog-dmv'],
    ['RESTORE DATABASE|RESTORE LOG|RESTORE FILELISTONLY|NORECOVERY|RECOVERY', 'restore-chain'],
    ['DBCC CHECKDB|RESTORE VERIFYONLY', 'dbcc'],
    ['sp_add_job|sp_add_jobstep|sp_add_jobserver|sp_start_job', 'agent'],
    ['IsHadrEnabled|sys.availability_groups|sys.dm_hadr_availability_replica_states', 'always-on'],
    ['sp_helppublication|sp_helpsubscription|is_subscribed', 'replication'],
    ['CREATE EXTERNAL DATA SOURCE|CREATE EXTERNAL FILE FORMAT|CREATE EXTERNAL TABLE', 'polybase'],
    ['STRING_AGG|WITHIN GROUP|COMPATIBILITY_LEVEL', 'release-2017'],
    ['COLLATE|DATALENGTH|ALTER TABLE', 'release-2019'],
    ['GENERATE_SERIES|DATE_BUCKET|IGNORE NULLS|RESPECT NULLS', 'release-2022'],
    ['CREATE JSON INDEX|JSON_CONTAINS|@jsonpath', 'json-index'],
    ['VECTOR|VECTOR_DISTANCE', 'vectors vector-type'],
    ['EDIT_DISTANCE|EDIT_DISTANCE_SIMILARITY|JARO_WINKLER_DISTANCE|JARO_WINKLER_SIMILARITY', 'fuzzy'],
    ['REGEXP_LIKE|REGEXP_COUNT|REGEXP_INSTR|REGEXP_SUBSTR|REGEXP_REPLACE', 'regexp regexp-scalar'],
    ['CURRENT_DATE|DATEADD|GREATEST|LEAST', 'date-and-scalar'],
    ['PRODUCT|JSON_ARRAYAGG|JSON_OBJECTAGG', 'aggregate-additions'],
    ['CREATE EXTERNAL MODEL|sys.external_models', 'external-model'],
    ['CREATE EVENT TRIGGER|ddl_command_end|pg_event_trigger_ddl_commands', 'pg-trigger-event'],
    ['CREATE TYPE|CREATE DOMAIN|ENUM|ROW', 'pg-object-types'],
    ['CREATE AGGREGATE|SFUNC|STYPE|INITCOND', 'pg-object-aggregate'],
    ['CREATE TEXT SEARCH CONFIGURATION|ALTER TEXT SEARCH CONFIGURATION|ALTER MAPPING', 'pg-object-search'],
    ['CREATE ACCESS METHOD|CREATE OPERATOR CLASS|CREATE OPERATOR FAMILY', 'pg-object-index-extension'],
    ['PREPARE|EXECUTE|USING|DEALLOCATE PREPARE|sp_executesql', 'w3-parameters'],
    ['JSON_VALUE|JSON_QUERY|JSON_EXTRACT|->>|->', 'dial-json-engine'],
    ['INT4RANGE|INT4MULTIRANGE|DATERANGE|@>|&&|RANGE_AGG', 'ranges-multiple'],
    ['pg_catalog.pg_type|pg_type|typtype|typname', 'pseudo-signatures'],
    ['CREATE INDEX|JSON_VALUE|PERSISTED', 'json-text-index'],
    [':setvar', 'sqlcmd-variables'],
  ];

  const headingRules = [
    [/主键与外键|关系表、主键/, 'PRIMARY KEY|FOREIGN KEY|REFERENCES|SHOW CREATE TABLE'],
    [/^单列主键|^主键/, 'PRIMARY KEY|SHOW KEYS'],
    [/^外键/, 'FOREIGN KEY|REFERENCES|CHECK CONSTRAINT|NOCHECK CONSTRAINT'],
    [/^多列排序|^排序$|^按单列排序|^混合排序/, 'ORDER BY|ASC|DESC'],
    [/^查询一列|^选列/, 'SELECT|DISTINCT|AS'],
    [/^按多列分组|按月分组/, 'GROUP BY|DATE_TRUNC|DATEFROMPARTS|DATE_FORMAT'],
    [/^不等于/, '<>|!='],
    [/^优先级与括号/, 'AND|OR'],
    [/^完全限定名|限定名称|名称解析/, '@qualified'],
    [/^数据类型|行、列与数据类型|精确小数|数值与精度|精确数值/, 'CAST|INT|INTEGER|NUMERIC|DECIMAL|DATE|REAL|DOUBLE PRECISION|MONEY|SHOW COLUMNS'],
    [/执行计划|查询优化|执行分析|比较计划与实际执行/, 'EXPLAIN|EXPLAIN ANALYZE|SET SHOWPLAN_XML|SET STATISTICS IO|SET STATISTICS TIME'],
    [/^建立全文索引|^全文索引与词项/, 'FULLTEXT|CREATE FULLTEXT INDEX|TO_TSVECTOR|WEBSEARCH_TO_TSQUERY|CONTAINS|@@'],
    [/自然语言搜索|布尔搜索|布尔检索|分词检索|查询扩展/, 'MATCH|AGAINST|IN BOOLEAN MODE|IN NATURAL LANGUAGE MODE|WITH QUERY EXPANSION'],
    [/^% 匹配|^_ 匹配|通配符|模式位置|前缀、单字符/, 'LIKE|ILIKE|PATINDEX|ESCAPE|@like'],
    [/正则匹配|字符类|字符集与范围|次数与分组|起止位置|基本匹配、LIKE/, 'REGEXP|RLIKE|REGEXP_LIKE|LIKE|~|~*|!~|!~*|@regex'],
    [/^文本切片|^分段、替换|^字符串长度|^计算字段、拼接/, 'LEFT|RIGHT|SUBSTRING|CHAR_LENGTH|LENGTH|LEN|LOCATE|POSITION|CHARINDEX|CONCAT|CONCAT_WS|REPLACE|TRIM|UPPER|LOWER'],
    [/^算术表达式/, '*|+|-|/'],
    [/^位运算|^整数运算与位掩码/, '&|^|~|<<|>>|%|DIV'],
    [/日期运算|日期加减|数值取整与日期|^取日期和时间/, 'DATE_ADD|DATE_SUB|DATEADD|DATEDIFF|DATE_PART|EXTRACT|DATE_FORMAT|DATE_TRUNC|EOMONTH|CURRENT_TIMESTAMP|GETDATE|ROUND|CEIL|CEILING|FLOOR'],
    [/^数值函数/, 'ABS|ROUND|CEIL|CEILING|FLOOR|MOD|POWER|SQRT|SIGN'],
    [/^用函数处理 NULL/, 'COALESCE|NULLIF|IFNULL|ISNULL'],
    [/联结与结果|从客户联结|自联结|^保留零值|混合联结/, 'INNER JOIN|LEFT JOIN|RIGHT JOIN|JOIN|ON|COALESCE'],
    [/^自然联结/, 'NATURAL JOIN|USING|ON'],
    [/多级子查询|标量子查询|相关标量子查询/, '@subquery|EXISTS|IN'],
    [/^把查询结果复制|^INSERT SELECT/, 'SELECT|INTO|CREATE TABLE|AS|INSERT INTO'],
    [/^插入完整|^省略有默认值/, 'INSERT INTO|VALUES|DEFAULT'],
    [/^批量插入|^批量 VALUES/, 'INSERT INTO|VALUES|RETURNING|OUTPUT'],
    [/^更新与删除|^联结更新与删除|子查询提供更新值/, 'UPDATE|DELETE|FROM|USING|RETURNING|OUTPUT'],
    [/^清空表/, 'TRUNCATE TABLE|DELETE FROM|ROLLBACK'],
    [/^建表、默认|^自动编号|^IDENTITY、CHECK/, 'CREATE TABLE|DEFAULT|AUTO_INCREMENT|GENERATED BY DEFAULT AS IDENTITY|IDENTITY|CHECK|REFERENCES'],
    [/^引擎选择/, 'SHOW ENGINES|SHOW TABLE STATUS|ENGINE|InnoDB|MyISAM|MEMORY'],
    [/修改默认值与增删唯一/, 'ALTER TABLE|SET DEFAULT|DROP DEFAULT|ADD UNIQUE|DROP INDEX'],
    [/重命名与删除练习/, 'RENAME TABLE|DROP TABLE'],
    [/^通过视图复用|^格式化、过滤与计算列/, 'CREATE VIEW|CREATE OR REPLACE VIEW'],
    [/^查看与移除视图/, 'SHOW CREATE VIEW|DROP VIEW'],
    [/^创建和调用无参|^查看与移除过程/, 'CREATE PROCEDURE|CALL|SHOW CREATE PROCEDURE|DROP PROCEDURE'],
    [/游标|^声明、打开、读取/, 'CURSOR|DECLARE|OPEN|FETCH|CLOSE|DEALLOCATE'],
    [/触发器/, 'CREATE TRIGGER|CREATE OR ALTER TRIGGER|AFTER|BEFORE|FOR EACH ROW|FOR EACH STATEMENT|NEW|OLD|inserted|deleted'],
    [/^开始事务|^多表原子性|提交、回滚与保存点/, 'BEGIN TRANSACTION|BEGIN|START TRANSACTION|COMMIT|ROLLBACK|SAVEPOINT|SAVE TRANSACTION'],
    [/^字符集、字节|比较规则|显式 COLLATE|字符集转换/, 'CHARACTER SET|COLLATE|CONVERT|CHAR_LENGTH|LENGTH|DATALENGTH'],
    [/^创建账号|^改密、重命名/, 'CREATE USER|CREATE LOGIN|ALTER USER|ALTER LOGIN|RENAME USER|DROP USER'],
    [/角色|^授予|权限作用域/, 'CREATE ROLE|SET ROLE|ALTER ROLE|GRANT|REVOKE|DENY'],
    [/备份|恢复演练/, 'BACKUP DATABASE|BACKUP LOG|RESTORE DATABASE|RESTORE LOG'],
    [/行文件交换/, 'LOAD DATA|INTO OUTFILE|BULK INSERT|COPY'],
    [/^窗口排名|累计窗口|^窗口函数按需/, 'OVER|PARTITION BY|ROW_NUMBER|RANK|DENSE_RANK|LAG|IGNORE NULLS|RESPECT NULLS'],
    [/^复合索引|^表达式索引|^B-tree|^多列 B-tree/, 'CREATE INDEX|CREATE UNIQUE INDEX|USING|INCLUDE|WHERE|NULLS LAST|DESC'],
    [/^隔离级别|指定隔离级别/, 'SET TRANSACTION|SET TRANSACTION ISOLATION LEVEL|READ COMMITTED|SERIALIZABLE|REPEATABLE READ'],
    [/^选择四种行锁|^读取时锁定/, 'FOR UPDATE|FOR NO KEY UPDATE|FOR SHARE|FOR KEY SHARE|UPDLOCK'],
    [/^快照|导出和导入同一快照/, 'pg_export_snapshot|SET TRANSACTION SNAPSHOT|SNAPSHOT'],
    [/^两阶段提交/, 'PREPARE TRANSACTION|COMMIT PREPARED|ROLLBACK PREPARED'],
    [/^在提交时发出通知/, 'LISTEN|NOTIFY|pg_notify|UNLISTEN'],
    [/^隐式转换|类型优先级|^迁移旧 LOB/, 'CAST|CONVERT|::|ALTER TABLE'],
    [/^运算符优先级|算术运算符/, '+|-|*|/|%'],
    [/^物化视图/, 'CREATE MATERIALIZED VIEW|REFRESH MATERIALIZED VIEW|REFRESH MATERIALIZED VIEW CONCURRENTLY'],
    [/^数据库、数据库管理系统|数据库、模式、表和主键|样例数据与关系/, 'SHOW TABLES|SHOW CREATE TABLE|information_schema.tables|PRIMARY KEY|CREATE SCHEMA'],
    [/客户端与服务器|连接参数与当前身份|服务器版本|图形查询与管理工具|系统函数与会话|谁建立了连接/, 'CONNECTION_ID|CURRENT_USER|USER|VERSION|SERVERPROPERTY|current_setting|@@VERSION|DATABASE|DB_NAME|current_database'],
    [/^mysql 命令行操作/, '\\c|\\G|help|status'],
    [/^列出和选择数据库|当前数据库、模式与连接/, 'SHOW DATABASES|USE|DATABASE|DB_NAME|current_database|current_schema|SET search_path'],
    [/^列出表并查看定义|^列出练习表和字段定义/, 'SHOW TABLES|DESCRIBE|SHOW COLUMNS|SHOW CREATE TABLE|information_schema.tables|information_schema.columns'],
    [/^查看状态、警告和授权/, 'SHOW STATUS|SHOW SESSION STATUS|SHOW WARNINGS|SHOW GRANTS'],
    [/^查看错误与语句帮助/, 'SHOW ERRORS|HELP'],
    [/^自增与信息模式/, 'AUTO_INCREMENT|SHOW CREATE DATABASE|SHOW COLUMNS|information_schema.columns|information_schema.tables'],
    [/^跨表合并|^整体排序与分支限量/, 'UNION ALL|UNION|ORDER BY|LIMIT'],
    [/^排序规则影响|^对比排序和去重/, 'COLLATE|DISTINCT|ORDER BY'],
    [/^停用词、长度与中文分词/, '@@innodb_ft_min_token_size|@@ngram_token_size|MATCH|AGAINST'],
    [/^按时间段筛选|时间范围/, '>=|<|BETWEEN|DATE|DATE_ADD|DATEADD'],
    [/^在循环中调用/, 'CURSOR|LOOP|FETCH|CALL|CLOSE'],
    [/^用集合运算替代常见游标需求/, 'SUM|GROUP BY|COALESCE'],
    [/^检查、顺序与移除/, 'SHOW TRIGGERS|DROP TRIGGER|ACTION_ORDER'],
    [/^多语句校验和变更失败/, 'CREATE TRIGGER|BEFORE UPDATE|SIGNAL|SQLSTATE|RESIGNAL'],
    [/^ACID、隔离级别/, '@@session.transaction_isolation|SET TRANSACTION ISOLATION LEVEL|REPEATABLE READ|READ COMMITTED'],
    [/^服务器、库、表、列与连接各有设置|^转换字符串的字符集/, 'CHARSET|CONVERT|COLLATE|CHARACTER SET|@@character_set_server|@@character_set_database|@@collation_server|@@collation_database'],
    [/^统计、检查、修复与整理|^表统计刷新/, 'ANALYZE|ANALYZE TABLE|CHECK TABLE|REPAIR TABLE|OPTIMIZE TABLE|UPDATE STATISTICS'],
    [/^启动问题、日志和日志轮转/, 'SHOW VARIABLES|FLUSH LOGS'],
    [/^定位慢操作|^只终止自己发起/, 'SHOW FULL PROCESSLIST|SHOW PROCESSLIST|KILL QUERY|CONNECTION_ID'],
    [/^减少回传、重复查询与深分页/, 'LIMIT|OFFSET|ORDER BY|WHERE'],
    [/^比较改写与批量写入/, 'INSERT INTO|VALUES|EXPLAIN'],
    [/^唯一键、UPSERT/, 'ON DUPLICATE KEY UPDATE|ON CONFLICT|MERGE'],
    [/^绑定参数与动态查询|^参数化执行/, 'PREPARE|EXECUTE|USING|sp_executesql|DEALLOCATE PREPARE'],
  ];

  const topics = new Map(anchorRules.flatMap(([terms, anchors]) =>
    anchors.split(' ').map(anchor => [anchor, terms])));
  const symbols = new Map([['@concat-op', '||'], ['@json-any-key', '?|']]);
  const commentMarkers = new Set(['--', '/*', '*/']);
  const glossaryWords = /^(?:SQL|T-SQL|NOSQL|RDBMS|DBMS|MYSQL|POSTGRESQL|SQLSERVER|SQL SERVER|PG|SSMS|UTF|CSV|GA|A|B|N|NULL)$/iu;
  const routineBody = /\b(?:DO\s+\$|CREATE\s+(?:OR\s+REPLACE\s+)?(?:FUNCTION|PROCEDURE)\b)/iu;
  const functions = /^(?:SUM|COUNT(?:_BIG)?|AVG|MIN|MAX|LENGTH|LEN|LOWER|UPPER|SUBSTRING|REPLACE|FLOOR|ABS|MOD|ROUND|CEIL|CEILING|NULLIF|COALESCE|ISNULL|IFNULL|ROW_NUMBER|RANK|DENSE_RANK|LEAD|LAG|FIRST_VALUE|LAST_VALUE|REGEXP_\w+|JSON_\w+)$/u;

  function headingTerms(title) {
    const phrases = title.normalize('NFKC').match(/(?:\\|@@?)?[A-Za-z]\w*(?: +[A-Za-z]\w*)*/gu) || [];
    return phrases.flatMap(phrase => {
      if (glossaryWords.test(phrase)) return [];
      if (/^(?:SQL|PostgreSQL|MySQL|SQL Server)\s/iu.test(phrase)) return [];
      return [phrase];
    });
  }

  function syntaxFor(topic, title) {
    const direct = topics.get(topic.id);
    if (direct) return direct.split('|').map(term => term.trim()).filter(Boolean);
    const literal = headingTerms(title);
    const rule = headingRules.find(([pattern]) => pattern.test(title));
    if (!rule) return literal;
    return [...rule[1].split('|'), ...literal];
  }

  function endOfNestedComment(sql, start) {
    const delimiters = /\/\*|\*\//gu;
    delimiters.lastIndex = start + 2;
    let depth = 1;
    for (let match; (match = delimiters.exec(sql)); ) {
      depth += match[0] === '/*' ? 1 : -1;
      if (depth === 0) return delimiters.lastIndex;
    }
    return sql.length;
  }

  function tokenize(sql, dialect, offset = 0, scanBody = routineBody.test(sql)) {
    const mysql = dialect === 'mysql';
    const bracketName = dialect === 'sqlserver' ? String.raw`|\[(?:[^\]]|\]\])*\]` : '';
    const escape = mysql ? String.raw`\\[\s\S]|` : '';
    const quoted = String.raw`(?<identifier>"(?:[^"]|"")*"|` + String.raw`\x60(?:[^\x60]|\x60\x60)*\x60` + bracketName + ')';
    const literal = String.raw`(?<literal>[eE]'(?:''|\\[\s\S]|[^'\\])*'|(?:[NnXxBb]|[Uu]&)?'(?:''|` + escape + "[^'])*')";
    const comment = String.raw`(?<comment>/\*[\s\S]*?(?:\*/|$)|--[^\r\n]*` + (mysql ? '|#[^\\r\\n]*' : '') + ')';
    const dollar = String.raw`(?<dollar>\$(?:[a-zA-Z_][\w]*)?\$)[\s\S]*?\k<dollar>`;
    const word = String.raw`(?:@@?|\\|[:$]|#{1,2})?[\p{L}_][\p{L}\p{N}_$]*`;
    const operator = String.raw`#>>|->>|!~\*|<=>|::|#>|->|<>|!=|>=|<=|\|\||@>|<@|&&|\?\||\?&|~\*|!~|<<|>>|\+=|-=|\*=|/=|[0-9]+|\S`;
    const lexer = new RegExp([comment, dollar, literal, quoted, word, operator].join('|'), 'gu');
    const tokens = [];
    for (let match; (match = lexer.exec(sql)); ) {
      const start = offset + match.index;
      const groups = match.groups;
      let value = match[0];
      if (!mysql && groups.comment?.startsWith('/*') && value.indexOf('/*', 2) > 0) {
        lexer.lastIndex = endOfNestedComment(sql, match.index);
        value = sql.slice(match.index, lexer.lastIndex);
      }
      const end = start + value.length;
      if (groups.dollar && scanBody) {
        const size = groups.dollar.length;
        tokens.push(...tokenize(value.slice(size, -size), dialect, start + size, false));
      } else {
        const type = groups.comment ? 'comment' : groups.literal || groups.dollar ? 'literal' : groups.identifier ? 'identifier' : 'syntax';
        tokens.push({ value, key: value.toUpperCase(), type, start, end });
      }
    }
    return tokens;
  }

  function isRegexFunctionPattern(tokens, index) {
    let depth = 0;
    let argument = 0;
    for (let i = index - 1; i >= 0; i--) {
      const token = tokens[i].key;
      if (token === ')') depth++;
      else if (token === '(') {
        if (depth === 0) {
          return argument === 1 &&
            /^REGEXP_(?:LIKE|COUNT|INSTR|SUBSTR|REPLACE|MATCHES|SPLIT_TO_TABLE)$/u.test(tokens[i - 1]?.key);
        }
        depth--;
      } else if (depth === 0 && token === ',') argument++;
      else if (depth === 0 && token === ';') return false;
    }
    return false;
  }

  function specialRanges(term, tokens, index) {
    const token = tokens[index];
    const before = tokens[index - 1];
    const after = tokens[index + 1];
    const span = { start: token.start, end: token.end };
    if (term === '@quoted' && token.type === 'identifier') return [span];
    if (term === '@literal' && token.type === 'literal') return [span];
    if (term === '@temporary' && /^##?[\p{L}_]/u.test(token.value)) return [span];
    if (term === '@subquery' && token.key === 'SELECT' && before?.key === '(') return [span];
    if (term === '@qualified' && after?.key === '.' &&
        /^(?:[\p{L}_]|[\x60"\[])/u.test(token.value)) {
      const nextName = tokens[index + 2];
      if (nextName && /^(?:[\p{L}_]|[\x60"\[])/u.test(nextName.value)) return [{ start: token.start, end: nextName.end }];
    }
    if (term === '@jsonpath' && token.type === 'literal' && /^[Nn]?'\$/u.test(token.value)) return [span];
    if (token.type !== 'literal') return [];
    const matchOperator = before?.key === '(' ? tokens[index - 2]?.key : before?.key;
    const wildcard = term === '@like' && /^(?:LIKE|ILIKE|PATINDEX)$/u.test(matchOperator);
    const regexp = term === '@regex' &&
      (/^(?:REGEXP|RLIKE|~|~\*|!~|!~\*)$/u.test(matchOperator) || isRegexFunctionPattern(tokens, index));
    if (!wildcard && !regexp) return [];
    const metacharacters = wildcard ? /[%_]/gu : /\\+[^\r\n]|\[[^\]\r\n]+\]|\{\d+(?:,\d*)?\}|[()^$.*+?|]/gu;
    return Array.from(token.value.matchAll(metacharacters),
      match => ({ start: token.start + match.index, end: token.start + match.index + match[0].length }));
  }

  function compileTerms(terms) {
    return terms.map(raw => ({
      raw,
      parts: commentMarkers.has(raw) || (/^@[a-z]/u.test(raw) && !symbols.has(raw))
        ? [] : tokenize(symbols.get(raw) || raw, '', 0, false).filter(token => token.type === 'syntax').map(token => token.key),
    }));
  }

  function rangesFor(sql, tokens, patterns) {
    const ranges = [];
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      for (const { raw, parts } of patterns) {
        if (!parts.length) {
          if (token.type === 'comment' && commentMarkers.has(raw)) {
            const relative = raw === '*/' && token.value.endsWith(raw) ? token.value.length - 2
              : token.value.startsWith(raw) ? 0 : -1;
            if (relative >= 0) ranges.push({ start: token.start + relative, end: token.start + relative + 2 });
          } else {
            ranges.push(...specialRanges(raw, tokens, i));
          }
          continue;
        }
        if (token.type !== 'syntax' || parts[0] !== token.key) continue;
        if (parts.length === 1 && functions.test(token.key) && tokens[i + 1]?.key !== '(') continue;
        const matches = parts.every((word, j) => {
          const candidate = tokens[i + j];
          return candidate?.type === 'syntax' && candidate.key === word &&
            (!j || /^\s*$/u.test(sql.slice(tokens[i + j - 1].end, candidate.start)));
        });
        if (matches) ranges.push({ start: token.start, end: tokens[i + parts.length - 1].end });
      }
    }
    return ranges;
  }

  function applyRanges(code, sql, ranges) {
    if (!ranges.length) return;
    const sorted = ranges.sort((a, b) => a.start - b.start || b.end - a.end);
    const merged = [];
    for (const range of sorted) {
      const last = merged.at(-1);
      if (last && range.start < last.end) last.end = Math.max(last.end, range.end);
      else merged.push({ ...range });
    }
    const content = document.createDocumentFragment();
    let offset = 0;
    for (const { start, end } of merged) {
      content.append(sql.slice(offset, start));
      const focus = document.createElement('mark');
      focus.className = 'sql-focus';
      focus.textContent = sql.slice(start, end);
      content.append(focus);
      offset = end;
    }
    content.append(sql.slice(offset));
    code.replaceChildren(content);
  }

  function example(code) {
    const caption = code.closest('figure')?.querySelector('figcaption')?.textContent.trim() || '';
    if (/终端|PowerShell|操作系统命令|CSV 文件内容|^样例$/iu.test(caption) ||
        /^(?:bash|text)$/u.test(code.dataset.kind || '')) return null;
    const sql = code.textContent;
    const dialect = code.closest('[data-dialects]')?.dataset.dialects ||
      document.documentElement.dataset.nativeDialect || document.documentElement.dataset.dialect || '';
    const mode = /SQL Server/u.test(caption) ? 'sqlserver' : /MySQL/u.test(caption) ? 'mysql'
      : /PostgreSQL|psql/u.test(caption) ? 'postgresql' : dialect;
    return { code, sql, tokens: tokenize(sql, mode), mode, reference: /^(?:执行前查询|准备|回滚并复查)/u.test(caption) };
  }

  const primaryClauses = [
    'CREATE OR REPLACE FUNCTION', 'CREATE OR ALTER PROCEDURE', 'CREATE OR ALTER TRIGGER', 'CREATE UNIQUE INDEX',
    'CREATE TEMPORARY TABLE', 'CREATE TEMP TABLE', 'CREATE TABLE', 'ALTER TABLE', 'DROP TABLE',
    'CREATE INDEX', 'CREATE FUNCTION', 'CREATE PROCEDURE', 'CREATE TRIGGER', 'CREATE VIEW', 'ALTER VIEW',
    'CREATE SCHEMA', 'CREATE DATABASE', 'INSERT INTO', 'DELETE FROM', 'UPDATE', 'SELECT', 'EXPLAIN',
    'SHOW', 'SET', 'CALL', 'EXEC', 'EXECUTE', 'BEGIN', 'DECLARE', 'DO', 'WITH', 'USE',
  ];

  function init() {
    const fallback = compileTerms(primaryClauses);
    for (const topic of document.querySelectorAll('main .point, main section[id]')) {
      const title = topic.querySelector(':scope > h2')?.textContent.trim();
      if (!title) continue;
      const terms = compileTerms(syntaxFor(topic, title));
      const examples = Array.from(topic.querySelectorAll('pre code'))
        .filter(code => code.closest('.point, section[id]') === topic)
        .map(example).filter(Boolean);
      const matches = examples.map(item => rangesFor(item.sql, item.tokens, terms));
      const namedModes = new Set(examples.filter((_, i) => matches[i].length).map(item => item.mode));
      examples.forEach((item, i) => {
        const ranges = matches[i];
        if (!ranges.length && !item.reference && !namedModes.has(item.mode)) {
          // Conceptual sections and alternate dialects can use different SQL than the title.
          const first = rangesFor(item.sql, item.tokens, fallback)[0];
          if (first) ranges.push(first);
        }
        applyRanges(item.code, item.sql, ranges);
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
