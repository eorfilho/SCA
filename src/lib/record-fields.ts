export type RecordField = {
  key: string;
  type: "text" | "date" | "number" | "boolean";
  maxLength?: number;
  step?: string;
};

const text = (key: string, maxLength: number): RecordField => ({ key, type: "text", maxLength });
const date = (key: string): RecordField => ({ key, type: "date" });
const number = (key: string, step = "1"): RecordField => ({ key, type: "number", step });
const boolean = (key: string): RecordField => ({ key, type: "boolean" });

export const associateFields: RecordField[] = [
  text("cod_fil", 3), text("cha_sind", 5), text("mat_ass", 5), text("ref_ass", 10),
  text("cha_sup", 5), text("nom_ass", 30), text("flh_liv", 5), text("alcu_ass", 25),
  text("end_ass", 40), text("cid_ass", 15), text("uf_ass", 2), text("cep_ass", 12),
  text("bair_ass", 20), text("tipo_ass", 2), text("ctps_ass", 8), text("ser_ctps", 8),
  text("carta_ass", 10), text("reser_ass", 12), text("dtm_ass", 10), text("pis_ass", 11),
  text("tit_ass", 12), text("zona_tit", 3), text("sec_tit", 4), text("cpf_ass", 14),
  text("rg_ass", 10), text("orgao_rg", 5), text("uf_rg", 2), date("nasc_ass"),
  text("pai_ass", 30), text("mae_ass", 30), date("adm_ass"), date("adm_sup"),
  date("apos_ass"), text("ben_ass", 12), date("falec_ass"), date("elim_ass"),
  text("repeli_ass", 30), date("readm_ass"), text("reprea_ass", 30), text("nac_ass", 14),
  text("nat_ass", 14), text("civil_ass", 10), text("inst_ass", 15), text("conj_ass", 25),
  number("filh_ass"), number("depen_ass"), text("motiv_ass", 30), text("fgts_ass", 7),
  text("livr_ass", 2), text("marca_ass", 1), text("ogmo_ass", 7), date("dtcart_ass"),
  text("fon_ass", 15), text("cel_ass", 15), text("obs1_ass", 38), text("obs2_ass", 38),
  text("obs3_ass", 38), text("obs4_ass", 38), text("obs5_ass", 38),
];

export const dependentFields: RecordField[] = [
  text("cod_fil", 2), text("mat_ass", 5), text("seq_dep", 3), text("nom_dep", 30),
  text("codpar_dep", 2), date("nasc_dep"), date("cadas_dep"), date("saida_dep"),
  text("sex_dep", 1),
];

export const debitFields: RecordField[] = [
  text("cod_fil", 2), date("dat_deb"), text("mat_ass", 5), text("doc_deb", 10),
  text("cod_emp", 3), text("tip_deb", 2), text("hist_deb", 30), number("vlr_deb", "0.01"),
  text("flag_deb", 1), text("ref_deb", 10),
];

export const mmoMovementFields: RecordField[] = [
  text("cod_fil", 2), date("dat_mmo"), text("cod_emp", 3), text("cod_nav", 3),
  text("local_mmo", 30), text("mat_ass", 5), text("doc_mmo", 10), text("peri1_mmo", 20),
  text("peri2_mmo", 20), number("vlrbr_mmo", "0.01"), number("vlrlq_mmo", "0.01"),
  number("vlrpr_mmo", "0.01"), text("flag_mmo", 1), text("ref_mmo", 10),
  number("tipo_mmo"), text("ogmo_mmo", 7),
];

export const stevedorePaymentFields: RecordField[] = [
  text("COD_CARGA", 5), date("DATA_CARGA"), text("AGENCIADO", 3), text("FOLHADE", 15),
  text("CONT_MEST", 5), text("OPERACAO", 15), text("TRANSACAO", 15), text("TRANSFER", 15),
  text("EMBARCACAO", 3), text("LOC_ATRAC", 20), text("PORTO", 20), number("CLASSIFIC"),
  text("PERIODO", 5), boolean("AOLARGO"),
];

export const branchFields: RecordField[] = [
  text("cod_fil", 2), text("nom_fil", 30), text("end_fil", 30), text("cid_fil", 15),
  text("uf_fil", 2), text("cep_fil", 20), text("fon_fil", 15), text("cgc_fil", 17),
  text("insc_fil", 15),
];

export const companyFields: RecordField[] = [
  text("cod_emp", 3), text("nom_emp", 30), text("end_emp", 30), text("cid_emp", 15),
  text("uf_emp", 2), text("cep_emp", 20), text("fon_emp", 15), text("cgc_emp", 17),
  text("insc_emp", 15), text("ativ_emp", 30), text("repas_emp", 1),
];

export const vesselFields: RecordField[] = [
  text("cod_nav", 3), text("cod_emp", 3), text("nom_nav", 30), number("qtd_nav"),
  text("nac_nav", 20),
];

export const financialSheetFields: RecordField[] = [
  text("cod_fil", 2), text("anomes_fin", 6), text("mat_ass", 5),
  number("adfer_fin", "0.01"), number("ad13s_fin", "0.01"), number("adfgts_fin", "0.01"),
  number("liqfer_fin", "0.01"), number("liq13s_fin", "0.01"), number("insfer_fin", "0.01"),
  number("ins13s_fin", "0.01"), number("admfer_fin", "0.01"), number("adm13s_fin", "0.01"),
  number("sinfer_fin", "0.01"), number("sin13s_fin", "0.01"), number("fedfer_fin", "0.01"),
  number("fed13s_fin", "0.01"), number("poupan_fin", "0.01"), number("funsoc_fin", "0.01"),
  number("sersoc_fin", "0.01"), number("matpro_fin", "0.01"), date("dtpg13s"),
  date("dtpgfer"), date("dtpgpoup"), number("bruto_fin", "0.01"), number("liqui_fin", "0.01"),
  text("nome", 40), text("ref", 10), number("abat_divid", "0.01"), number("poup_ogmo", "0.01"),
  number("bruto_ogmo", "0.01"), number("geral_fin", "0.01"),
];

export const debitSheetFields: RecordField[] = [
  text("cod_fil", 2), text("anomes_fin", 6), text("mat_ass", 5),
  number("vlr_fin", "0.01"), number("por_conta", "0.01"),
];

export function recordFieldNames(fields: RecordField[]) {
  return fields.map(({ key }) => key).join(",");
}
