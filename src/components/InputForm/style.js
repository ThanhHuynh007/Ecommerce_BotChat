import { Input } from "antd";
import styled from "styled-components";

export const WrapperInputStyle = styled(Input)`
  && {
    border-radius: 18px;
    border: 1px solid #e2e8f0;
    background-color: #f8fafc;
    padding: 12px 18px;
    font-size: 15px;
    color: #0f172a;
    height: 52px;
    transition: all 0.2s ease;
  }

  &&:hover,
  &&:focus {
    border-color: #1ba8ff;
    background-color: #ffffff;
    box-shadow: 0 0 0 3px rgba(27, 168, 255, 0.15);
  }

  &&::placeholder {
    color: #94a3b8;
  }
`;
