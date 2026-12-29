import _ from "lodash";
import { FragmentResult, Fragments, getFragments } from "../../../domain/entities/Fragment2";
import { SubtrackDefinition } from "../../../domain/entities/TrackDefinition";
import { subtracks } from "./definitions";

// MolProbity outliers from the wwPDB validation report, served by PDBe:
// https://www.ebi.ac.uk/pdbe/api/validation/protein-ramachandran-sidechain-outliers/entry/6zow
export type MolprobityResponse = Record<string, MolprobityOutliers | undefined>;

interface MolprobityOutliers {
    ramachandran_outliers?: OutlierResidue[];
    sidechain_outliers?: OutlierResidue[];
}

interface OutlierResidue {
    chain_id: string;
    struct_asym_id: string;
    model_id: number;
    residue_number: number;
    author_residue_number: number;
    author_insertion_code: string;
}

// PDB residue -> UniProt position (SIFTS):
// https://www.ebi.ac.uk/pdbe/api/mappings/uniprot_segments/6zow
export type UniprotSegmentsResponse = Record<
    string,
    { UniProt?: Record<string, { mappings: UniprotSegment[] } | undefined> } | undefined
>;

interface UniprotSegment {
    struct_asym_id: string;
    unp_start: number;
    start: { residue_number: number };
    end: { residue_number: number };
}

interface Options {
    pdbId: string;
    proteinId: string;
    structAsymId: string;
}

export function getMolprobityFragments(
    response: MolprobityResponse,
    segmentsResponse: UniprotSegmentsResponse | undefined,
    options: Options
): Fragments {
    const { proteinId, structAsymId } = options;
    const pdbId = options.pdbId.toLowerCase();
    const outliers = response[pdbId];
    const segments = (segmentsResponse?.[pdbId]?.UniProt?.[proteinId]?.mappings || []).filter(
        segment => segment.struct_asym_id === structAsymId
    );

    const toUniprot = (residueNumber: number): number | undefined => {
        const segment = segments.find(
            s => s.start.residue_number <= residueNumber && residueNumber <= s.end.residue_number
        );
        return segment && segment.unp_start + (residueNumber - segment.start.residue_number);
    };

    const getFor = (subtrack: SubtrackDefinition, residues: OutlierResidue[] = []): Fragments => {
        const chainResidues = _(residues)
            .filter(r => r.struct_asym_id === structAsymId && r.model_id === 1)
            .uniqBy(r => r.residue_number)
            .value();

        return getFragments(
            chainResidues,
            (residue): FragmentResult => {
                const position = toUniprot(residue.residue_number);
                if (position === undefined) return;
                const { chain_id, author_residue_number, author_insertion_code } = residue;

                return {
                    subtrack,
                    start: position,
                    end: position,
                    description: `Structure residue: ${chain_id} ${author_residue_number}${author_insertion_code}`,
                };
            }
        );
    };

    return _.concat(
        getFor(subtracks.rotamerOutlier, outliers?.sidechain_outliers),
        getFor(subtracks.phiPsiOutliers, outliers?.ramachandran_outliers)
    );
}
