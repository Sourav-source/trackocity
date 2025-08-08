import { useDispatch, useSelector } from 'react-redux';
// import './AdBreakdownModal.css';
import backgroundImg from '../../assets/backgroundImages/background.png'
import { windowSidebarIcon } from '../../assets/'
import { closeAdBreakDown } from '../../redux/reducers/adbreakdownSlice';
import { FaRegFolder } from 'react-icons/fa';
import AdBreakdownSidebar from './AdBreakdownSidebar';
import { fetchAdBreakdown } from '../../services/api/tableDataApis';
import AdCampaignGraph from './AdCampaignGraph';
import { useQuery } from '@tanstack/react-query';


export default function AdBreakdownModal() {
    const dispatch = useDispatch()
    const { showAdBreakdown: isOpen, click_name, data_level } = useSelector((state) => state.adBreakdown)
    const { date } = useSelector((state) => state.date);
    const { attribute } = useSelector((state) => state.attribute);
    const { clickHandling, windowAttribution } = useSelector((state) => state.table);
    const { trafficSource } = useSelector((state) => state.trafficSource);

    const params = {
        startdate: date[0],
        enddate: date[1],
        attribute: attribute,
        click_type: clickHandling,
        window: (windowAttribution === "null" || !windowAttribution) ? 999 : windowAttribution,
        campaign: isOpen,
        channel: trafficSource?.toLowerCase()
    }

    const enabled = typeof isOpen === 'string';          // only run when a campaign id exists

    const { data, isLoading, error } = useQuery({
        queryKey: ['adBreakdown', params],
        queryFn: () => fetchAdBreakdown(params),
        enabled,
        refetchOnMount: false,
        refetchOnWindowFocus: false,
    });

    // const adSetNames = data ? getUniqueAdsets(data) : null;


    if (typeof (isOpen) !== 'string') return null;
    if (error || data?.length === 0) {
        return <div className="AdBreakdownModal modal-overlay" >
            <div className="AdBreakdownModal modal">
                <button className="close-button-1" style={{
                    position: "absolute",
                    right: "150px",
                    top: "20px"
                }} onClick={() => dispatch(closeAdBreakDown())}>&times;</button>
                <div style={styles.err_container}>
                    {data?.length === 0 ?
                        <p>No data to show right now.</p> :
                        <>
                            <h4>Sorry for the inconvenience , Currently We are Unable to get your data for this campaign </h4>
                            <p>Try after sometime or Contact our support team if the issue continues.You can reach us at <a href="mailto:contact@trackocity.io">contact@trackocity.io</a> .</p>
                        </>}
                </div>
            </div>
        </div>
    }



    return (
        <div className="AdBreakdownModal modal-overlay" >
            <div className="AdBreakdownModal modal">
                <div style={styles.container}>

                    {/* sidebar */}
                    <AdBreakdownSidebar isLoading={isLoading} campaign={isOpen} data={data} />

                    {/* main content  */}
                    <div className='hide-scrollbar' style={styles.mainContent}>

                        {/* Header */}
                        <div style={styles.header}>
                            <div style={{ background: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '5px', borderRadius: '5px' }}>
                                <img style={{ height: '25px' }} src={windowSidebarIcon} alt='icon' />
                            </div>
                            <div style={styles.breadcrumb}>
                                <FaRegFolder style={styles.breadcrumbIcon} />
                                <span>
                                    {data_level?.charAt(0).toUpperCase() + data_level?.slice(1)} - &nbsp;
                                    {click_name || "Ad Campaign"}
                                </span>
                            </div>
                            <button className="close-button-1" onClick={() => dispatch(closeAdBreakDown())}>&times;</button>

                        </div>

                        {/* charts components */}
                        <div className='hide-scrollbar' style={{ overflowY: 'scroll' }}>
                            <AdCampaignGraph isLoading={isLoading} data={data} metric1={'Clicks'} metric2={'Impression'} />
                            <AdCampaignGraph isLoading={isLoading} data={data} metric1={'Spend'} metric2={'Sales'} />
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}



const styles = {
    err_container: {
        display: 'flex',
        background: `url(${backgroundImg})`,
        color: '#ffffff',
        fontFamily: 'Montserrat, sans-serif',
        width: 'calc(100% - 95px)',
        height: '100%',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
    },

    container: {
        display: 'flex',
        background: `url(${backgroundImg})`,
        color: '#ffffff',
        fontFamily: 'Montserrat, sans-serif',
        width: 'calc(100% - 95px)',
        height: '100%',
        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
    },

    mainContent: {
        display: 'flex',
        flexDirection: 'column',
        width: "calc(100% - 478px)",
        padding: '0 30px'
    },
    header: {
        padding: '20px 25px 10px 25px',
        display: 'flex',
        alignItems: 'center',
        gap: '15px'
    },
    breadcrumb: {
        display: 'flex',
        alignItems: 'center',
        backgroundColor: '#FCFC2226',
        padding: '8px 12px',
        borderRadius: '4px',
        color: '#FCFC22',
        width: '60%',
        fontSize: '14px',
        fontWeight: "bold",
        maxWidth: '600px'
    },
    breadcrumbIcon: {
        color: '#ffcc00',
        marginRight: '8px',
        fontSize: '20px',
        minWidth: '20px'
    },


};

