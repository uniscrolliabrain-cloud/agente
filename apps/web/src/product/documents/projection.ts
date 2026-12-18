import type {DocumentItem} from "./model";
import type {DocumentRow} from "../../workspaces/documents-explorer/live-document-model";
export function projectDocument(row:DocumentRow):DocumentItem{
 return {ref:{source:"registered-files",kind:"document",id:row.id,...(row.contentSha256?{revision:row.contentSha256}:{})},name:row.name,mimeType:row.mimeType,size:row.size,createdAt:row.createdAt,pageCount:row.pageCount};
}
