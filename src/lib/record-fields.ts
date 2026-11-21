export type RecordField = {
  key: string;
  type: "text" | "date" | "number";
  maxLength?: number;
  step?: string;
};

const text = (key: string, maxLength: number): RecordField => ({ key, type: "text", maxLength });
const date = (key: string): RecordField => ({ key, type: "date" });
const number = (key: string, step = "1"): RecordField => ({ key, type: "number", step });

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

export function recordFieldNames(fields: RecordField[]) {
  return fields.map(({ key }) => key).join(",");
}
