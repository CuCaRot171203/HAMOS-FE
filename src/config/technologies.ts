import vue from 'devicon/icons/vuejs/vuejs-original.svg'
import react from 'devicon/icons/react/react-original.svg'
import redux from 'devicon/icons/redux/redux-original.svg'
import antDesign from 'devicon/icons/antdesign/antdesign-original.svg'
import angular from 'devicon/icons/angularjs/angularjs-original.svg'
import typescript from 'devicon/icons/typescript/typescript-original.svg'
import javascript from 'devicon/icons/javascript/javascript-original.svg'
import html from 'devicon/icons/html5/html5-original.svg'
import css from 'devicon/icons/css3/css3-original.svg'
import bootstrap from 'devicon/icons/bootstrap/bootstrap-original.svg'
import tailwind from 'devicon/icons/tailwindcss/tailwindcss-original.svg'
import dotnet from 'devicon/icons/dotnetcore/dotnetcore-original.svg'
import java from 'devicon/icons/java/java-original.svg'
import node from 'devicon/icons/nodejs/nodejs-original.svg'
import nest from 'devicon/icons/nestjs/nestjs-original.svg'
import express from 'devicon/icons/express/express-original.svg'
import redis from 'devicon/icons/redis/redis-original.svg'
import rabbitmq from 'devicon/icons/rabbitmq/rabbitmq-original.svg'
import linux from 'devicon/icons/linux/linux-original.svg'
import mysql from 'devicon/icons/mysql/mysql-original.svg'
import mongo from 'devicon/icons/mongodb/mongodb-original.svg'
import mssql from 'devicon/icons/microsoftsqlserver/microsoftsqlserver-original.svg'
import postgres from 'devicon/icons/postgresql/postgresql-original.svg'
import aws from 'devicon/icons/amazonwebservices/amazonwebservices-original-wordmark.svg'
import azure from 'devicon/icons/azure/azure-original.svg'

export interface Technology {
  name: string
  logo: string | null
}
export const technologyGroups = [
  {
    id: 'frontend',
    label: 'frontendGroup',
    items: [
      { name: 'Vue.js', logo: vue },
      { name: 'React', logo: react },
      { name: 'Redux Toolkit', logo: redux },
      { name: 'Ant Design', logo: antDesign },
      { name: 'AngularJS', logo: angular },
      { name: 'TypeScript', logo: typescript },
      { name: 'JavaScript', logo: javascript },
      { name: 'HTML5', logo: html },
      { name: 'CSS3', logo: css },
      { name: 'Bootstrap', logo: bootstrap },
      { name: 'Tailwind CSS', logo: tailwind },
    ],
  },
  {
    id: 'backend',
    label: 'backendGroup',
    items: [
      { name: '.NET', logo: dotnet },
      { name: 'Java', logo: java },
      { name: 'Node.js', logo: node },
      { name: 'NestJS', logo: nest },
      { name: 'Express', logo: express },
      { name: 'Redis', logo: redis },
      { name: 'RabbitMQ', logo: rabbitmq },
    ],
  },
  {
    id: 'cloud',
    label: 'cloudGroup',
    items: [
      { name: 'VPS', logo: null },
      { name: 'Linux', logo: linux },
      { name: 'MySQL', logo: mysql },
      { name: 'MongoDB', logo: mongo },
      { name: 'MS SQL Server', logo: mssql },
      { name: 'PostgreSQL', logo: postgres },
      { name: 'AWS', logo: aws },
      { name: 'Azure', logo: azure },
    ],
  },
] satisfies { id: string; label: string; items: Technology[] }[]
