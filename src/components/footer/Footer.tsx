import { faGithub, faLinkedin } from '@fortawesome/free-brands-svg-icons';
import { faFolderClosed } from '@fortawesome/free-regular-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Flex, Typography } from 'antd';

import { FlexFullWidth } from '../../App.style.tsx';
import { FooterWrapper } from './Footer.style.tsx';

const { Text } = Typography;

export const Footer = () => {
    return (
        <FooterWrapper>
            <FlexFullWidth justify={'space-between'} align={'center'}>
                <Flex wrap gap={'0 4px'}>
                    <Text>Supported by HubScore ©2025</Text>
                    <Text type="secondary">(c'est faux, c'était pour faire stylé)</Text>
                </Flex>
                <Flex gap={'small'}>
                    <a href={'https://github.com/LeoGouchon'} target={'_blank'}>
                        <FontAwesomeIcon icon={faGithub} />
                    </a>
                    <a href={'https://www.linkedin.com/in/leo-gouchon/'} target={'_blank'}>
                        <FontAwesomeIcon icon={faLinkedin} />
                    </a>
                    <a href={'https://leogouchon.com'} target={'_blank'}>
                        <FontAwesomeIcon icon={faFolderClosed} />
                    </a>
                </Flex>
            </FlexFullWidth>
        </FooterWrapper>
    );
};
