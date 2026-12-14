import { PlayerHomeApiHooks } from "./api";
import { useAtomValue } from "jotai";
import { userAtom } from "@/utils/store";
import { Divider } from "antd";
import Lucide from "@/components/Base/Lucide";
import moment from "moment";
import { calculateAverage } from "@/utils/helper";
import { faker } from "@faker-js/faker";
import { PlayerMatch } from "./components/PlayerMatch";
import { OverallRating } from "./components/OverallRating";
import { PlayerPointComponent } from "./components/PlayerPointComponent";
import { PlayerMatchPlayedComponent } from "./components/PlayerMatchPlayedComponent";
import { PlayerStandingsComponent } from "./components/PlayerStandingsComponent";
import { PlayerPartnersComponent } from "./components/PlayerPartnersComponent";
import { PlayerNewsComponent } from "./components/PlayerNewsComponent";
import { PartnersComponent } from "@/pages/Public/LandingPage/components/PartnersComponent";
import { defaultAvatar } from "@/utils/faker";
import { PlayerMatchApiHooks } from "../Matches/api";
import { matchStatusEnum } from "@/pages/Admin/MatchDetail/api/schema";
import { PublicBlogApiHooks } from "@/pages/Public/Blog/api";
import { Link, useNavigate } from "react-router-dom";
import { paths } from "@/router/paths";
import { ModalCompleteProfile } from "../Components/ModalCompleteProfile";
import Button from "@/components/Base/Button";
import { useEffect, useState } from "react";
import { ProfileForm } from "../Components/ProfileForm";
import Modal from "antd/es/modal/Modal";
import { createAxiosInstance } from "@/utils/axios";

type UpcomingAwardSeason = { uuid: string; title: string; cover_image: string; voting_start_at: string; voting_end_at: string; award_date: string };
const api = createAxiosInstance();

export const PlayerHome = () => {
  const navigate = useNavigate();
  const userData = useAtomValue(userAtom);
  const [modal, setModal] = useState({
    edit: false,
  });
  const [awardSeasons, setAwardSeasons] = useState<UpcomingAwardSeason[]>([]);
  useEffect(() => {
    api.get("/public/award-seasons/upcoming").then(response => setAwardSeasons(response.data?.data || [])).catch(() => setAwardSeasons([]));
  }, []);

  const { data } = PlayerHomeApiHooks.useGetPlayersDetail({
    params: {
      uuid: userData?.uuid as string
    }
  });
  const { data: recentMatches } = PlayerMatchApiHooks.useGetPlayerMatches({
    queries: {
      status: matchStatusEnum.Values.ENDED,
    }
  });
  const { data: upcomingMatches } = PlayerMatchApiHooks.useGetPlayerMatches({
    queries: {
      status: matchStatusEnum.Values.UPCOMING,
    }
  });
  const { data: featuredNews } = PublicBlogApiHooks.useGetBlogFeatured({
    queries: {
      limit: 6,
    }
  });


  const { data: assignedRefereesData } = PlayerMatchApiHooks.useGetPlayerRefereeMatches({
    queries: {
      player_uuid: userData?.uuid as string, // This endpoint expects player_uuid, but we want all referees for this match
      match_uuid: ""
    }
  });

  const getAge = (birthdate: string) => {
    const birth = moment(birthdate);
    const now = moment();
    const years = now.diff(birth, 'year');
    const months = now.diff(birth.add(years, 'years'), 'months');
    return { years, months };
  }
  return (
    <div className="w-full py-5 grid grid-cols-12 gap-4">
      <div className="col-span-12 rounded-2xl grid grid-cols-12 gap-4 sm:p-4 p-1">
        <div className="sm:col-span-8 col-span-12 flex flex-row items-center">
          <div className="rounded-full mr-4 w-20 h-20 aspect-square p-1 border overflow-hidden flex items-center justify-center">
            <img src={data?.data.media_url || data?.data.avatar_url || defaultAvatar[data?.data?.gender as "m" | "f"]} className="rounded-full aspect-square !object-cover" />
          </div>
          <div className="flex flex-col justify-center hover:animate-pulse">
            <div className="font-bold text-2xl text-primary">Welcome, {data?.data?.name}!</div>
          </div>
        </div>
        <div className="sm:col-span-4 col-span-12 flex flex-col justify-center sm:items-end items-center">


          <div className="flex flex-row my-1 sm:my-2">
            <div className="w-6">
              <Lucide icon="Mail" />
            </div>
            <div className="w-max">{data?.data?.email}</div>
          </div>
          {
            data?.data?.socialMediaIg && <div className="flex flex-row my-1 sm:my-2">
              <div className="w-6">
                <Lucide icon="Instagram" />
              </div>
              <div className="w-max">{data?.data?.socialMediaIg ? "@" + data?.data?.socialMediaIg : "-"}</div>
            </div>}
        </div>
      </div>
      {(!data?.data?.media_url || !data?.data?.phone || !data?.data?.dateOfBirth || !data?.data?.socialMediaIg) && <div className="col-span-12 bg-emerald-800 rounded-lg p-4 text-white flex justify-between items-center gap-1">
        <div className="flex flex-row items-center gap-1">
          <Lucide icon="Info" className="w-8 mr-1" />
          <span>Please complete your profile before accessing this page</span>
        </div>
        <Button
          variant="outline-primary"
          className="btn btn-primary btn-sm rounded-lg text-white !border-white"
          size="sm"
          onClick={() => {
            setModal({ ...modal, edit: true })
          }}
        >
          Complete Profile
        </Button>
      </div>}
      <div className="col-span-12 sm:col-span-4 lg:col-span-3 xl:col-span-3 2xl:col-span-2 grid grid-cols-12 h-fit max-w-full gap-y-4">

        {(userData?.isReferee || !!assignedRefereesData?.data?.length) ? (
          <Link to={paths.player.referee.index.template} className="flex flex-col items-center justify-center my-1 sm:my-2 bg-[#EBCE56] hover:bg-[#D8B938] transition-all ease-in-out cursor-pointer rounded-xl p-4 col-span-12 min-h-32  border border-emerald-800">
            <div className="w-12 h-10 mb-2">
              <Lucide icon="ShieldCheck" className="text-emerald-800 animate-ping w-full h-full" />
            </div>
            <div className="w-max text-2xl font-bold text-emerald-800">Referee Access</div>
          </Link>
        ) : (
          <OverallRating
            className="col-span-12"
            overallRating={Intl.NumberFormat("id-ID").format(data?.data?.skills ? Math.ceil(calculateAverage(data?.data?.skills || {})) : 0)}
          />
        )}
        <PlayerPointComponent
          className="col-span-12"
          point={Intl.NumberFormat("id-ID").format(data?.data?.point || 0)}
          expired={moment().endOf('year').toDate()}
        />
      </div>
      {awardSeasons.length > 0 && <div className="col-span-12 sm:col-span-4 lg:col-span-3 xl:col-span-3 2xl:col-span-2 space-y-3">
        {awardSeasons.map(season => <Link key={season.uuid} to={paths.player.awarding({ seasonUuid: season.uuid }).$} className="block h-full overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md">
          <img src={season.cover_image} alt={season.title} className="h-28 w-full object-cover" />
          <div className="p-4"><div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-amber-700"><Lucide icon="Trophy" className="h-4 w-4" /> Awarding season</div><h2 className="mt-2 text-lg font-bold text-slate-900">{season.title}</h2><p className="mt-2 text-sm text-slate-600">Awards date: {moment(season.award_date).format("D MMM YYYY")}</p><p className="mt-1 text-xs text-slate-500">Voting {moment(season.voting_start_at).format("D MMM")} – {moment(season.voting_end_at).format("D MMM YYYY")}</p><div className="mt-3 flex items-center gap-2 text-sm font-semibold text-emerald-800">Vote Now! <Lucide icon="ArrowRight" className="h-4 w-4" /></div></div>
        </Link>)}
      </div>}
      <div className={`col-span-12 sm:col-span-4 lg:col-span-3 xl:col-span-3 2xl:col-span-2 ${awardSeasons.length > 0 ? "lg:hidden" : ""}`}>
        <PlayerMatchPlayedComponent
          title="Match Played"
          className="w-full h-full"
          options={[
            {
              label: "Matches Win",
              value: recentMatches?.data?.filter((match) => {
                const playerTeamUuid = match?.home_team?.players.find((player) => player.player?.uuid === userData?.uuid) ? match.home_team.uuid : match?.away_team?.uuid;
                return match?.winner_team_uuid === playerTeamUuid;
              }).length || 0,
              color: "primary"
            },
            {
              label: "Matches Lost",
              value: recentMatches?.data?.filter((match) => {
                const playerTeamUuid = match?.home_team?.players.find((player) => player.player?.uuid === userData?.uuid) ? match.home_team.uuid : match?.away_team?.uuid;
                return match?.winner_team_uuid !== playerTeamUuid;
              }).length || 0,
              color: "pending"
            }
          ]}
        />
      </div>

      <div className="col-span-12 xs:hidden sm:hidden box rounded-2xl md:hidden lg:flex xl:flex 2xl:hidden md:col-span-3 xl:col-span-3 2xl:col-span-2">
        <PlayerPartnersComponent
          className="w-full h-full"
          players={[]}
        />
      </div>

      <div className="col-span-12 sm:col-span-4 lg:col-span-3 xl:col-span-3 2xl:col-span-2">
        <PlayerStandingsComponent
          className="w-full h-72"
          title={`${new Date().getFullYear()} ${data?.data?.league?.name} Standings`}
          league={data?.data?.league}
          player={userData?.uuid as string}
        />
      </div>
      <div className="col-span-12 lg:col-span-12 xl:col-span-12 2xl:col-span-6 grid grid-cols-12 gap-4 box h-72">
        <div className="col-span-12 font-medium text-primary uppercase text-base px-4 pt-4">
          <div className="w-full flex justify-between items-center">
            <span>Upcoming <span className="font-bold">Matches</span></span>
          </div>
          <Divider className="mt-2 my-0" />
        </div>
        <div className="col-span-12 overflow-x-scroll block whitespace-nowrap pt-0 pb-4">
          {upcomingMatches?.data?.map((match, idx) => (
            <PlayerMatch key={idx} className="ml-4" match={match} playerUuid={userData?.uuid as string} />
          ))}
          {upcomingMatches?.data?.length === 0 && <div className="col-span-12 flex flex-col items-center justify-center">
            <Lucide icon="RefreshCw" className="w-4 h-4 mr-2" /> No Upcoming Matches
          </div>}
        </div>
      </div>
      <div className="col-span-12 sm:col-span-12 lg:col-span-12 xl:col-span-8 2xl:col-span-6 grid grid-cols-12 gap-4 box h-fit p-4">
        <div className="col-span-12 font-medium text-primary uppercase text-base">
          <div className="w-full flex justify-between items-center">
            <span>Recent <span className="font-bold">Match</span></span>
          </div>
          <Divider className="mt-2 my-0" />
        </div>
        <div className="col-span-12 overflow-x-scroll block whitespace-nowrap pt-0 pb-4">
          {recentMatches?.data?.map((match, idx) => (
            <PlayerMatch key={idx} className="ml-4" match={match} playerUuid={userData?.uuid as string} />
          ))}
          {recentMatches?.data?.length === 0 && <div className="col-span-12 flex flex-col items-center justify-center h-44">
            <Lucide icon="RefreshCw" className="w-4 h-4 mr-2" /> No Recent Matches
          </div>}
        </div>
      </div>
      <div className="col-span-12 sm:col-span-12 lg:col-span-12 xl:col-span-4 2xl:col-span-6 grid grid-cols-12 gap-4 box h-fit p-4">
        <div className="col-span-12 font-medium text-primary uppercase text-base">
          <div className="w-full flex justify-between items-center">
            <span>Latest <span className="font-bold">Update</span></span>
          </div>
          <Divider className="mt-2 my-0" />
        </div>
        <div className="col-span-12 overflow-x-scroll grid grid-cols-2 gap-4">
          {featuredNews?.data?.map((news, index) => (
            <PlayerNewsComponent
              key={index}
              className="w-full col-span-2 2xl:col-span-1 lg:col-span-1 xl:col-span-2 sm:col-span-1 xs:col-span-2"
              news={{
                title: news.title,
                image_cover: news.image_cover,
                created_at: new Date(news.createdAt || "").getTime(),
                uuid: news.uuid
              }}
            />
          ))}
        </div>
      </div>

      <Modal
        classNames={{ body: "rounded-xl bg-gray-50 border" }}
        title={
          <div className="flex flex-row items-center w-full !text-gray-800 border-b pb-3">
            {/* <IconLogoAlt className="w-16 h-10 mr-3" /> */}
            <div className="flex flex-col items-start justify-center">
              <div className=" text-lg">Edit Profile</div>
              <p className="text-xs font-normal text-gray-500">Edit your profile information here</p>
            </div>
          </div>
        }
        open={modal.edit}
        closeIcon={false}
        width={"80%"}
        height={"100%"}
        onCancel={() => setModal({ ...modal, edit: false })}
        footer={null}
      >
        <ProfileForm open={modal.edit} onClose={() => setModal({ ...modal, edit: false })} />
      </Modal>
      {/* <div className="col-span-12 p-4"> */}
      <PartnersComponent className='col-span-12 grid grid-cols-12 gap-6 w-full my-6' />
      {/* </div> */}
      <ModalCompleteProfile />

    </div>
  );
}

