
import { FaSearch, FaRegFolder } from 'react-icons/fa';
import Adset from './AdSetOnSidebar';
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { useState } from 'react';



function getUniqueAdsets(data, searchValue) {
    if (!data || !Array.isArray(data)) return
    const seen = new Set();
    const uniqueAdsets = [];

    for (const item of data) {
        const { adsetid, adset_name, ad_name } = item;

        if (adsetid === "0" || seen.has(adsetid)) continue;

        if (
            !searchValue ||
            adset_name?.toLowerCase().includes(searchValue.toLowerCase()) ||
            ad_name?.toLowerCase().includes(searchValue.toLowerCase())
        ) {
            seen.add(adsetid);
            uniqueAdsets.push({ adsetid, adset_name });
        }
    }

    return uniqueAdsets;
}


const AdBreakdownSidebar = ({ isLoading, data }) => {

    const [searchValue, setSearchValue] = useState("")

    const adSetNames = data ? getUniqueAdsets(data, searchValue) : null;

    const campaign_name = data?.[0]?.campaign_name

    return (
        <div style={styles.sidebar}>
            {/* Search input */}
            <div style={styles.searchContainer}>
                <FaSearch style={styles.searchIcon} />
                <input
                    type="text"
                    placeholder="Search"
                    style={styles.searchInput}
                    onChange={(e) => setSearchValue(e.target.value.trim())}
                />
            </div>


            <div className='custom-scrollbar-adbreakdown' style={styles.sidebarContent}>
                <div style={styles.campaignItemContainer}>
                    <div style={{ ...styles.campaignItem, padding: isLoading ? "27px  15px" : "22.5px  15px" }}>
                        <FaRegFolder style={styles.folderIcon} />
                        <span>{isLoading ? <>&nbsp; Loading.... </> : campaign_name ? campaign_name : "Ad Campaign"}</span>
                    </div>
                </div>

                {adSetNames && adSetNames?.map((adSet, i) => <Adset data={data} key={i} adSet={adSet} />)}
                {isLoading && (
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: "0.5rem",
                        }}
                    >
                        {Array.from({ length: 10 }).map((_, i) => (
                            <Skeleton baseColor="#202020" highlightColor="#444" key={i} width={300} height={30} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
export default AdBreakdownSidebar


const styles = {
    sidebar: {
        width: '400px',
        backgroundColor: '#1B1C1E',
        display: 'flex',
        flexDirection: 'column'
    },
    searchContainer: {
        position: 'relative',
        padding: '16px',
        backgroundColor: '#1B1C1E',
    },
    searchIcon: {
        position: 'absolute',
        left: '25px',
        top: '50%',
        transform: 'translateY(-50%)',
        color: '#999',
        fontSize: '14px'
    },
    searchInput: {
        width: '100%',
        padding: '10px 15px 10px 35px',
        border: '1px solid #ffffff',
        borderRadius: '4px',
        color: '#ffffff',
        fontSize: '14px',
        outline: 'none',
        backgroundColor: '#1B1C1E',
    },
    sidebarContent: {
        // flex: 1,
        overflowY: "scroll",


    },
    campaignItemContainer: {
        background: "rgb(27, 28, 30)",
        position: 'sticky',
        top: '0',
        padding: '0',
        border: "none",
        margin: 0
    },
    campaignItem: {
        display: 'flex',
        alignItems: 'center',
        padding: '22.5px  15px',
        backgroundColor: '#D9D9D926',
        marginBottom: '10px',
        cursor: 'pointer',
        fontSize: '14px',
        fontWeight: '600',
        borderLeft: '4px solid #FF7B00'

    },
    folderIcon: {
        color: '#ffcc00',
        marginRight: '10px',
        fontSize: '26px'
    },

}