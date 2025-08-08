import './Header.css'
import DropDownComp from "../dropdown/DropDownComp"
import ProfileDropDown from "../profileDropDown/ProfileDropDown"
import RefreshComp from "../refreshComponent/RefreshComp"

const Header = ({
    title,
    showDropdown = true,
    showRefreshComponent = true,
    showProfileDropdonw = true,
    RightCustomComponent = null

}) => {

    return (
        <div
            className="common-header-section"
            style={{ paddingRight: "60px" }}
        >
            <div className="common-heading-section">
                {
                    typeof title === "string" ?
                        <h2 className="common-heading-title">{title}</h2> :
                        <>{title}</>
                }
                {showDropdown && <DropDownComp />}
            </div>
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '50px',
                marginRight: RightCustomComponent ? "50px" : ""
            }}>
                {showRefreshComponent && <RefreshComp />}
                {RightCustomComponent && RightCustomComponent}
                {showProfileDropdonw && <ProfileDropDown />}
            </div>
        </div>
    )
}
export default Header