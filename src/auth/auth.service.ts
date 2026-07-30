import { ConflictException, Injectable, NotFoundException, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcrypt from 'bcrypt'
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';


@Injectable()
export class AuthService {
    constructor(
        private jwtService : JwtService,
        private prisma: PrismaService,
    ){}

    async signup(dto : RegisterDto){
        const userExists = await this.prisma.user.findUnique({
            where: { email : dto.email}
        })

        if(userExists){
            throw new ConflictException('Email already exists!')
        }

        const hashedpswd = await bcrypt.hash(dto.password, 10)

        const user = await this.prisma.user.create({
            data: {
                name: dto.name,
                email: dto.email,
                password: hashedpswd
            }
        })

        const tokenData = await this.signToken(user.id, user.email, user.name)
        return {access_token: tokenData.access_token, user: tokenData.user}

    }

    async signIn(dto: LoginDto){
        const user = await this.prisma.user.findUnique({
            where: { email : dto.email}
        })

        if(!user){
            throw new UnauthorizedException('Invalid Email or password.')
        }

        const pswrdMatch = await bcrypt.compare(dto.password , user.password)
        if(!pswrdMatch){
            throw new UnauthorizedException('Invalid Email or password.')

        }

        const tokenData = await this.signToken(user.id, user.email, user.name)
        return {access_token: tokenData.access_token, user: tokenData.user}

    }

    async getMe(userId: string) {
        const user = await this.prisma.user.findUnique({
          where: { id: userId },
          select: { id: true, name: true, email: true, points: true },
        })
        if (!user) {
          throw new NotFoundException('User not found')
        }
        return user
      }

    async changePassword(userId: string, dto: ChangePasswordDto) {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      })
      if (!user) {
        throw new NotFoundException('User not found')
      }

      const isMatch = await bcrypt.compare(dto.currentPassword, user.password)
      if (!isMatch) {
        throw new BadRequestException('Current password is incorrect')
      }

      const isSame = await bcrypt.compare(dto.newPassword, user.password)
      if (isSame) {
        throw new BadRequestException('New password must be different from your current password')
      }

      const hashed = await bcrypt.hash(dto.newPassword, 10)
      await this.prisma.user.update({
        where: { id: userId },
        data: { password: hashed },
      })

      return { message: 'Password updated successfully' }
    }

    public async signToken(userId: string, email: string, name: string): Promise<{access_token: string, user: {id: string, email: string, name: string}}>{
    const payload = {
    sub: userId, 
    email, name
    }
    const token = await this.jwtService.signAsync(payload)
    return {access_token : token, user: {id: userId, email: email, name: name}}
    }
}
