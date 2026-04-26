import { Member } from "@/types";
import CertificatePrint, { SavedCertificate } from "./CertificatePrint";


type Props = {
    member?: Member;
    savedCertificate?: SavedCertificate;
};

export default function MemberPrintDedication({ member, savedCertificate }: Props) {
    return <CertificatePrint member={member} type="dedication" savedCertificate={savedCertificate} />;
}
