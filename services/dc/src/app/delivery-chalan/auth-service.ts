import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as ldap from 'ldapjs';
import { SearchOptions } from 'ldapjs';
import { config } from 'libs/shared-services';
import { UserMangementService } from '../user/user.service';
import { UserEntityRepository } from '../user/repository/user-repository';

@Injectable()
export class LdapService {
    private client: ldap.Client;
    private readonly service : UserMangementService

    constructor(userRepo: UserEntityRepository) {
        this.client = ldap.createClient({
            url: config.url, // LDAP Server URL
            timeout: 5000,
            reconnect: true
        });
        this.service = new UserMangementService(userRepo);
    }

    
    async loginCheck(userName: string, password: string) {
      return new Promise(async (resolve, reject) => {
        const client = ldap.createClient({
          url: 'ldap://BGCVDC-DC01.bgc-bd.com',
        });
    
        const userPrincipalName = userName.includes('@') ? userName : `${userName}@bgc-bd.com`;
    
        client.bind(userPrincipalName, password, async (err) => {
          if (err) {
            console.error('LDAP Bind Failed:', err.message);
            return reject('Invalid credentials');
          }
    
          console.log('✅ LDAP Bind Success');
    
          client.unbind(); // clean up connection
    
          try {
            // Fetch all users
            const allUsers = await this.service.getAllUsers();
    
            // Match logged-in user
            const matchedUser = allUsers.find(user =>
              user.userName?.trim().toLowerCase() === userName.trim().toLowerCase()
            );
    
            if (!matchedUser) {
              return reject('User not found in application database');
            }
    
            // Return full matched user data
            resolve({
              message: '✅ Authentication successful',
              user: matchedUser, // return complete user object from DB
            });
          } catch (error) {
            console.error('Error fetching user data:', error);
            reject('Failed to fetch user data');
          }
        });
      });
    }
    
    


    async authenticate(userName: string, password: string) {
      return new Promise((resolve, reject) => {
        const client = ldap.createClient({
          url: 'ldap://BGCVDC-DC01.bgc-bd.com',
        });
    
        const userDn = `CN=Gate Permit,OU=ACC Service Account,OU=Service Account,DC=bgc-bd,DC=com`; // static or build from username
        const searchBase = 'DC=bgc-bd,DC=com';
        const samAccount = userName.split('@')[0]; 
        const filter = `(userPrincipalName=${userName})`; // more reliable than CN
        const attributes= ['sAMAccountName', 'mail', 'department','physicalDeliveryOfficeName','distinguishedName'];
    
        console.log('🔍 LDAP Search Parameters:');
        console.log(`Base DN: ${searchBase}`);
        console.log(`Filter: ${filter}`);
        console.log(`Attributes: ${attributes.join(', ')}`);
    
        client.bind(userDn, password, (err) => {
          if (err) {
            console.error('❌ LDAP Bind Failed:', err.message);
            return reject('Bind failed');
          }
    
          console.log('✅ LDAP Bind Success');
          
    
          client.search(
            searchBase,
            {
              filter: '(&(objectCategory=person)(objectClass=user)(department=*))',
  scope: 'sub',
  attributes: ['sAMAccountName', 'mail', 'department','physicalDeliveryOfficeName','distinguishedName'],
  paged: {
    pageSize: 1000,
    pagePause: false,
  },
            },
            (err, res) => {
              if (err) {
                console.error('❌ LDAP Search Error:', err.message);
                return reject('Search failed');
              }
    
              const entries: any[] = [];
    
              res.on('searchEntry', (entry) => {
                if (!entry.object) {
                  console.warn('⚠️ entry.object is undefined, trying manual parsing...');
                  
                  const rawUser: any = {};
                  entry.attributes?.forEach(attr => {
                    rawUser[attr.type] = attr.vals?.length === 1 ? attr.vals[0] : attr.vals;
                  });
              
                  console.log('📦 Parsed Entry Fallback:', rawUser);
                  entries.push(rawUser);
                  return;
                }
              
                console.log('📦 Found Entry:', entry.object);
                entries.push(entry.object);
              });
              
              res.on('end', (result) => {
                console.log('🏁 Search Result Status:', result.status);
                if (result.status !== 0) {
                  return reject('LDAP search did not complete properly');
                }
                if (entries.length === 0) {
                  return reject('No users found');
                }
              
                const grouped = this.groupUsersByDepartment(entries);
                resolve(entries); // Return grouped result instead of single user
              });
    
              res.on('error', (err) => {
                console.error('❌ LDAP Search Error Event:', err.message);
                reject(err.message);
              });
            }
          );
        });
      });
    }

    async groupUsersByDepartment(users: any[]) {
      const departmentMap: Record<string, { name: string; mail: string }[]> = {};
    
      for (const user of users) {
        const department = user.department || 'Unknown';
        const name = user.cn || 'Unnamed';
        const mail = user.mail || 'No Email';
    
        if (!departmentMap[department]) {
          departmentMap[department] = [];
        }
    
        departmentMap[department].push({ name, mail });
      }
    
      return departmentMap;
    }

    async fetchDataFromAD() : Promise<any> {
      return new Promise((resolve, reject) => {
        const client = ldap.createClient({
          url: 'ldap://BGCVDC-DC01.bgc-bd.com',
        });
    
        const userDn = `CN=Gate Permit,OU=ACC Service Account,OU=Service Account,DC=bgc-bd,DC=com`; // static or build from username
        const searchBase = 'DC=bgc-bd,DC=com';
        const samAccount = 'gatepermit'; 
        const filter = `(userPrincipalName=gatepermit@bgc-bd.com)`; // more reliable than CN
        const attributes = ['*']; // or ['*'] for all
		const password = 'G@t3#p3rm1t';
    
        console.log('🔍 LDAP Search Parameters:');
        console.log(`Base DN: ${searchBase}`);
        console.log(`Filter: ${filter}`);
        console.log(`Attributes: ${attributes.join(', ')}`);
    
        client.bind(userDn, password, (err) => {
          if (err) {
            console.error('❌ LDAP Bind Failed:', err.message);
            return reject('Bind failed');
          }
    
          console.log('✅ LDAP Bind Success');
          
    
          client.search(
            searchBase,
            {
              filter: '(&(objectCategory=person)(objectClass=user)(department=*))',
  scope: 'sub',
  attributes: ['cn', 'sAMAccountName', 'userPrincipalName', 'mail', 'department'],
  paged: {
    pageSize: 1000,
    pagePause: false,
  },
            },
            (err, res) => {
              if (err) {
                console.error('❌ LDAP Search Error:', err.message);
                return reject('Search failed');
              }
    
              const entries: any[] = [];
    
              res.on('searchEntry', (entry) => {
                if (!entry.object) {
                  console.warn('⚠️ entry.object is undefined, trying manual parsing...');
                  
                  const rawUser: any = {};
                  entry.attributes?.forEach(attr => {
                    rawUser[attr.type] = attr.vals?.length === 1 ? attr.vals[0] : attr.vals;
                  });
              
                  console.log('📦 Parsed Entry Fallback:', rawUser);
                  entries.push(rawUser);
                  return;
                }
              
                console.log('📦 Found Entry:', entry.object);
                entries.push(entry.object);
              });
              
              res.on('end', (result) => {
                console.log('🏁 Search Result Status:', result.status);
                if (result.status !== 0) {
                  return reject('LDAP search did not complete properly');
                }
                if (entries.length === 0) {
                  return reject('No users found');
                }
              
                const grouped = this.groupUsersByDepartment(entries);
                resolve(grouped); // Return grouped result instead of single user
              });
    
              res.on('error', (err) => {
                console.error('❌ LDAP Search Error Event:', err.message);
                reject(err.message);
              });
            }
          );
        });
      });
    }


}
