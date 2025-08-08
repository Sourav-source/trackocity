import React from 'react';

const DropDownHOC = (WrappedComponent) => {
    return (props) => {
        const agencyId = localStorage.getItem('t_agency_id');
        if (!agencyId) return null;
        return <WrappedComponent {...props} />;
    };
};

export default DropDownHOC;