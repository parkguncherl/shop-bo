import * as z from 'zod';
import type { CodeRequestUpdate } from '@/generated';

/** 코드 수정 요청 검증 스키마 */
export const codeModSchema = (): z.ZodType<CodeRequestUpdate, CodeRequestUpdate> =>
  z.object({
    id: z.number({ error: '아이디는 필수 key 입니다. ' }),
    codeUpper: z.string({ error: '상위코드명을 입력하세요.' }).min(1, '상위코드명을 입력하세요.').max(25, '25자 이내로 입력하세요.'),
    codeCd: z.string({ error: '코드를 입력하세요.' }).min(1, '코드를 입력하세요.').max(20, '20자 이내로 입력하세요.'),
    codeNm: z.string({ error: '이름을 입력하세요.' }).min(1, '이름을 입력하세요.').max(300, '300자 이내로 입력하세요.'),
    codeDesc: z.string().max(300, '300자 이내로 입력하세요.').optional(),
    codeEtc1: z.string().max(300, '300자 이내로 입력하세요.').optional(),
    codeEtc2: z.string().max(300, '300자 이내로 입력하세요.').optional(),
    // 콤마가 섞인 문자열 입력을 숫자로 환산한다. 빈 값은 미입력으로 본다.
    codeOrder: z.preprocess(
      (v) => (v === '' || v === null || v === undefined ? undefined : typeof v === 'string' ? Number(v.replace(/,/g, '')) : v),
      z.number({ error: '순서를 입력하세요.' }).optional(),
    ),
    delYn: z.string({ error: '필수값(사용여부)' }).min(1, '필수값(사용여부)'),
    codeEngNm: z.string().nullable().optional(),
    codeEtcInfo: z.string().nullable().optional(),
    codeEtcEngInfo: z.string().nullable().optional(),
  }) as unknown as z.ZodType<CodeRequestUpdate, CodeRequestUpdate>;
