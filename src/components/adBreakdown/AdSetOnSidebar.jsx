import { useState } from 'react';
import { FaSearch, FaChevronDown, FaChevronRight, FaRegFolder } from 'react-icons/fa';
import { FiSidebar } from "react-icons/fi";
import { useDispatch, useSelector } from 'react-redux';
import { openAdBreakdown } from '../../redux/reducers/adbreakdownSlice';

function getUniqueAds(data) {
    const seen = {};
    const uniqueAds = [];

    for (const item of data) {
        if (!seen[item.adid]) {
            if (item.adid === "0") continue
            seen[item.adid] = true;
            uniqueAds.push({
                adid: item.adid,
                ad_name: item.ad_name,
            });
        }
    }

    return uniqueAds;
}

const Adset = ({ adSet, data }) => {

    const { click_id, data_level, showAdBreakdown } = useSelector((state) => state.adBreakdown)
    const dispatch = useDispatch()
    const [isAdsetOpened, setIsAdsetOpened] = useState(true)

    const AdSetData = data && getUniqueAds(data?.filter((d) => d.adsetid === adSet?.adsetid))

    const isAdsetClicked = data_level === 'adset' && adSet?.adsetid === click_id

    const handleAdChange = (adid, name) => {

        const adData = {
            click_id: adid, data_level: "ad", showAdBreakdown, name: name
        }
        dispatch(openAdBreakdown(adData))
    }

    const handleAdSetChange = () => {
        const adData = {
            click_id: adSet?.adsetid,
            data_level: "adset",
            showAdBreakdown,
            name: adSet.adset_name
        }
        dispatch(openAdBreakdown(adData))
    }

    return <div style={styles.subSection}>
        <div
            style={{ ...styles.subSectionHeader, color: isAdsetClicked ? "#FF7B00" : '' }}
        >
            <span
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                onClick={() => setIsAdsetOpened(!isAdsetOpened)}
            >
                {isAdsetOpened ? <FaChevronDown size={'16'} /> : <FaChevronRight size={'16'} />}
            </span>
            <span
                onClick={handleAdSetChange}
            >
                {adSet?.adset_name}
            </span>
        </div>
        {isAdsetOpened && (
            <div style={styles.subItems}>
                {AdSetData?.map((adset, i) => (
                    <div onClick={() => handleAdChange(adset.adid, adset.ad_name)} key={i} style={{ ...styles.subItem, color: adset.adid === click_id ? '#FF7B00' : "" }}>
                        <FiSidebar style={styles.fileIcon} />
                        <span>{adset?.ad_name}</span>
                    </div>
                ))}
            </div>
        )}
    </div>
}


export default Adset


const styles = {
    subSection: {
        marginBottom: '5px',
        padding: '0px 10px 0px 25px',
    },
    subSectionHeader: {
        display: 'flex',
        alignItems: 'center',
        padding: '8px 5px',
        cursor: 'pointer',
        fontSize: '14px',
        gap: "5px",
        fontWeight: '500'
    },
    subItems: {
        marginLeft: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.075rem'
    },
    subItem: {
        display: 'flex',
        alignItems: 'center',
        padding: '5px 10px',
        fontSize: '13px',
        color: '#ccc',
        cursor: 'pointer',
        fontWeight: '400'
    },
    fileIcon: {
        color: '#888',
        marginRight: '8px',
        fontSize: '20px'
    },
}