import React, {useContext} from 'react'
import {Navigate, Route, Routes} from 'react-router-dom'
import { Footer } from '../../Includes/Footer'
import { Activities } from '../Activities/Activities'
import { EditActivitie } from '../Activities/EditActivitie'
import { NewActivite } from '../Activities/NewActivite'
import { EditClub } from '../Club/EditClub'
import { DashboardByClub } from '../Dashboard/DashboardByClub'
import { AddEvidences } from '../Activities/Evidences/AddEvidences'
import { EditEvidences } from '../Activities/Evidences/EditEvidences'
import { Evidences } from '../Activities/Evidences/Evidences'
import { Members } from '../Members/Members'
import { AddMember } from '../Members/AddMember'
import { EditMember } from '../Members/EditMember'
import {HeaderUser} from "../../Includes/HeaderUser";
import {AuthContext} from "../../Auth";
import {ViewEvidences} from "../Activities/Evidences/ViewEvidences";
import {EvaluatePerformance} from "../Activities/EvaluatePerformance/EvaluatePerformance";
import {Events} from "../Activities/Events/Events";
import {Reports} from "../Reports/Reports";
import {UpdateUser} from "../../ClubsAdmin/Accounts/UpdateUser";
import { ViewEvidenceByActivity } from '../Activities/Evidences/ViewEvidenceByActivity'

export const RoutesClubGroup = () => {

    const { user } = useContext(AuthContext); // Get the context

    // La protección de sesión la hace PrivateRoutes. El efecto anterior accedía a
    // user.id_club justo cuando user era null y rompía la app al cerrar sesión.
    const dashboardPath = `/club/dashboard/${user?.id_club}/${encodeURIComponent(user?.club ?? '')}`;

    return (
        <div className='d-flex w-100 flex-column' >
            <HeaderUser />
            <main className='ap-main' style={{minHeight: 'calc(100vh - 57px - 62px)'}} >
                <Routes>

                    <Route path='dashboard/:id/:club_name' element={<DashboardByClub />} />
                    
                    <Route path='updateClub/:club_id' element={<EditClub />} />

                    <Route path='updateUser/:user_id' element={<UpdateUser />} />
                    
                    <Route path='activities/:club_id/:club_name' element={<Activities />} />
                    <Route path='activities/add/:club_id' element={<NewActivite />} />
                    <Route path='activities/edit/:club_id/:id_activitie' element={<EditActivitie/>} />

                    <Route path='evidences/:club_id/' element={<ViewEvidences />} />
                    <Route path='activities/evidences/:club_id/:name_club/:id_activitie/:nameActivitie' element={<Evidences />} />
                    <Route path='activities/evidences/add/:club_id/:id_activitie' element={<AddEvidences />} />
                    <Route path='activities/evidences/edit/:club_id/:id_evidence' element={<EditEvidences />} />
                    <Route path={'activities/view_evidencie_by_activity/:activity_id/:activity_name'} element={<ViewEvidenceByActivity />} />

                    <Route path='activities/evaluateMember/:club_id/:idActivity/:nameActivity' element={<EvaluatePerformance /> } />
                    
                    <Route path='members/:club_id' element={<Members />} />
                    <Route path='members/add/:club_id' element={<AddMember />} />
                    <Route path='members/edit/:club_id/:id_member' element={<EditMember />} />
                    
                    <Route path='events_public' element={<Events />} />

                    <Route path={'reports_by_club/:club_id'} element={<Reports />} />
                    
                    <Route path='/*' element={<Navigate to={dashboardPath} replace />} />
                    
                </Routes>
            </main>
            <Footer />
        </div>
    )
}
