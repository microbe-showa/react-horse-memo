import express, { Request, Response } from 'express'
import bodyParser from 'body-parser'
import dotenv from 'dotenv'
import { Pool } from 'pg'
import cors from 'cors'
import nodemailer from "nodemailer";

dotenv.config()

const app = express()
app.use(cors())
app.use(bodyParser.json())

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    host: process.env.PGHOST,
    port: process.env.PGPORT ? Number(process.env.PGPORT): undefined,
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,
    database: process.env.PGDATABASE,
})

/**
 * 競走馬検索API
 * GET /api/horses?name=xxx&showRetired=0or1
 */
app.get('/api/horses', async (req: Request, res: Response) => {
    try {
        const showRetired = String(req.query.showRetired ?? '0') === '1' ? 1 : 0
        const name = String(req.query.name ?? '').trim()

        // 全件検索は行わない
        if (!name) {
            return res.json([])
        }

        const sql = `
          SELECT
            h.id,
            h.name,
            h.sex,
            TO_CHAR(h.birth_date, 'YYYY/MM/DD') AS birth_date,
            h.trainer, 
            h.breeder, 
            h.sire, 
            h.dam, 
            h.bloodmare_sire,
            h.training_center_id,
            h.del_flg,
            tc.training_center_name,
            ur.next_race_id,
            ur.next_race_name,
            TO_CHAR(ur.next_race_date, 'YYYY/MM/DD') AS next_race_date 
          FROM 
            horse h 
          LEFT JOIN 
            m_training_center tc 
          ON 
            tc.training_center_id = h.training_center_id
          LEFT JOIN (
            SELECT 
              e.race_id as next_race_id,
              e.horse_id,
              r.race_name as next_race_name,
              r.race_date as next_race_date
            FROM 
              t_race_entry e 
            JOIN 
              t_race r 
            ON 
              r.race_id = e.race_id 
            WHERE 
              r.race_date >= CURRENT_DATE 
          ) ur 
          ON 
            ur.horse_id = h.id
          WHERE 
            ($1::int = 1 OR COALESCE(h.del_flg, 0) = 0)
          AND
            h.name ILIKE '%' || $2 || '%' 
          ORDER BY 
            h.name ASC 
        `

        const result = await pool.query(sql, [showRetired, name])
        console.log("sql", sql)
        console.log("parameter", [showRetired, name])
        res.json(result.rows)
    } catch (e: unknown) {
        console.error(e)
        if (e instanceof Error) {
            res.status(500).json({ error: e.message })
        } else  {
            res.status(500).json({ error: '不明なエラー' })
        }
    }
})

/**
 * 競走馬登録API
 * POST /api/horses
 */
app.post('/api/horses', async (req: Request, res: Response) => {
    try {
        const {
            name,
            sex,
            birthDate,
            trainer,
            trainingCenterId,
            breeder,
            owner,
            sire,
            dam,
            bloodmareSire,
            grandsire,
            memo
        } = req.body

        const sql = `
            INSERT INTO horse (
                name,
                sex,
                birth_date,
                trainer,
                training_center_id,
                breeder,
                owner,
                sire,
                dam,
                bloodmare_sire,
                grandsire,
                memo
            ) 
            VALUES (
                $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12
            )
            RETURNING id
        `

        const result = await pool.query(sql, [
            name,
            sex,
            birthDate,
            trainer,
            trainingCenterId,
            breeder,
            owner,
            sire,
            dam,
            bloodmareSire,
            grandsire,
            memo
        ])
        res.status(201).json({ message: '登録しました。', id: result.rows[0].id})
        console.log("sql", sql)
    } catch (e: unknown) {
        console.error(e)
        if (e instanceof Error) {
            res.status(500).json({ error: e.message })
        } else  {
            res.status(500).json({ error: '不明なエラー' })
        }
    }
})

/**
 * 馬名重複チェック
 * GET /api/horses/exists
 */
app.get('/api/horses/exists', async (req: Request, res: Response) => {
    try {
        const name = String(req.query.name ?? '').trim()

        if (!name) {
            return res.json({ exists: false })
        }

        const sql = `
            SELECT EXISTS ( 
                SELECT 1 
                FROM horse
                WHERE name  = $1 
            ) AS exists 
        `

        const result = await pool.query(sql, [name])
        console.log("sql", sql)
        console.log("parameter", [name])
        res.json({ exists: result.rows[0]?.exists ?? false })
    } catch (e: unknown) {
        console.error(e)
        if (e instanceof Error) {
            res.status(500).json({ error: e.message })
        } else {
            res.status(500).json({ error: '不明なエラー' })
        }
    }
})

/**
 * レース一覧
 * GET /api/races
 */
app.get('/api/races', async (req: Request, res: Response) => {
    try {
        const sql = `
            SELECT
                race_id,
                TO_CHAR(race_date, 'YYYY/MM/DD') AS race_date,
                race_name,
                race_cource_id,
                race_type_id,
                distance,
                race_pace,
                purchase_amount,
                refund_amount,
                comment
            FROM
                t_race
            ORDER BY
                race_date DESC, race_id ASC
        `
        const result = await pool.query(sql)
        console.log("sql", sql)
        res.json(result.rows)
    } catch (e: unknown) {
        console.error(e)
        if (e instanceof Error) {
            res.status(500).json({ error: e.message })
        } else {
            res.status(500).json({ error: '不明なエラー' })
        }
    }
})

/**
 * レース登録
 * GET /api/races
 */
app.post('/api/races', async (req: Request, res: Response) => {
    try {
        const {
            raceName,
            raceDate,
            raceCourseId,
            raceTypeId,
            distance,
            racePace,
            comment
        } = req.body
        
        const sql = `
            INSERT INTO t_race (
                race_name,
                race_date,
                race_cource_id,
                race_type_id,
                distance,
                race_pace,
                comment
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7)
        `
        await pool.query(sql, [raceName, raceDate, raceCourseId, raceTypeId, distance, racePace, comment])
        console.log("sql", sql)
        console.log("parameter", [raceName, raceDate, raceCourseId, raceTypeId, distance, racePace, comment])
        res.status(201).json({ message: '登録しました。'})
    } catch (e: unknown) {
        console.error(e)
        if (e instanceof Error) {
            res.status(500).json({ error: e.message })
        } else {
            res.status(500).json({ error: '不明なエラー' })
        }
    }
})

/**
 * 出走登録
 * GET /api/races/upcoming
 */
app.get('/api/races/upcoming', async(req: Request, res: Response) => {
    try {
        const sql = `
            SELECT
                race_id as "raceId",
                to_char(race_date, 'YYYY/MM/DD') as "raceDate",
                race_name as "raceName"
            FROM
                t_race
            WHERE
                race_date >= CURRENT_DATE
            ORDER BY
                race_date ASC
        `
        const result = await pool.query(sql)
        console.log("sql", sql)
        res.json(result.rows)
    } catch (e) {
        console.error(e)
        res.status(500).json({ error: '直近開催のレース取得に失敗しました。'})
    }
})

/**
 * 出走登録API
 * POST /api/race-entry
 */
app.post('/api/race-entry', async(req: Request, res: Response) => {
    try {
        const { raceId, horseId } = req.body
        const sql = `
            INSERT INTO t_race_entry (
                race_id,
                horse_id
            ) VALUES ($1, $2)
            ON CONFLICT (race_id, horse_id)
            DO NOTHING
        `
        await pool.query(sql, [raceId, horseId])
        console.log("sql", sql)
        console.log("parameter", [raceId, horseId])
        res.status(201).json({ message: '出走登録に成功しました。'})
    } catch (e: unknown) {
        console.error(e)
        if (typeof e === "object" && e !==null && "code" in e && e.code === 23505) {
            res.status(409).json({ message: 'このレースはすでに出走登録済みです。'})
            return
        }
        res.status(500).json({ message: '出走登録に失敗しました。'})
    }
})

/**
 * 出走登録更新API
 * PUT /api/race-entry
 */
app.put('/api/race-entry', async(req: Request, res: Response) => {
    try {
        const { raceId, horseId, originalRaceId } = req.body
        const sql = `
            UPDATE
                t_race_entry
            SET
                race_id = $1
            WHERE
                horse_id = $2
            AND race_id = $3
        `
        await pool.query(sql, [raceId, horseId, originalRaceId])
        console.log("sql", sql)
        console.log("parameter", [raceId, horseId, originalRaceId])
        res.status(201).json({ message: '出走登録を更新しました。'})
    } catch (e: unknown) {
        console.error(e)
        res.status(500).json({ message: '出走登録の更新に失敗しました。'})
    }
})

/**
 * 出走取消API
 * DELETE /api/race-entry
 */
app.delete('/api/race-entry', async(req: Request, res: Response) => {
    try {
        const { horseId, raceId } = req.body
        const sql = `
            DELETE FROM
                t_race_entry
            WHERE
                horse_id = $1
            AND race_id = $2
        `
        await pool.query(sql, [horseId, raceId])
        console.log("sql", sql)
        console.log("parameter", [horseId, raceId])
        res.status(201).json({ message: '出走取消しました。'})
    } catch (e: unknown) {
        console.error(e)
        res.status(500).json({ message: '出走取消に失敗しました。'})
    }
})

/**
 * 出走馬一覧取得API
 * POST /api/races/:raceId/entries
 */
app.get("/api/races/:raceId/entries", async(req: Request, res: Response) => {
    try {
        const raceId = Number(req.params.raceId);

        const sql = `
            SELECT
                e.race_id AS "raceId",
                r.race_name AS "raceName",
                e.horse_id AS "horseId",
                e.grade,
                e.analysis_comment AS "raceComment",
                e.frame_no AS "frameNo",
                e.horse_no AS "horseNo",
                e.frame_color AS "frameColor",
                h.name AS "horseName",
                h.sex,
                TO_CHAR(h.birth_date, 'YYYY/MM/DD') AS "birthDate",
                h.memo AS "horseMemo"
            FROM
                t_race_entry e
            JOIN
                t_race r
            ON
                r.race_id = e.race_id
            JOIN
                horse h
            ON
                h.id = e.horse_id
            WHERE
                e.race_id = $1
            ORDER BY
                e.horse_no ASC,
                e.frame_no ASC,
                h.name
        `;

        const result = await pool.query(sql, [raceId])
        console.log("sql", sql)
        console.log("parameter", [raceId])
        res.json(result.rows)
    } catch (e: unknown) {
        console.error(e);
        res.status(500).json({ message: "出走馬一覧の取得に失敗しました。" })
    }
})

/**
 * 競走馬詳細取得API
 * GET /api/horses/:horseId
 */
app.get("/api/horses/:horseId", async(req: Request, res: Response) => {
    try {
        const horseId = Number(req.params.horseId)

        const sql = `
            SELECT
                h.id,
                h.name,
                h.sex,
                TO_CHAR(h.birth_date, 'YYYY-MM-DD') AS "birthDate",
                h.trainer,
                h.training_center_id AS "trainingCenterId",
                h.owner,
                h.breeder,
                h.sire,
                h.dam,
                h.bloodmare_sire AS "bloodmareSire",
                h.grandsire,
                h.memo,
                ur.next_race_id AS "nextRaceId",
                ur.next_race_name AS "nextRaceName",
                TO_CHAR(ur.next_race_date, 'YYYY/MM/DD') AS "nextRaceDate"
            FROM
                horse h
            LEFT JOIN (
                SELECT
                    e.horse_id,
                    e.race_id AS "next_race_id",
                    r.race_name AS "next_race_name",
                    r.race_date AS "next_race_date",
                    ROW_NUMBER() OVER (
                        PARTITION BY e.horse_id ORDER BY r.race_date ASC
                    ) AS rn
                FROM
                    t_race_entry e
                JOIN
                    t_race r
                ON
                    r.race_id = e.race_id
                WHERE
                    r.race_date >= CURRENT_DATE
            ) ur
            ON
                ur.horse_id = h.id
            AND ur.rn = 1
            WHERE
                id = $1
        `

        const result = await pool.query(sql, [horseId])
        console.log("sql", sql)
        console.log("parameter", [horseId])
        res.json(result.rows[0])
    } catch (e: unknown) {
        console.error(e)
        res.status(500).json({ message: "競走馬詳細の取得に失敗しました。"})
    }
})

/**
 * 競走馬更新
 * PUT /api/horses/:horseId
 */
app.put("/api/horses/:horseId", async(req: Request, res: Response) => {
    try {
        const horseId = Number(req.params.horseId)

        const {
            name,
            sex,
            birthDate,
            trainer,
            trainingCenterId,
            owner,
            breeder,
            sire,
            dam,
            bloodmareSire,
            grandsire,
            memo
        } = req.body

        const sql = `
            UPDATE
                horse
            SET
                name = $1,
                sex = $2,
                birth_date = $3,
                trainer = $4,
                training_center_id = $5,
                owner = $6,
                breeder = $7,
                sire = $8,
                dam = $9,
                bloodmare_sire = $10,
                grandsire = $11,
                memo = $12
            WHERE
                id =$13
        `

        await pool.query(sql, [
            name,
            sex,
            birthDate || null,
            trainer || null,
            trainingCenterId || null,
            owner || null,
            breeder || null,
            sire || null,
            dam || null,
            bloodmareSire || null,
            grandsire || null,
            memo || null,
            horseId
        ])
        console.log("sql", sql)
        console.log("parameter", [
            name, sex, birthDate, trainer, trainingCenterId, owner, breeder, sire, dam, bloodmareSire, grandsire, memo, horseId
        ])
        res.json({ message: "競走馬情報を更新しました。"})
        
    } catch (e: unknown) {
        console.error(e)
        res.status(500).json({ message: "競走馬情報の更新に失敗しました。"})
    }
})

/**
 * レース詳細取得API
 * GET /api/races/:raceId
 */
app.get("/api/races/:raceId", async(req: Request, res: Response) => {
    try {
        const raceId = Number(req.params.raceId)

        const sql = `
            SELECT
                race_id AS "raceId",
                race_name AS "raceName",
                TO_CHAR(race_date, 'YYYY-MM-DD') AS "raceDate",
                race_cource_id AS "raceCourseId",
                race_type_id AS "raceTypeId",
                distance,
                race_pace AS "racePace",
                purchase_amount AS "purchaseAmount",
                refund_amount AS "refundAmount",
                comment
            FROM
                t_race
            WHERE
                race_id = $1
        `

        const result = await pool.query(sql, [raceId])
        console.log("sql", sql)
        console.log("parameter", [raceId])
        res.json(result.rows[0])
    } catch (e: unknown) {
        console.error(e)
        res.status(500).json({ message: "レース詳細の取得に失敗しました。"})
    }
})

/**
 * レース更新
 * PUT /api/races/:raceId
 */
app.put("/api/races/:raceId", async(req: Request, res: Response) => {
    try {
        const raceId = Number(req.params.raceId)

        const {
            raceName,
            raceDate,
            raceCourseId,
            raceTypeId,
            distance,
            racePace,
            purchaseAmount,
            refundAmount,
            comment,
        } = req.body

        const sql = `
            UPDATE
                t_race
            SET
                race_name = $1,
                race_date = $2,
                race_cource_id = $3,
                race_type_id = $4,
                distance = $5,
                race_pace = $6,
                purchase_amount = $7,
                refund_amount = $8,
                comment = $9
            WHERE
                race_id =$10
        `

        await pool.query(sql, [
            raceName,
            raceDate || null,
            raceCourseId || null,
            raceTypeId || null,
            distance || null,
            racePace || null,
            purchaseAmount || null,
            refundAmount || null,
            comment || null,
            raceId,
        ])
        console.log("sql", sql)
        console.log("parameter", [
            raceName, raceDate, raceCourseId, raceTypeId, distance, racePace, purchaseAmount, refundAmount, comment, raceId
        ])
        res.json({ message: "レース情報を更新しました。"})
        
    } catch (e: unknown) {
        console.error(e)
        res.status(500).json({ message: "レース情報の更新に失敗しました。"})
    }
})

/**
 * 出走馬情報更新API
 * PUT /api/races/:raceId/entries/:horseId
 */
app.put('/api/races/:raceId/entries/:horseId', async(req: Request, res: Response) => {
    try {
        const raceId = Number(req.params.raceId)
        const horseId = Number(req.params.horseId)
        const  {
            grade,
            analysisComment,
            frameNo,
            horseNo,
            frameColor,
        } = req.body

        const sql = `
            UPDATE
                t_race_entry
            SET
                grade = $1,
                analysis_comment = $2,
                frame_no = $3,
                horse_no = $4,
                frame_color = $5
            WHERE
                race_id = $6
            AND horse_id = $7
        `
        await pool.query(sql, [grade, analysisComment, frameNo, horseNo, frameColor, raceId, horseId])
        console.log("sql", sql)
        console.log("parameter", [grade, analysisComment, frameNo, horseNo, frameColor, raceId, horseId])
        res.status(201).json({ message: '出走馬情報を更新しました。'})
    } catch (e: unknown) {
        console.error(e)
        res.status(500).json({ message: '出走馬情報の更新に失敗しました。'})
    }
})

app.post("/api/send-race-entry-mail", async(req: Request, res: Response) => {
    try {
        const {subject, html } = req.body;
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.GMAIL_USER,
                pass: process.env.GMAIL_PASS,
            },
        });
        await transporter.sendMail({
            from: process.env.GMAIL_USER,
            to:   process.env.MAIL_TO,
            subject,
            html,
        });
        res.json({ message: "メールを送信しました。"});        
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: "API:メール送信に失敗しました。"})
    }
})

/**
 * 成績照会
 * GET /api/balance
 */
app.get("/api/balance", async (req: Request, res: Response) => {
    try {
        const year = Number(req.query.year);
        const groupBy = String(req.query.groupBy ?? "month");

        if (!year) {
            res.status(400).json({ message: "yearは必須です。"});
            return;
        }
        let groupSelect = "";
        let groupBySql = "";
        let orderBySql = "";

        if (groupBy === "month") {
            groupSelect = `
              EXTRACT(MONTH FROM r.race_date)::int AS sort_no,
              EXTRACT(MONTH FROM r.race_date)::int || '月' AS label`;
            groupBySql = `
              EXTRACT(MONTH FROM r.race_date)`;
            orderBySql = "sort_no";
        } else if (groupBy === "course") {
            groupSelect = `
              r.race_cource_id AS sort_no,
              r.race_cource_id::text AS label`;
            groupBySql = `
              r.race_cource_id`;
            orderBySql = "sort_no";
        } else {
            groupSelect = `
              TO_CHAR(r.race_date, 'YYYY/MM/DD') AS label,
              r.race_date AS sort_no`;
            groupBySql = `r.race_date`;
            orderBySql = "sort_no";
        }

        const sql =`
            SELECT
                ${groupSelect},
                COALESCE(SUM(r.purchase_amount), 0)::int AS "purchaseAmount",
                COALESCE(SUM(r.refund_amount), 0)::int AS "refundAmount",
                (
                    COALESCE(SUM(r.refund_amount), 0) - 
                    COALESCE(SUM(r.purchase_amount), 0)
                )::int AS "profitAmount",
                CASE WHEN COALESCE(SUM(r.purchase_amount), 0) = 0 THEN 0
                     ELSE ROUND(COALESCE(SUM(r.refund_amount), 0)::numeric / SUM(r.purchase_amount) * 100)
                END::int AS "recoveryRate",
                COUNT(*) FILTER (
                    WHERE COALESCE(r.purchase_amount, 0) > 0
                )::int AS "raceCount",
                COUNT(*) FILTER (
                    WHERE COALESCE(r.refund_amount, 0) > 0
                )::int AS "hitRaceCount",
                CASE WHEN 
                    COUNT(*) FILTER (
                        WHERE COALESCE(r.purchase_amount, 0) > 0
                    ) = 0
                    THEN 0
                    ELSE ROUND(
                        COUNT(*) FILTER (
                            WHERE COALESCE(r.refund_amount, 0) > 0
                        )::numeric /
                        COUNT(*) FILTER (
                            WHERE COALESCE(r.purchase_amount, 0) > 0
                        ) * 100
                    )
                END::int AS "hitRate"
            FROM
                t_race r
            WHERE
                EXTRACT(YEAR FROM r.race_date) = $1
            GROUP BY
                ${groupBySql}
            ORDER BY
                ${orderBySql}
        `;
        const result = await pool.query(sql, [year]);
        res.json(result.rows);
        console.log(sql);
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: "収支情報の取得に失敗しました。"});
    }
})

/**
 * 競走馬情報一括取得API
 * POST /api/horses/bulk-search
 */
app.post("/api/horses/bulk-search", async (
    req: Request,
    res: Response
) => {
    try {
        const { horseNames } = req.body;

        if (
            !Array.isArray(horseNames) ||
            !horseNames.every(
                (name) => typeof name === "string"
            )
        ) {
            return res.status(400).json({
                message: "馬名の指定が不正です。"
            });
        }

        const names = Array.from(new Set(
            horseNames.map((name: string) => name.trim()).filter((name: string) => name !== "")));

        if (names.length === 0) {
            return res.json([]);
        }

        const sql = `
            SELECT
                h.id AS "horseId",
                h.name AS "horseName",
                h.memo AS "horseMemo"
            FROM
                horse h
            WHERE
                h.name = ANY($1::text[])
            AND
                COALESCE(h.del_flg, 0) = 0
            ORDER BY
                h.name ASC
        `;

        const result = await pool.query(sql, [names]);

        console.log("sql", sql);
        console.log("parameter", [names]);

        res.json(result.rows);

    } catch (e: unknown) {
        console.error(e);

        res.status(500).json({
            message: "競走馬情報の一括取得に失敗しました。"
        });
    }
})

/** 出走予定馬一括登録API */
app.post('/api/race-entries/bulk-register', async (req: Request, res: Response) => {
    const { raceId, horseIds } = req.body ?? {};
    if (!Number.isSafeInteger(raceId) || raceId <= 0 ||
        !Array.isArray(horseIds) || horseIds.length === 0 ||
        !horseIds.every((id: number) => Number.isSafeInteger(id) && id > 0)) {
        return res.status(400).json({ message: '登録対象が不正です。' });
    }
    const ids = Array.from(new Set<number>(horseIds));
    try {
        // 1つのSQL文で検証・登録を行うため、途中失敗時は全件取り消される。
        const result = await pool.query(`
            WITH target_race AS (
                SELECT race_id FROM t_race
                WHERE race_id = $1
                  AND race_date >= (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Tokyo')::date
            ), valid_horses AS (
                SELECT id FROM horse
                WHERE id = ANY($2::int[]) AND COALESCE(del_flg, 0) = 0
            ), inserted AS (
                INSERT INTO t_race_entry (race_id, horse_id)
                SELECT r.race_id, h.id FROM target_race r CROSS JOIN valid_horses h
                WHERE (SELECT COUNT(*) FROM valid_horses) = cardinality($2::int[])
                ON CONFLICT (race_id, horse_id) DO NOTHING
                RETURNING horse_id
            )
            SELECT EXISTS(SELECT 1 FROM target_race) AS "validRace",
                   (SELECT COUNT(*)::int FROM valid_horses) AS "validCount",
                   (SELECT COUNT(*)::int FROM inserted) AS "insertedCount"
        `, [raceId, ids]);
        const row = result.rows[0];
        if (!row.validRace || row.validCount !== ids.length) {
            return res.status(400).json({ message: '開催予定レースまたは競走馬が無効です。' });
        }
        return res.json({ insertedCount: row.insertedCount, skippedCount: ids.length - row.insertedCount });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ message: '一括登録に失敗しました。' });
    }
})

const PORT = 3000
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`)
})