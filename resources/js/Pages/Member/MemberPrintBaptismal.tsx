import { Member } from "@/types";
import CertificatePrint, { SavedCertificate } from "./CertificatePrint";
import { Head } from "@inertiajs/react";

type Props = {
    member?: Member;
    savedCertificate?: SavedCertificate;
};

export default function MemberPrintBaptismal({ member, savedCertificate }: Props) {

    return (
        <>
            <CertificatePrint member={member} type="baptismal" savedCertificate={savedCertificate} />
            <Head title="Baptismal Print" />;
        </>
    );
}
