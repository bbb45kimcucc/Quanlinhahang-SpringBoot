import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const DashboardCard = ({ title, value, trend, icon, bgColor, textColor = 'text-white' }) => {
    return (
        <div className={`rounded-lg shadow-md p-6 ${bgColor} ${textColor} flex items-center justify-between`}>
            <div>
                <h5 className="text-lg font-semibold mb-2">{title}</h5>
                <p className="text-4xl font-bold">{value}</p>
                {trend && <small className="mt-2 block">{trend}</small>}
            </div>
            <FontAwesomeIcon icon={icon} className="text-5xl opacity-75" />
        </div>
    );
};

export default DashboardCard;