import "server-only";
import { caseSeeds } from "@/data/cases/v2";
import { BlobCaseStore, privateBlobDocuments } from "@/lib/store/blob";
import { StaticCaseStore } from "@/lib/store/static";

const documents = privateBlobDocuments();
export const caseStore = documents ? new BlobCaseStore(documents) : new StaticCaseStore(caseSeeds);
